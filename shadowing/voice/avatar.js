/* Original video frames on a tracked face surface. At zero yaw the projection
   is exactly the decoded frame. Motion and eye position come from the take. */
(function(root){
'use strict';
const dim=41,n=dim*dim;
let primed;
function unlock(){
 if(primed)return;
 // Reuse the very same media element after async recognition, including on iOS.
 const media=primed=document.createElement('video');
 media.dataset.asyaFeedback='1';
 media.playsInline=true;
 const pcm=new Uint8Array(844),header=new DataView(pcm.buffer);
 pcm.set([82,73,70,70,0,0,0,0,87,65,86,69,102,109,116,32,16,0,0,0,1,0,1,0,
          64,31,0,0,128,62,0,0,2,0,16,0,100,97,116,97]);
 header.setUint32(4,836,true);header.setUint32(40,800,true);
 const url=URL.createObjectURL(new Blob([pcm],{type:'audio/wav'}));
 media.src=url;
 media.play().catch(()=>{}).finally(()=>URL.revokeObjectURL(url));
}
// Static depth at the neutral frame, quantized at 455 units per image width.
const idle=Uint8Array.from(atob('gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH9+fn1+fn+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgH57dnFtbG1xdnt+gICAgICAgICAgICAgICAgICAgICAgICAgICAgH96cWRYT0pISU9YY3B6foCAgICAgICAgICAgICAgICAgICAgICAgIB9dWVSQjkyLy4vMjhCUWN0fYCAgICAgICAgICAgICAgICAgICAgICAfXFcRTYxNTg6Ozo4NTE1RFpwfICAgICAgICAgICAgICAgICAgICAgH1xWD4xNT1DSEpLSkhEPTYxPldwfYCAgICAgICAgICAgICAgICAgIB/dVs+MDpHUFdbXl9eXVlSSDsyPVl0foCAgICAgICAgICAgICAgICAgHpjRDM/UmJtdXh6e3p6dm9kVEEyQmJ5gICAgICAgICAgICAgICAgIB+b084Q1tueoKHiYqLioqIg3tvXEM3TW19gICAgICAgICAgICAgICAgHpfQEBacH2GjJCSkpKSkpCNhn1wWj8+XXmAgICAgICAgICAgICAgIB+clA6Tml5hY6UlpiYmJiYl5SOhXloTTdOcH6AgICAgICAgICAgICAgH1nRT5Zb36KkpeZm5ydnJuZl5KJfW5YPUJlfICAgICAgICAgICAgICAel09RF5wf4uTl5manJ6dmpmXk4t/b1xCOlt5gICAgICAgICAgICAgH93VTdHXm9/i5KVmJqdoJ6amJaSi39vXkY1UnV/gICAgICAgICAgICAf3NPNElebn6LkZWZnKGmo52ZlpKLf29fSTNMcn+AgICAgICAgICAgIB+cUs0Sl5sfYuSl5yiqq+spZ6ZlIx/bl9LNkpvfoCAgICAgICAgICAgH5wSjRKXWp6ipScpKy1urevp5+XjX1sX003SW5+gICAgICAgICAgICAf3FLM0hcaXeJl6GrtLu/vbevpZuOfGxgTDZKb36AgICAgICAgICAgIB/c04yRVxpd4mYo662vL+9uLGnnY99b2FKM0xyf4CAgICAgICAgICAgH93VTVBWmp4h5ijrLO5vLq1r6edj35wYUc1UnV/gICAgICAgICAgICAgHpdOzxVaneFlqOrsLW4trKtp52NfXBeQzpbeYCAgICAgICAgICAgICAfWhEN01ldIKToqqvs7W0saymm4t7bVg8QmV8gICAgICAgICAgICAgIB/clA1QV1xgI+eqK6ytLOwq6SYiXppTTdOcH6AgICAgICAgICAgICAgIB6YD44T2p8i5ijqq+xsK2ooJSHdl5APl55gICAgICAgICAgICAgICAgH5vTzY9WXOGlJ6mq62tqqSckYFpSjlNbn2AgICAgICAgICAgICAgICAgHpkRDJAXHeLmKKnqqmmoJaHb043Q2J5gICAgICAgICAgICAgICAgICAf3VcPzE/WHKHlZ2gn5uSgmpMNz5adH6AgICAgICAgICAgICAgICAgICAfXJZPzI6Sl5xfYGAeGpWQTU/WHB9gICAgICAgICAgICAgICAgICAgICAfXJcRjcyOkJIS0pGPjY3RVtxfYCAgICAgICAgICAgICAgICAgICAgICAfXVlU0M5NDEwMTQ5Q1JkdH2AgICAgICAgICAgICAgICAgICAgICAgICAf3txZVlQSklKUFlkcHp/gICAgICAgICAgICAgICAgICAgICAgICAgICAgH57d3JubG5xdnt+gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB/fn59fn5/gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='),c=>c.charCodeAt(0));

function surface(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:true});
 if(!gl)return null;
 function shade(kind,src){
   const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;
 }
 const program=gl.createProgram();
 gl.attachShader(program,shade(gl.VERTEX_SHADER,`
 attribute vec2 coord;
 attribute float z;
 uniform float yaw;
 varying highp vec2 uv;
 void main(){
    uv=coord;
    vec3 p=vec3(coord.x-.5,.5-coord.y,z);
    float t=yaw*smoothstep(0.,.14,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
    float c=cos(t),s=sin(t);
    vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
    float f=(2.8-p.z)/(2.8-q.z);
    gl_Position=vec4(2.*q.xy*f,-q.z,1.);
 }`));
 gl.attachShader(program,shade(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 uniform sampler2D frame;
 void main(){gl_FragColor=texture2D(frame,uv);}
 `));
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL program');
 gl.useProgram(program);
 const xy=[],idx=[];
 for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
   xy.push(x/(dim-1),y/(dim-1));
   const k=y*dim+x;
   if(x<dim-1&&y<dim-1)idx.push(k,k+dim,k+1,k+1,k+dim,k+dim+1);
 }
 function create(key,size,data,mode){
   const b=gl.createBuffer(),a=gl.getAttribLocation(program,key);
   gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,mode);
   gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,0,0);return b;
 }
 create('coord',2,new Float32Array(xy),gl.STATIC_DRAW);
 const z=new Float32Array(n),vb=create('z',1,z,gl.DYNAMIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,canvas.width,canvas.height);
 const turn=gl.getUniformLocation(program,'yaw');

 return {
   draw(source,bytes,seconds,degrees){
     // Both the 25 fps originals and the 50 fps articulations carry one
     // surface per decoded frame. Use media timestamps, not display refresh.
     const count=bytes.length/n;
     const fps=count>1&&source.duration>0?Math.round(count/source.duration):0;
     const frame=Math.min(Math.max(0,Math.round(seconds*fps)),count-1);
     for(let q=0;q<n;q++)z[q]=(bytes[frame*n+q]-128)/455;
     gl.bindBuffer(gl.ARRAY_BUFFER,vb);
     gl.bufferSubData(gl.ARRAY_BUFFER,0,z);
     gl.uniform1f(turn,degrees*Math.PI/180);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
   },
   release(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
 };
}
async function readDepth(url,signal){
 const res=await fetch(url,{signal,mode:'same-origin',referrerPolicy:'no-referrer'});
 if(!res.ok||!res.body)throw Error('No depth');
 const stream=res.body.pipeThrough(new DecompressionStream('deflate'));
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
 if(!bytes.length||bytes.length%n||bytes.length>n*600)throw Error('Invalid depth');
 for(let i=n;i<bytes.length;i++)bytes[i]+=bytes[i-n];
 return bytes;
}

function mount(host,{en=false,visible=true}={}){
 const poster=new Image();
 let canvas,renderer,slider,job,playback,dead=false;
 const reduce=root.matchMedia('(prefers-reduced-motion: reduce)');
 function paint(){
   if(!canvas||dead)return;
   const moving=job?.video&&job.media.readyState>=2&&!reduce.matches;
   if(!moving&&!poster.naturalWidth)return;
   const geo=moving?job.geometry:idle;
   const source=moving?job.media:poster;
   if(slider)slider.disabled=!geo;
   // Let the browser present the frontal MP4 directly on its audio clock.
   // Do not copy 50 decoded frames a second through WebGL at zero yaw.
   const angle=geo&&slider?Number(slider.value):0;
   if(job?.video){
     const hide=!moving;
     if(job.media.hidden!==hide)job.media.hidden=hide;
   }
   const tilted=Boolean(moving&&angle);
   if(canvas.classList.contains('sh-projected')!==tilted)canvas.classList.toggle('sh-projected',tilted);
   if(moving&&!tilted)return;
   if(tilted){
     // The compositor can present frames faster than video callbacks fire.
     // Read the current decoded image timestamp on the display clock.
     let time=source.currentTime;
     if(root.VideoFrame){
       try{
         const image=new VideoFrame(source);
         if(Number.isFinite(image.timestamp))time=image.timestamp/1e6;
         image.close();
       }catch{} // Fall back to the playback clock.
     }
     if(job.time===time&&job.angle===angle)return;
     job.time=time;
     job.angle=angle;
   }else if(job)job.angle=0;
   if(renderer){
     renderer.draw(source,geo||idle,moving?job.time:0,angle);
   }else{
     canvas.getContext('2d')?.drawImage(source,0,0,canvas.width,canvas.height);
   }
 }
 function display(yes,flat=false){
   if(dead)return;
   // Removing an active video element can pause the voice when the student
   // hides the portrait. Keep the player mounted until the response stops.
   canvas?.remove();
   slider?.parentElement?.remove();
   if(job?.video)job.media.hidden=true;
   if(canvas)canvas.onwebglcontextlost=null;
   renderer?.release();
   renderer=canvas=slider=null;
   if(!yes)return;
   canvas=document.createElement('canvas');
   const pixels=Math.ceil(host.clientWidth*(root.devicePixelRatio||1));
   canvas.width=Math.max(32,Math.min(400,pixels||400));
   canvas.height=Math.round(canvas.width*464/400);
   canvas.setAttribute('role','img');
   canvas.setAttribute('aria-label',en?'Asya · digital tutor':'Ася · цифровой тьютор');
   host.prepend(canvas);
   if(!flat){
     try{renderer=surface(canvas)}catch{return display(true,true)}
   }
   if(renderer){
     canvas.onwebglcontextlost=()=>display(true,true);
     const label=document.createElement('label');
     label.className='sh-view';
     label.textContent=en?'3D view':'Ракурс 3D';
     slider=document.createElement('input');
     Object.assign(slider,{type:'range',min:'-4',max:'4',step:'0.5',value:'0'});
     slider.oninput=paint;
     slider.ondblclick=()=>{slider.value=0;paint()};
     label.append(slider);
     host.append(label);
   }
   paint();
 }
 poster.onload=paint;
 poster.src='/shadowing/voice/asya-portrait.jpg?v=f5a5c9ce';
 display(visible);
 function stop(){
   const current=job;
   job=null;
   if(!current)return;
   current.abort.abort();
   const media=current.media;
   media.onended=media.onerror=null;
   cancelAnimationFrame(current.raf);
   media.pause();
   media.remove();
   media.removeAttribute('src');
   media.load();
   paint();
 }
 async function play(reply,onEnd){
   stop();
   if(dead)throw Error('Detached portrait');
   const video=Boolean(reply.video&&!reduce.matches);
   // A single learner action starts the tip and the English example.
   // Retain the unlocked media element across both parts on mobile Safari.
   const media=playback=primed||playback||document.createElement('video');
   primed=null;
   media.dataset.asyaFeedback='1';
   media.playsInline=true;
   if(video){
     media.hidden=true;
     media.disablePictureInPicture=true;
     media.setAttribute('aria-hidden','true');
     host.append(media);
   }
   const now=job={media,video,abort:new AbortController(),time:0};
   if(video&&reply.depth&&root.DecompressionStream){
     readDepth(reply.depth,now.abort.signal).then(bytes=>{
       if(job===now){now.geometry=bytes;paint()}
     }).catch(()=>{}); // The original frontal video still plays.
   }
   function animate(){
     if(job!==now)return;
     if(canvas&&(media.hidden||Number(slider?.value)||reduce.matches))paint();
     now.raf=requestAnimationFrame(animate);
   }
   media.src=video?reply.video:reply.audio;
   media.onended=()=>{if(job===now)onEnd()};
   try{
     await media.play();
     if(job!==now)return;
     media.onerror=media.onended;
     if(video)animate();
   }catch(error){
     if(job!==now)return;
     stop();
     if(video&&error.name!=='NotAllowedError')return play({audio:reply.audio},onEnd);
     throw error;
   }
 }
 return {play,stop,visible:display,destroy(){
   stop();display(false);poster.onload=null;dead=true;
 }};
}
root.ShadowAvatar={mount,unlock};
})(window);
