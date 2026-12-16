// Run with node tests/shadowing-input.cjs. No browser, network or hardware is used.
'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {Input}=require('../shadowing/recording');

function browser(t,{hidden=false,denied=false,wait,unavailable=false}={}){
  const devices=[
    {kind:'audioinput',deviceId:'default',label:'Default - iPhone Microphone'},
    {kind:'audioinput',deviceId:'phone',label:'iPhone Microphone'},
    {kind:'audioinput',deviceId:'mac',label:'MacBook Air Microphone'},
    {kind:'audioinput',deviceId:'usb',label:'USB Microphone'}
  ];
  const calls=[],tracks=[],saved=new Map();
  const mediaDevices={
    async enumerateDevices(){
      return hidden?[{kind:'audioinput',deviceId:'',label:''}]:devices;
    },
    async getUserMedia({audio}){
      const requested=audio.deviceId?.exact||'default';
      calls.push(requested);
      if(denied)throw new DOMException('Permission denied','NotAllowedError');
      if(unavailable&&requested==='default'){hidden=false;throw new DOMException('Unavailable','NotReadableError')}
      if(wait)await wait();
      hidden=false;
      const device=devices.find(d=>d.deviceId===(requested==='default'?'phone':requested));
      assert.ok(device,'unknown microphone '+requested);
      const track={kind:'audio',label:device.label,readyState:'live',
        getSettings:()=>({deviceId:device.deviceId}),stop(){this.readyState='ended'}};
      tracks.push(track);
      return {getAudioTracks:()=>[track],getTracks:()=>[track]};
    }
  };
  class Option{
    constructor(text,value){this.text=text;this.value=value}
  }
  let elements;
  const globals={
    Option,
    navigator:{mediaDevices,platform:'MacIntel'},
    document:{getElementById:id=>elements[id]??={}},
    localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,String(v)),removeItem:k=>saved.delete(k)}
  };
  for(const [name,value] of Object.entries(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name]);
  }
  async function open(user='s'){
    // Recreate the page but keep this browser's storage across visits.
    const select={options:[new Option('Как в браузере','')],value:'',disabled:false,
      get selectedOptions(){return this.options.filter(o=>o.value===this.value)},
      replaceChildren(...options){this.options=options;this.value=options[0]?.value||''},
      add(option){this.options.push(option)}};
    elements={shInput:select};
    const input=new Input(user);
    await input.choices();
    return {input,select,record:()=>input.media.getUserMedia({audio:{}})};
  }
  return {open,calls,tracks,devices};
}

test('Mac instead of the iPhone default when labels are already visible',async t=>{
  const {open,calls}=browser(t);
  const {input,record}=await open();
  assert.deepEqual(calls,[],'listing microphones must not start capture');
  const stream=await record();
  assert.deepEqual(calls,['mac']);
  assert.equal(stream.getAudioTracks()[0].readyState,'live');
  input.destroy();
});

test('first permission reveals the Mac and releases the temporary phone stream',async t=>{
  const {open,calls,tracks}=browser(t,{hidden:true});
  const {input,record}=await open();
  const stream=await record();
  assert.deepEqual(calls,['default','mac']);
  assert.equal(tracks[0].readyState,'ended');
  assert.equal(stream.getAudioTracks()[0],tracks[1]);
  assert.equal(tracks[1].readyState,'live');
  input.destroy();
});

test('first request fails on the default phone but reveals an available Mac microphone',async t=>{
  const {open,calls}=browser(t,{hidden:true,unavailable:true});
  const {input,record}=await open();
  await record();
  assert.deepEqual(calls,['default','mac']);
  input.destroy();
});

test('disconnected manual device falls back to the Mac and returns when reconnected',async t=>{
  const {open,calls,devices}=browser(t);
  const {input,select,record}=await open();
  select.value='usb';select.onchange();
  const usb=devices.pop();
  devices[2].label='Встроенный микрофон';
  await record();
  assert.equal(select.value,'mac');
  assert.equal(document.getElementById('shMicWarning').hidden,false);
  devices.push(usb);
  await record();
  assert.equal(document.getElementById('shMicWarning').hidden,true);
  assert.deepEqual(calls,['mac','usb']);
  input.destroy();
});

test('honours a manual browser default and does not redirect other laptops',async t=>{
  const {open,devices,calls}=browser(t);
  const {input,select,record}=await open();
  select.value='';select.onchange();
  await record();
  input.destroy();
  navigator.platform='Win32';devices[2].label='Internal Microphone';
  const second=await open('other');
  await second.record();
  assert.deepEqual(calls,['default','default']);
  second.input.destroy();
});

test('permission denial does not retry capture',async t=>{
  const {open,calls}=browser(t,{hidden:true,denied:true});
  const {input,record}=await open();
  await assert.rejects(record(),{name:'NotAllowedError'});
  assert.deepEqual(calls,['default']);
  input.destroy();
});

test('cancelling a pending permission request releases the late stream and never retries',async t=>{
  let notify,release;
  const requested=new Promise(resolve=>{notify=resolve});
  const answer=new Promise(resolve=>{release=resolve});
  const {open,calls,tracks}=browser(t,{hidden:true,wait:()=>{notify();return answer}});
  const {input,record}=await open();
  const pending=record();
  await requested;
  input.stop();
  release();
  await assert.rejects(pending,{name:'AbortError'});
  assert.deepEqual(calls,['default']);
  assert.equal(tracks[0].readyState,'ended');
  input.destroy();
});

test('manual microphone choice survives a new page only for the same user',async t=>{
  const {open,calls}=browser(t);
  const first=await open();
  first.select.value='usb';
  first.select.onchange();
  await first.record();
  first.input.destroy();
  const returning=await open();
  assert.equal(returning.select.value,'usb');
  await returning.record();
  returning.input.destroy();
  const other=await open('other');
  await other.record();
  other.input.destroy();
  assert.deepEqual(calls,['usb','usb','mac']);
});
