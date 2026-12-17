/* Super Minds 1 · аккаунты и прогресс
------------------------------------------------------------------
ЧТОБЫ ВКЛЮЧИТЬ НАСТОЯЩИЕ АККАУНТЫ (синхронизация между устройствами,
учитель видит прогресс) — впиши сюда два значения из проекта Supabase.
Пока они пустые, сайт работает на localStorage: прогресс хранится
в браузере ученика (без входа между устройствами). Инструкция —
в файле SETUP-SUPABASE.md. */
const SM_SUPABASE_URL = "https://kdzpmbuohfjbtjpqrdfx.supabase.co";
const SM_SUPABASE_ANON_KEY = "sb_publishable_K8vhCVG_jiEyHYQOgp3XWQ_bWobdeBG"; // публичный ключ (безопасно хранить в коде)
/* ------------------------------------------------------------------ */

/* Поля домашки. status: new (выдано) → submitted (сдано) → done (принято) | rework (на доработку).
   Колонка done оставлена для старого кода — база держит её в согласии со status. */
const HW_COLS = "id,course,unit,note,done,status,feedback,submitted_at,reviewed_at,created_at";

/* BEGIN LEARNING STORE: durable, account-scoped operations, acknowledged by the server. */
function SM_createLearningStore(client) {
  const PREFIX='sm-learning-v1:';
  const snapshots=new WeakMap(), memory=new Map(), acknowledged=new Set();
  let owner=null, initialized=false, epoch=0, running=null, timer=null, retry=0, durable=true, sequence=0;
  const copy=value=>JSON.parse(JSON.stringify(value));
  const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const prefix=id=>PREFIX+id+':';
  function list(id){
    const found=new Map();
    try{
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);if(!key?.startsWith(prefix(id))||acknowledged.has(key))continue;
        const event=JSON.parse(localStorage.getItem(key));
        if(event?.id&&Array.isArray(event.actions))found.set(event.id,event);
      }
    }catch(e){durable=false;}
    for(const [key,event] of memory)if(key.startsWith(prefix(id))&&!acknowledged.has(key))found.set(event.id,event);
    return [...found.values()].sort((a,b)=>a.at-b.at||(a.order||0)-(b.order||0)||a.id.localeCompare(b.id));
  }
  function status(error){
    const count=owner?list(owner).length:0;
    window.dispatchEvent(new CustomEvent('sm-learning-status',{detail:{pending:count,durable,error:error||null}}));
    if(!document.body)return;
    let box=document.getElementById('smLearningStatus');
    if(!box&&(count||error)){
      box=document.createElement('div');box.id='smLearningStatus';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
      box.style.cssText='position:fixed;bottom:16px;left:16px;z-index:9999;max-width:min(460px,calc(100vw - 32px));padding:12px 16px;border:1px solid #d7c7ab;border-radius:12px;background:#fffaf0;color:#452d33;font:14px/1.5 system-ui;box-shadow:0 3px 14px #0002';
      document.body.append(box);
    }
    if(box){box.hidden=!(count||error);box.textContent=!count&&error?error:!durable?'Результаты ещё не сохранены. Оставьте страницу открытой до восстановления связи.':error?'Результаты сохранены на этом устройстве. Отправим их, когда восстановится связь.':'Сохраняем результаты…';}
  }
  function schedule(delay=400){clearTimeout(timer);timer=setTimeout(()=>flush(),delay);}
  function setOwner(session){
    const next=session?.user?.id||null;
    if(initialized&&next!==owner)epoch++;
    initialized=true;owner=next;status();
    if(owner&&list(owner).length)schedule();
  }
  const ready=client.auth.getSession().then(({data,error})=>{if(!error)setOwner(data.session);}).catch(()=>{});
  client.auth.onAuthStateChange((event,session)=>setOwner(session));
  window.addEventListener('online',()=>schedule(0));
  window.addEventListener('pagehide',()=>{flush();});
  window.addEventListener('storage',event=>{if(owner&&event.key?.startsWith(prefix(owner)))schedule();});
  window.addEventListener('pageshow',()=>{if(owner&&list(owner).length)schedule();});
  function enqueue(id,actions){
    if(!actions.length)return {ok:true,pending:false};
    const event={id:crypto.randomUUID(),at:Date.now(),order:++sequence,actions};
    const key=prefix(id)+event.id;memory.set(key,event);
    try{localStorage.setItem(key,JSON.stringify(event));}catch(e){durable=false;}
    status();schedule();return {ok:durable,pending:true,durable};
  }
  async function session(){
    await ready;
    const {data,error}=await client.auth.getSession();if(error)throw error;
    const current=data.session?.user?.id||null;
    if(current!==owner)setOwner(data.session);
    return current;
  }
  function flush(){
    if(running)return running;
    running=(async()=>{
      try{
        const id=await session();if(!id)return {ok:false,error:'Войдите в аккаунт'};
        while(owner===id){
          const batch=list(id).slice(0,100);if(!batch.length){retry=0;status();return {ok:true};}
          const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
          let result;
          try{
            let request=client.rpc('apply_learning_events',{p_user:id,p_events:batch});
            if(request.abortSignal)request=request.abortSignal(controller.signal);
            result=await request;
          }finally{clearTimeout(timeout);}
          if(result.error)throw result.error;
          const ids=new Set(result.data||[]);
          if(batch.some(event=>!ids.has(event.id)))throw Error('Сервер не подтвердил сохранение');
          for(const event of batch){
            const key=prefix(id)+event.id;acknowledged.add(key);memory.delete(key);
            try{localStorage.removeItem(key);}catch(e){}
          }
          status();
        }
        return {ok:false,error:'Аккаунт изменился'};
      }catch(error){
        status(error.message||'Нет связи');
        if(owner&&list(owner).length)schedule(Math.min(60000,2000*2**Math.min(retry++,5)));
        return {ok:false,pending:true,error:error.message||'Не удалось сохранить результаты'};
      }
    })().finally(()=>{running=null;});
    return running;
  }
  function changes(before,next){
    const actions=[];
    function walk(a,b,path){
      if(same(a,b))return;
      if(object(b)){
        for(const key of new Set([...Object.keys(object(a)?a:{}),...Object.keys(b)]))walk(a?.[key],b[key],path.concat(key));
        return;
      }
      const name=path[path.length-1];
      if(b===undefined)actions.push({type:'remove',path});
      else if(path[0]==='__meta'&&name==='badges')actions.push({type:'union',path,value:b});
      else if(name==='stars'||name==='bestStreak')actions.push({type:'max',path,value:b});
      else if(typeof b==='number'&&['totalPoints','fedCount','seen','correct'].includes(name))actions.push({type:'add',path,value:b-(typeof a==='number'?a:0)});
      else actions.push({type:'set',path,value:b});
    }
    for(const key of new Set([...Object.keys(before),...Object.keys(next)])){
      if(key==='__coursework'||same(before[key],next[key]))continue;
      const a=before[key]||{},b=next[key];
      if(!key.startsWith('__')&&object(b)&&b.seen-(a.seen||0)===1&&[0,1].includes((b.correct||0)-(a.correct||0))){
        actions.push({type:'answer',word:key,correct:(b.correct||0)>(a.correct||0),trainer:true});continue;
      }
      if(key==='__meta'&&object(b)){
        if(b.lastActive&&b.lastActive!==a.lastActive)actions.push({type:'activity',date:b.lastActive});
        if(b.weekKey&&(b.weekKey!==a.weekKey||b.weekPoints!==a.weekPoints))actions.push({type:'weekly',week:b.weekKey,value:(b.weekPoints||0)-(b.weekKey===a.weekKey?(a.weekPoints||0):0)});
        const skip=['lastActive','dayStreak','bestStreak','weekKey','weekPoints'];
        for(const field of new Set([...Object.keys(a),...Object.keys(b)]))if(!skip.includes(field))walk(a[field],b[field],[key,field]);
        continue;
      }
      if(key==='__pet'&&object(b)&&b.fed&&a.fed!==b.fed){
        actions.push({type:'feed',date:b.fed});
        for(const field of new Set([...Object.keys(a),...Object.keys(b)]))if(!['fed','fedCount','streak'].includes(field))walk(a[field],b[field],[key,field]);
        continue;
      }
      walk(before[key],b,[key]);
    }
    return actions;
  }
  async function load(){
    const id=await session();
    if(!id){const empty={};snapshots.set(empty,{owner:null,base:{}});return empty;}
    if(list(id).length){const saved=await flush();if(!saved.ok)throw Error('Результаты ждут отправки. Проверьте подключение и повторите загрузку.');}
    const {data,error}=await client.from('progress').select('data').eq('user_id',id).maybeSingle();
    if(error)throw Error('Не удалось загрузить прогресс. Проверьте подключение и попробуйте снова.');
    if(owner!==id)throw Error('Аккаунт изменился. Обновите страницу.');
    const progress=data?.data||{};
    if(!object(progress))throw Error('Не удалось прочитать прогресс');
    snapshots.set(progress,{owner:id,base:copy(progress)});return progress;
  }
  function save(progress){
    const state=snapshots.get(progress);
    if(!state?.owner||state.owner!==owner){
      const error=!owner?'Войдите в аккаунт, чтобы сохранить результаты.':'Аккаунт изменился или прогресс не загружен. Обновите страницу перед продолжением.';
      status(error);return Promise.resolve({ok:false,error});
    }
    const next=copy(progress),actions=changes(state.base,next),result=enqueue(state.owner,actions);
    state.base=next;return Promise.resolve(result);
  }
  function enqueueForPage(actions){
    // Once initialized, persistence is synchronous, including the last answer before navigation.
    const accept=()=>{
      if(epoch!==0||!owner){
        const error=epoch?'Аккаунт изменился. Обновите страницу перед продолжением.':'Войдите в аккаунт, чтобы сохранить результаты.';
        status(error);return {ok:false,error};
      }
      return enqueue(owner,actions);
    };
    return initialized?Promise.resolve(accept()):ready.then(accept);
  }
  const answer=(word,correct)=>enqueueForPage([{type:'answer',word,correct:!!correct,trainer:false}]);
  const quest=(unit,stars)=>enqueueForPage([
    {type:'set',path:['__quest',unit,'done'],value:true},
    {type:'max',path:['__quest',unit,'stars'],value:stars},
    {type:'max',path:['__quest',unit,'at'],value:Date.now()}
  ]);
  const attempt=payload=>enqueueForPage([{type:'attempt',attempt:payload}]);
  return {load,save,answer,quest,attempt,flush,pending:()=>owner?list(owner).length:0};
}
/* END LEARNING STORE */

window.SM = (function () {
const useCloud = !!(SM_SUPABASE_URL && SM_SUPABASE_ANON_KEY);
let sb = null, learningStore = null;

function ensureClient() {
if (sb || !useCloud) return sb;
if (!window.supabase || !window.supabase.createClient) {
console.warn("Supabase SDK не загружен");
return null;
}
sb = window.supabase.createClient(SM_SUPABASE_URL, SM_SUPABASE_ANON_KEY);
learningStore = SM_createLearningStore(sb);
sb.auth.onAuthStateChange(() => forgetUser());
return sb;
}

/* ---------- ЛОКАЛЬНЫЙ режим (без Supabase) ---------- */
const LKEY_USER = "sm-local-user";
const LKEY_PROG = "sm-local-progress";

function localUser() {
try { return JSON.parse(localStorage.getItem(LKEY_USER) || "null"); }
catch (e) { return null; }
}
function localSetUser(u) { localStorage.setItem(LKEY_USER, JSON.stringify(u)); }
function localProgress() {
try { return JSON.parse(localStorage.getItem(LKEY_PROG) || "{}"); }
catch (e) { return {}; }
}
function localSetProgress(p) { localStorage.setItem(LKEY_PROG, JSON.stringify(p)); }


/* ---------- Кто вошёл: один запрос на страницу ----------
   c.auth.getUser() каждый раз ходит на сервер, а внутри этого файла он
   вызывается почти из каждого метода — на странице учеников набегало
   семь одинаковых запросов подряд, и все до единого блокировали работу.
   Держим ответ в памяти вкладки и склеиваем одновременные вызовы в один:
   личность посреди страницы не меняется, а права всё равно проверяет
   база своими правилами, так что клиентский слепок ничего не решает. */
const USER_TTL = 5 * 60 * 1000;
let userCache = null, userCacheAt = 0, userPending = null;

function forgetUser() { userCache = null; userCacheAt = 0; userPending = null; }

/* ---------- Публичное API ---------- */

const api = {
isCloud: useCloud,

/* Текущий пользователь: {id, name, email} или null */
async getUser(force) {
if (!useCloud) return localUser();
const c = ensureClient(); if (!c) return null;
if (!force && userCache && Date.now() - userCacheAt < USER_TTL) return userCache;
if (!force && userPending) return userPending;          /* уже спросили — ждём тот же ответ */
userPending = c.auth.getUser().then(function (r) {
const u = r && r.data && r.data.user;
userCache = u ? { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || u.email } : null;
userCacheAt = Date.now(); userPending = null;
return userCache;
}, function () { userPending = null; return null; });
return userPending;
},

async signUp(name, email, password) {
if (!useCloud) {
localSetUser({ id: "local", name: name || "Ученик", email: email || "" });
return { ok: true };
}
const c = ensureClient(); if (!c) return { ok: false, error: "Supabase не настроен" };
const { data, error } = await c.auth.signUp({
email: email, password: password, options: { data: { name: name } }
});
if (error) return { ok: false, error: error.message };
forgetUser();
return { ok: true, needConfirm: !data.session };
},

async signIn(email, password) {
if (!useCloud) {
const u = localUser() || { id: "local", name: "Ученик", email: email || "" };
localSetUser(u); return { ok: true };
}
const c = ensureClient(); if (!c) return { ok: false, error: "Supabase не настроен" };
const { error } = await c.auth.signInWithPassword({ email: email, password: password });
if (error) return { ok: false, error: error.message };
forgetUser();
return { ok: true };
},

async signOut() {
forgetUser();
if (!useCloud) { localStorage.removeItem(LKEY_USER); return; }
const c = ensureClient(); if (c) await c.auth.signOut();
},

/* Забыли пароль: письмо со ссылкой на ту почту, с которой регистрировались */
async resetPassword(email) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const mail = (email || "").trim();
if (!mail || mail.indexOf("@") < 1) return { ok: false, error: "впиши почту, с которой регистрировался" };
const c = ensureClient(); if (!c) return { ok: false, error: "no client" };
const back = location.origin + location.pathname.replace(/[^\/]*$/, "new-password.html");
const { error } = await c.auth.resetPasswordForEmail(mail, { redirectTo: back });
/* Не подсказываем, есть ли такой ящик в базе — это чужая тайна */
return { ok: !error, error: error && error.message };
},

/* Задать новый пароль — работает по ссылке из письма */
async setNewPassword(password) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
if (!password || password.length < 6) return { ok: false, error: "пароль от 6 символов" };
const c = ensureClient(); if (!c) return { ok: false, error: "no client" };
const { error } = await c.auth.updateUser({ password: password });
return { ok: !error, error: error && error.message };
},

/* Прогресс: объект { wordId: {status:"learned"|"learning", correct, seen} } */
async loadProgress() {
if (!useCloud) return localProgress();
if (!ensureClient()) throw Error("Не удалось подключиться к аккаунту. Обновите страницу.");
return learningStore.load();
},

async saveProgress(progress) {
if (!useCloud) { localSetProgress(progress); return { ok: true }; }
if (!ensureClient()) return { ok:false,error:"Нет подключения к аккаунту" };
return learningStore.save(progress);
},

/* Completion must survive going offline, without fetching an old progress snapshot. */
async saveQuestResult(unit,stars) {
if (!unit || !Number.isInteger(stars) || stars<1 || stars>3) return {ok:false,error:"Некорректный результат квеста"};
if (!useCloud) {
  const p=localProgress();p.__quest=p.__quest||{};
  p.__quest[unit]={done:true,stars:Math.max(p.__quest[unit]?.stars||0,stars),at:Date.now()};
  localSetProgress(p);return {ok:true};
}
if (!ensureClient()) return {ok:false,error:"Нет подключения к аккаунту"};
return learningStore.quest(unit,stars);
},

/* Ответы к заданиям книги: отдельное пространство, без выдуманной оценки. */
async loadCourseWork(course, expectedUserId) {
  const c=ensureClient(), u=await this.presentationSession();
  if(!c || !u) return {ok:false, error:"Войдите в аккаунт"};
  if(expectedUserId && u.id!==expectedUserId) return {ok:false,error:"Аккаунт изменился"};
  const {data,error}=await c.from("progress").select("data").eq("user_id",u.id).maybeSingle();
  if(error) return {ok:false,error:error.message};
  return {ok:true,answers:data?.data?.__coursework?.[course] || {}};
},
async saveCourseWork(course, answers, expectedUserId) {
  const c=ensureClient(), u=await this.presentationSession();
  if(!c || !u) return {ok:false,error:"Войдите в аккаунт"};
  if(expectedUserId && u.id!==expectedUserId) return {ok:false,error:"Аккаунт изменился"};
  const {data,error}=await c.rpc('save_course_work',{p_user:expectedUserId||u.id,p_course:course,p_answers:answers});
  return error?{ok:false,error:error.message}:{ok:true,answers:data||{}};
},

/* Keys never live in public course files. Database RLS authorizes this read. */
async teacherCourseMaterial(resourceId) {
  const c=ensureClient(),u=await this.presentationSession();
  if(!c||!u)return {ok:false,data:null,error:'Войдите в аккаунт преподавателя'};
  const {data,error}=await c.from('course_teacher_materials').select('data').eq('resource_id',resourceId).maybeSingle();
  if(error)return {ok:false,data:null,error:error.message};
  return data?{ok:true,data:data.data}:{ok:false,data:null,error:'Материал доступен преподавателю'};
},
async gradePrivateCourse(resourceId,activityId,answers,expectedUserId) {
  const c=ensureClient(),u=await this.presentationSession();
  if(!c||!u)return {ok:false,error:'Для проверки войдите в аккаунт'};
  if(expectedUserId&&u.id!==expectedUserId)return {ok:false,error:'Аккаунт изменился'};
  const {data,error}=await c.rpc('coursework_grade_private',{p_resource_id:resourceId,p_activity_id:activityId,p_answers:answers});
  return error?{ok:false,error:error.message}:{ok:true,...data};
},
async egeBankTranscript(activityId) {
  const c=ensureClient();if(!c)return {ok:false,error:'Нет подключения'};
  const {data,error}=await c.rpc('ege_bank_transcript',{p_activity_id:activityId});
  return error?{ok:false,error:error.message}:{ok:true,text:data};
},
async egeBankReviews(studentId) {
  const c=ensureClient();if(!c)return {ok:false,error:'Нет подключения'};
  const {data,error}=await c.from('ege_bank_reviews').select('activity_id,feedback,status,updated_at').eq('student_id',studentId);
  return error?{ok:false,error:error.message}:{ok:true,rows:data||[]};
},
async egeBankReviewSave(studentId,activityId,feedback,status,expectedTeacher) {
  const c=ensureClient(),u=await this.presentationSession();
  if(!c||!u||u.id!==expectedTeacher)return {ok:false,error:'Аккаунт изменился'};
  const {error}=await c.from('ege_bank_reviews').upsert({student_id:studentId,activity_id:activityId,teacher_id:u.id,feedback,status,updated_at:new Date().toISOString()},{onConflict:'student_id,activity_id'});
  return {ok:!error,error:error?.message};
},

/* ---------- Умное повторение (ящики Лейтнера) ---------- */
/* Presentation tools use private rows, independent of vocabulary progress. */
async presentationSession() {
  const c=ensureClient(); if(!c) throw Error('Авторизация недоступна');
  const {data,error}=await c.auth.getSession();
  if(error) throw error;
  return data.session?.user || null;
},
// The optional second opinion is separate from the tutor's video requests.
// Never store a recording or a provider key in the client or service worker.
async pronunciationCheck({action,text,dialect,consent,samples}, signal) {
  if(location.origin!=='https://english-with-asya.com'||signal?.aborted)return null;
  if(action!=='status'&&action!=='assess')return null;
  const c=ensureClient();
  if(!c)return null;
  const {data,error}=await c.auth.getSession();
  if(signal?.aborted||error||!data.session?.access_token)return null;
  const body={action};
  if(action==='assess'){
    if(consent!==true||!['uk','us'].includes(dialect)||typeof text!=='string'||text.length>180||
       !(samples instanceof Float32Array)||samples.length<5600||samples.length>192000)return null;
    const words=text.match(/[a-z]+(?:['’][a-z]+)*/gi);
    if(!words||words.length<2||words.length>36)return null;
    // Send canonical mono PCM. The server builds a fresh WAV without metadata.
    const bytes=new Uint8Array(samples.length*2),view=new DataView(bytes.buffer);
    for(let i=0;i<samples.length;i++){
      if(!Number.isFinite(samples[i]))return null;
      view.setInt16(i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
    }
    let binary='';
    for(let offset=0;offset<bytes.length;offset+=8192)
      binary+=String.fromCharCode(...bytes.subarray(offset,offset+8192));
    Object.assign(body,{text,dialect,consent:true,pcm:btoa(binary)});
  }
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  const timer=setTimeout(cancel,action==='status'?4000:8000);
  signal?.addEventListener('abort',cancel,{once:true});
  try{
    const res=await fetch('/api/shadowing/pronunciation/check',{
      method:'POST',mode:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',
      referrerPolicy:'origin',signal:controller.signal,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},
      body:JSON.stringify(body)
    });
    return res.ok ? await res.json() : null;
  }catch{return null}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}
},
// The tutor needs only the selected English example. No recording, confidence
// scores, reference track or transcript of the rest of the attempt is sent.
async shadowingExample({word,group,focus,cue}, signal) {
  if (location.origin!=='https://english-with-asya.com') return null;
  const c=ensureClient();
  if (!c) return null;
  const {data,error}=await c.auth.getSession();
  if (signal.aborted || error || !data.session?.access_token) return null;
  const res=await fetch('/api/shadowing/example', {
    method:'POST', mode:'same-origin', credentials:'omit', redirect:'error',
    referrerPolicy:'origin', cache:'no-store', signal,
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token},
    body:JSON.stringify(cue ? {cue} : {word,group,focus})
  });
  return res.ok ? res.json() : null;
},
async readIeltsBookAsset(path, expectedOwner) {
  const c = ensureClient();
  if (!c || !/^(?:(?:sb|wb|tb)\/[0-9]{3}\.webp|audio\/(?:sb|wb|tb)-[0-9]{2,3}\.mp3|manifest(?:-v2)?\.json)$/.test(path)) return null;
  const user = await this.presentationSession();
  if (!user || user.id !== expectedOwner) return null;
  const { data, error } = await c.storage.from('asya-ielts-library').download('v1/' + path);
  return error ? null : data;
},
watchPresentationAuth(callback) {
  const c=ensureClient(); if(!c) return ()=>{};
  const {data}=c.auth.onAuthStateChange((event,session)=>{
    forgetUser();
    // Supabase auth callbacks must not await further SDK requests.
    setTimeout(()=>callback(session?.user || null),0);
  });
  return ()=>data.subscription.unsubscribe();
},
async loadPresentationPage(userId, course, page) {
  const c=ensureClient(); if(!c) throw Error('Нет подключения к аккаунту');
  const {data,error}=await c.from('presentation_pages').select('data').eq('user_id',userId).eq('course',course).eq('page',page).maybeSingle();
  if(error) throw error;
  return data?.data || {};
},
async loadPresentationPages(userId, course) {
  const c=ensureClient(); if(!c) throw Error('Нет подключения к аккаунту');
  const {data,error}=await c.from('presentation_pages').select('page,data').eq('user_id',userId).eq('course',course);
  if(error) throw error;
  return data || [];
},
async savePresentationPage(userId, course, page, changes) {
  const c=ensureClient(); if(!c) throw Error('Нет подключения к аккаунту');
  const {data,error}=await c.rpc('save_presentation_page',{p_user:userId,p_course:course,p_page:page,p_changes:changes});
  if(error) throw error;
  return data;
},

srsQ: [],
srsQueue(wordId, ok) {
if (useCloud) { ensureClient(); return learningStore ? learningStore.answer(wordId,ok) : {ok:false}; }
this.srsQ.push({ id: wordId, ok: !!ok }); return this.srsFlush();
},
async srsFlush() {
if (useCloud) { ensureClient(); return learningStore ? learningStore.flush() : {ok:false}; }
if (!this.srsQ.length) return { ok: true };
const q = this.srsQ.splice(0, this.srsQ.length);
const p = localProgress();
const days = [0, 1, 2, 4, 7, 15];
q.forEach(it => {
const e = p[it.id] || { level: 0, correct: 0, seen: 0, status: "learning" };
e.seen = (e.seen || 0) + 1; if (it.ok) e.correct = (e.correct || 0) + 1;
e.b = it.ok ? Math.min((e.b || 0) + 1, 5) : 0;
e.due = Date.now() + days[e.b] * 864e5;
if (!it.ok) e.status = "learning";
p[it.id] = e;
});
localSetProgress(p);return {ok:true};
},

/* ---------- Класс: учитель / ученики ---------- */
async myProfile() {
if (!useCloud) return null;
const c = ensureClient(); if (!c) return null;
const u = await this.getUser(); if (!u) return null;
const { data } = await c.from("profiles").select("role,teacher_id,teacher_code,name,course").eq("user_id", u.id).maybeSingle();
return data || null;
},
/* Запомнить выбранный учеником учебник — чтобы он пережил смену браузера */
async setMyCourse(slug) {
if (!useCloud) return { ok: true };
const c = ensureClient(); if (!c) return { ok: false, error: "нет клиента" };
const u = await this.getUser(); if (!u) return { ok: false, error: "не вошёл" };
/* Только update одной колонки. Раньше здесь был upsert: при конфликте он
   переписывает ВСЕ переданные колонки, включая user_id, а права на изменение
   user_id у ученика нет — база отвечала «permission denied for column user_id»,
   и выбор учебника молча не сохранялся. */
const { data, error } = await c.from("profiles")
.update({ course: slug }).eq("user_id", u.id).select("user_id");
if (error) return { ok: false, error: error.message };
if (data && data.length) return { ok: true };
/* Профиля ещё нет — тогда именно вставка, на неё право есть */
const ins = await c.from("profiles").insert({ user_id: u.id, course: slug });
return { ok: !ins.error, error: ins.error && ins.error.message };
},
/* Учитель: гарантировать профиль и получить свой код */
/* Код класса выдаёт база, а не браузер: колонки role и teacher_code закрыты
   на запись, иначе любой ученик мог назначить себя учителем. */
async ensureTeacherCode(name) {
if (!useCloud) return { code: "LOCAL", error: null };
const c = ensureClient(); if (!c) return { error: "no client" };
const u = await this.getUser(); if (!u) return { error: "not signed in" };
const prof = await this.myProfile();
if (prof && prof.teacher_code) return { code: prof.teacher_code };
const { data, error } = await c.rpc("ensure_teacher_code", { p_name: name || null });
if (error) return { error: error.message };
return { code: data };
},

/* Курсы, доступные вошедшему: свои, курсы своего учителя, опубликованные.
   Что именно отдать — решает база, здесь фильтров нет. */
async listCourses() {
if (!useCloud) return { courses: [], units: [] };
const c = ensureClient(); if (!c) return { courses: [], units: [] };
const [co, un] = await Promise.all([
c.from("courses").select("slug,title,subtitle,emoji,color,img,owner_id,published").order("created_at", { ascending: true }),
c.from("units").select("course_slug,slug,unit_label,title,emoji,color,img,position,words").order("position", { ascending: true }).order("created_at", { ascending: true })
]);
if (co.error) console.warn("listCourses:", co.error.message);
return { courses: co.data || [], units: un.data || [] };
},

/* Библиотека: чужие учебники, открытые для всех учителей.
   Свои сюда не попадают — они и так в «Моих учебниках». */
async libraryCourses() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const u = await this.getUser(); if (!u) return [];
const { data, error } = await c.from("courses")
.select("id,slug,title,subtitle,emoji,color,img,kind,owner_id")
.eq("published", true).neq("owner_id", u.id)
.order("title", { ascending: true });
if (error) { console.warn("libraryCourses:", error.message); return []; }
return data || [];
},

/* Все упражнения курса, которые мне видны (своё, библиотека, курс моего учителя) */
async courseExercises(courseSlug) {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.from("exercises")
.select("unit_id,book,type,title,section,position,data")
.eq("course", courseSlug)
.order("position", { ascending: true });
if (error) { console.warn("courseExercises:", error.message); return []; }
return data || [];
},

/* Открыть или закрыть свои упражнения курса для других учителей */
async setCourseExercisesVisibility(courseSlug, visibility) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false };
const { error } = await c.from("exercises")
.update({ visibility: visibility })
.eq("course", courseSlug).eq("author_id", u.id);
return { ok: !error, error: error && error.message };
},

/* Открыть или закрыть свой учебник для других учителей */
async setCoursePublished(slug, on) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false };
const { error } = await c.from("courses")
.update({ published: !!on }).eq("slug", slug).eq("owner_id", u.id);
return { ok: !error, error: error && error.message };
},

/* Взять учебник из библиотеки себе. Делается полная копия — юниты, слова
   и упражнения. Оригинал остаётся нетронутым у автора: копия принадлежит
   тому, кто копировал, и правится только им. */
async copyCourseFrom(slug, opts) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
opts = opts || {};

/* Слова курсов лежат в отдельных файлах и подмешиваются позже загрузки
   страницы. На страницах, которые не ждут SM_ready (например конструктор
   учебников), к этому моменту загружен только курс по умолчанию — поэтому
   дожидаемся и подмешиваем сами, иначе копировать окажется нечего. */
try {
if (window.SM_absorbSpeakout) window.SM_absorbSpeakout();
if (window.SM_absorbCourseWords) window.SM_absorbCourseWords();
await (window.SM_ready || Promise.resolve());
if (window.SM_absorbSpeakout) window.SM_absorbSpeakout();
if (window.SM_absorbCourseWords) window.SM_absorbCourseWords();
} catch (e) {}

const src = (window.SM_COURSE_DATA || {})[slug];
if (!src || !src.length) return { ok: false, error: "у этого учебника нет юнитов для копирования" };
const meta = ((window.SM_COURSES || []).filter(function (c) { return c.id === slug; })[0]) || {};

const made = await this.saveCourse({
title: opts.title || ((meta.title || slug) + " — моя версия"),
subtitle: opts.subtitle || meta.subtitle || "копия из библиотеки",
emoji: meta.emoji || "📘", color: meta.color || "#e4ebf2", img: meta.img || null
});
if (!made.ok) return made;

/* Пишем пакетами, а не по одной строке: учебник на 11 юнитов и 77 заданий
   при построчной записи требовал под сотню обращений к базе и минуту
   ожидания. Здесь два запроса. */
const c = ensureClient();
const me = await this.getUser();
const stamp = Date.now().toString(36);

const map = {};
const unitRows = src.map(function (u, i) {
const newSlug = "u" + stamp + i.toString(36);
map[u.id] = newSlug;
return { owner_id: me.id, course_slug: made.slug, slug: newSlug,
unit_label: u.unit || null, title: u.title, emoji: u.emoji || "📖",
color: u.color || "#f6e2cf", words: u.words || [], position: i };
});
const insUnits = await c.from("units").insert(unitRows).select("slug");
if (insUnits.error) return { ok: false, error: "юниты не скопировались: " + insUnits.error.message };
const units = (insUnits.data || []).length;

/* Упражнения — только те, что автор открыл. Закрытые просто не приедут. */
let exOk = 0, exSkip = 0;
try {
const list = await this.courseExercises(slug);
const rows = [];
list.forEach(function (e) {
const newUnit = map[e.unit_id];
if (!newUnit) { exSkip++; return; }
rows.push({ author_id: me.id, course: made.slug, unit_id: newUnit,
book: e.book || "sb", type: e.type, title: e.title || null,
section: e.section || null, data: e.data || {},
position: e.position || 0, visibility: "private" });
});
if (rows.length) {
const insEx = await c.from("exercises").insert(rows).select("id");
if (insEx.error) { exSkip += rows.length; console.warn("copy exercises:", insEx.error.message); }
else exOk = (insEx.data || []).length;
}
} catch (err) { console.warn("copy exercises:", err); }

return { ok: true, slug: made.slug, id: made.id,
units: units, total: src.length, exercises: exOk, skipped: exSkip };
},

/* Владелец платформы выдаёт или снимает роль учителя */
async setRole(userId, role) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.rpc("set_role", { p_user: userId, p_role: role });
return { ok: !error, error: error && error.message };
},

/* Все люди платформы — только для владельца. База сама вернёт пустоту остальным. */
async platformPeople() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.rpc("platform_people");
if (error) { console.warn("platformPeople:", error.message); return []; }
return data || [];
},

/* Я владелец платформы? От этого зависят разделы модерации */
async isOwner() {
if (!useCloud) return false;
const c = ensureClient(); if (!c) return false;
const { data, error } = await c.rpc("is_platform_owner");
return !error && !!data;
},
/* Ученик: привязаться к учителю по коду */
async joinTeacher(code) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false, error: "no client" };
const { error } = await c.rpc("join_teacher", { p_code: (code || "").trim() });
return { ok: !error, error: error && error.message };
},
/* ---------- Приглашения учеников ----------
   Эти методы пропали из файла в июле, при добавлении чата,
   и с тех пор кнопка «Создать ссылку-приглашение» молча не работала:
   ученики регистрировались сами и оставались непривязанными.
   Восстановлены из коммита d3d08b8. */
	async createInvite(note) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false, error: "no client" };
		const { data, error } = await c.rpc("create_invite", { p_note: note || null });
		return { ok: !error, code: data, error: error && error.message };
	},
	async myInvites() {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.rpc("my_invites");
		if (error) { console.warn("my_invites:", error.message); return []; }
		return data || [];
	},
	async inviteCheck(code) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false, error: "no client" };
		const { data, error } = await c.rpc("invite_check", { p_code: (code || "").trim() });
		return { ok: !error, teacher: data, error: error && error.message };
	},
	async redeemInvite(code, name) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false, error: "no client" };
		const { data, error } = await c.rpc("redeem_invite", { p_code: (code || "").trim(), p_name: name || null });
		return { ok: !error, status: data, error: error && error.message };
	},
	studentLogin(name) {
		return "s." + (name || "").trim().toLowerCase()
			.replace(/[^a-zа-яё0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 24);
	},
	async signUpStudent(name, password, email, code) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false, error: "no client" };
		const login = (email || "").trim() || (this.studentLogin(name) + "." +
			Math.random().toString(36).slice(2, 6) + "@student.asya");
		const { data, error } = await c.auth.signUp({
			email: login, password: password, options: { data: { name: name, login: login } }
		});
		if (error) return { ok: false, error: error.message };
		if (!data.session) return { ok: false, needConfirm: true, login: login, error: "Подтверждение email включено в Supabase. Выключи его: Authentication → Sign In / Providers → Email → Confirm email → off." };
		const r = await this.redeemInvite(code, name);
		if (!r.ok) return { ok: false, error: r.error || "Не удалось привязать к учителю" };
		return { ok: true, login: login };
	},
/* Кто зарегистрировался, но не привязан ни к одному учителю.
   Раньше такие люди были не видны никому: список класса строится по
   profiles.teacher_id, а он заполняется только при входе по коду или ссылке. */
async unassignedStudents() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.rpc("unassigned_students");
if (error) { console.warn("unassigned_students:", error.message); return []; }
return data || [];
},
/* Убрать аккаунт из списка новых регистраций (свои тестовые, дубли).
   Аккаунт не удаляется — просто перестаёт показываться. */
async hideAccount(userId, hidden) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.rpc("hide_account", { p_user: userId, p_hidden: hidden !== false });
return { ok: !error, error: error && error.message };
},
/* Ученик удаляет свой аккаунт сам — этого требуют App Store (5.1.1(v)) и Google Play.
   Серверная функция delete_my_account() стирает профиль, прогресс, домашку,
   слова, записи произношения, переписку и сам аккаунт входа. Отменить нельзя.
   Учителю функция откажет: его аккаунт удаляется только вручную. */
async deleteMyAccount() {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false, error: "нет соединения" };
const { data, error } = await c.rpc("delete_my_account");
if (error) return { ok: false, error: error.message };
if (data && data.ok === false) {
const codes = {
teacher_account: "Это аккаунт преподавателя — напиши, удалим вручную.",
not_signed_in: "Сначала войди в аккаунт."
};
return { ok: false, error: codes[data.error] || data.error || "Не удалось удалить" };
}
try { await c.auth.signOut(); } catch (e) {}
return { ok: true };
},
/* Токен устройства для push-уведомлений. Зовётся из sm-push.js при каждом
   запуске приложения: токен FCM меняется сам, старый перестаёт работать. */
async savePushToken(token, platform) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const { data, error } = await c.rpc("save_push_token", { p_token: token, p_platform: platform || "web" });
if (error) { console.warn("save_push_token:", error.message); return { ok: false, error: error.message }; }
return { ok: !!(data && data.ok), error: data && data.error };
},
/* Добавить такого человека к себе в класс */
async attachStudent(userId, name) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.rpc("attach_student", { p_student: userId, p_name: name || null });
return { ok: !error, error: error && error.message };
},
/* Учитель: список учеников с прогрессом */
async myStudents() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.rpc("my_students");
if (error) { console.warn("my_students:", error.message); return []; }
return data || [];
},

/* ---------- Конструктор учебников (книги и юниты) ---------- */
async myCourses() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const u = await this.getUser(); if (!u) return [];
const { data } = await c.from("courses").select("id,slug,title,subtitle,emoji,color,img,kind,published,created_at").eq("owner_id", u.id).order("kind", { ascending: true }).order("created_at", { ascending: true });
return data || [];
},
async saveCourse(cr) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
const row = { owner_id: u.id, title: cr.title, subtitle: cr.subtitle || null, emoji: cr.emoji || "📘", color: cr.color || "#e4ebf2", img: cr.img || null };
if (cr.id) {
const { data, error } = await c.from("courses").update(row).eq("id", cr.id).select("id,slug");
if (error) return { ok: false, error: error.message };
if (!data || !data.length) return { ok: false, error: "Нет прав на изменение" };
return { ok: true, slug: data[0].slug };
}
row.slug = "c" + Math.random().toString(36).slice(2, 8);
const { data, error } = await c.from("courses").insert(row).select("id,slug").single();
return { ok: !error, id: data && data.id, slug: data && data.slug, error: error && error.message };
},
/* Что именно пропадёт вместе с учебником. Считать ОБЯЗАТЕЛЬНО до удаления:
   deleteCourse сносит юниты и упражнения молча, и вернуть их неоткуда. */
async courseStats(slug) {
if (!useCloud) return { units: 0, exercises: 0, words: 0 };
const c = ensureClient(); if (!c) return { units: 0, exercises: 0, words: 0 };
const { data: us } = await c.from("units").select("words").eq("course_slug", slug);
const { count: ex } = await c.from("exercises").select("id", { count: "exact", head: true }).eq("course", slug);
const words = (us || []).reduce(function (n, u) { return n + ((u.words || []).length); }, 0);
return { units: (us || []).length, exercises: ex || 0, words: words };
},
async deleteCourse(id, slug) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
await c.from("units").delete().eq("course_slug", slug);
await c.from("exercises").delete().eq("course", slug);
const { error } = await c.from("courses").delete().eq("id", id);
return { ok: !error, error: error && error.message };
},
async myUnits(courseSlug) {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const u = await this.getUser(); if (!u) return [];
const { data } = await c.from("units").select("id,course_slug,slug,unit_label,title,emoji,color,img,position,words,created_at").eq("owner_id", u.id).eq("course_slug", courseSlug).order("position", { ascending: true }).order("created_at", { ascending: true });
return data || [];
},
async saveUnit(un) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
/* img — обложка юнита; когда она есть, показывается вместо эмодзи */
const row = { owner_id: u.id, course_slug: un.course_slug, unit_label: un.unit_label || null, title: un.title, emoji: un.emoji || "📖", color: un.color || "#f6e2cf", img: un.img || null, words: un.words || [] };
if (un.id) {
const { data, error } = await c.from("units").update(row).eq("id", un.id).select("id");
if (error) return { ok: false, error: error.message };
if (!data || !data.length) return { ok: false, error: "Нет прав на изменение" };
return { ok: true };
}
row.slug = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
row.position = Math.floor(Date.now() / 1000);
const { data, error } = await c.from("units").insert(row).select("id,slug").single();
return { ok: !error, id: data && data.id, slug: data && data.slug, error: error && error.message };
},
async deleteUnit(id) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.from("units").delete().eq("id", id);
return { ok: !error, error: error && error.message };
},
async setUnitPositions(list) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
for (const it of list) {
const { error } = await c.from("units").update({ position: it.position }).eq("id", it.id);
if (error) return { ok: false, error: error.message };
}
return { ok: true };
},

/* ---------- Конструктор упражнений ---------- */
async saveExercise(ex) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
const row = { author_id: u.id, course: ex.course, unit_id: ex.unit_id, book: ex.book || "sb", type: ex.type, title: ex.title || null, section: ex.section || null, data: ex.data || {} };
if (ex.status === "draft" || ex.status === "published") row.status = ex.status;
if (ex.id) {
const { data, error } = await c.from("exercises").update(row).eq("id", ex.id).select("id");
if (error) return { ok: false, error: error.message };
if (!data || !data.length) return { ok: false, error: "Изменение не применилось: нет прав или упражнение не найдено. Выйди и войди заново." };
return { ok: true };
}
row.position = Math.floor(Date.now() / 1000); // новые — в конец урока
const { data, error } = await c.from("exercises").insert(row).select("id").single();
return { ok: !error, id: data && data.id, error: error && error.message };
},
async myExercises(course) {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const u = await this.getUser(); if (!u) return [];
let q = c.from("exercises").select("id,course,unit_id,book,type,title,section,position,data,created_at").eq("author_id", u.id).order("created_at", { ascending: false });
if (course) q = q.eq("course", course);
const { data } = await q; return data || [];
},
async exercisesFor(course, unit) {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.from("exercises").select("id,course,unit_id,type,title,section,book,position,status,data,created_at").eq("course", course).eq("unit_id", unit).order("position", { ascending: true }).order("created_at", { ascending: true });
if (error) { console.warn("exercisesFor:", error.message); return []; }
return data || [];
},
/* Сохранить порядок упражнений в уроке: [{id, position, section?}, …]
   section передаётся, когда задание перетащили в другой раздел. */
async setPositions(list) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
for (const it of list) {
const patch = { position: it.position };
if (Object.prototype.hasOwnProperty.call(it, "section")) patch.section = it.section || null;
const { error } = await c.from("exercises").update(patch).eq("id", it.id);
if (error) return { ok: false, error: error.message };
}
return { ok: true };
},
/* Черновик / публикация. Ученик видит только published — это задано в RLS. */
async setExerciseStatus(id, status) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const s = status === "draft" ? "draft" : "published";
const { error } = await c.from("exercises").update({ status: s }).eq("id", id);
return { ok: !error, error: error && error.message };
},
/* Копия упражнения — встаёт следом за оригиналом в том же разделе. */
async duplicateExercise(id) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
const { data: src, error: e1 } = await c.from("exercises")
.select("course,unit_id,book,type,title,section,data,position").eq("id", id).single();
if (e1 || !src) return { ok: false, error: (e1 && e1.message) || "упражнение не найдено" };
const row = {
author_id: u.id, course: src.course, unit_id: src.unit_id, book: src.book,
type: src.type, title: (src.title ? src.title + " — копия" : null),
section: src.section, data: src.data || {},
position: (src.position || 0) + 1, status: "draft"
};
const { data, error } = await c.from("exercises").insert(row).select("id").single();
return { ok: !error, id: data && data.id, error: error && error.message };
},
async deleteExercise(id) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.from("exercises").delete().eq("id", id);
return { ok: !error, error: error && error.message };
},

/* ---------- Домашки ---------- */
async assignTo(studentId, unitId, kind) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
const { error } = await c.from("assignments").insert({ teacher_id: u.id, student_id: studentId, unit_id: unitId, kind: kind });
return { ok: !error, error: error && error.message };
},
async classAssignments() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.rpc("class_assignments");
if (error) { console.warn("class_assignments:", error.message); return []; }
return data || [];
},
async deleteAssignment(id) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.from("assignments").delete().eq("id", id);
return { ok: !error, error: error && error.message };
},
async myAssignments() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const u = await this.getUser(); if (!u) return [];
const { data } = await c.from("assignments").select("id,unit_id,kind,done,created_at").eq("student_id", u.id).order("created_at", { ascending: false });
return data || [];
},
async markAssignment(id, done) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.rpc("mark_assignment_done", { p_id: id, p_done: done });
return { ok: !error, error: error && error.message };
},

/* ---------- Результаты упражнений (attempts) ---------- */
async saveAttempt(a) {
if (!useCloud) return { ok: false };
if (!ensureClient()) return {ok:false,error:"Нет подключения к аккаунту"};
return learningStore.attempt({course:a.course||null,unit_id:a.unit_id||null,
  exercise_id:a.exercise_id||null,ex_type:a.ex_type||null,correct:!!a.correct,details:a.details||{}});
},
async myAttempts() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const u = await this.getUser(); if (!u) return [];
const { data } = await c.from("attempts").select("unit_id,ex_type,correct,created_at").eq("student_id", u.id).order("created_at", { ascending: false }).limit(500);
return data || [];
},
async classProgress() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.rpc("class_progress");
if (error) { console.warn("class_progress:", error.message); return []; }
return data || [];
},

/* Загрузить картинку (data-URL) в хранилище, вернуть публичную ссылку.
   Так картинки не раздувают базу. При ошибке вызывающий оставляет data-URL. */
async uploadImage(dataUrl) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false };
try {
const resp = await fetch(dataUrl); const blob = await resp.blob();
const ext = (blob.type.indexOf("png") >= 0) ? "png" : "jpg";
const path = u.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "." + ext;
const { error } = await c.storage.from("word-images").upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false });
if (error) return { ok: false, error: error.message };
const { data } = c.storage.from("word-images").getPublicUrl(path);
return { ok: true, url: data && data.publicUrl };
} catch (e) { return { ok: false, error: String(e) }; }
},

/* Загрузить любой файл упражнения (картинку, аудио, видео) в хранилище ex-media.
   Принимает File или Blob. Возвращает {ok, url}. Максимум 25 МБ — ограничение бакета. */
async uploadMedia(file, kind) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
if (!file) return { ok: false, error: "нет файла" };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false, error: "войди в кабинет" };
if (file.size > 25 * 1024 * 1024) return { ok: false, error: "файл больше 25 МБ — сожми или залей ссылкой" };
try {
const mime = file.type || "application/octet-stream";
const named = (file.name || "").match(/\.([a-z0-9]{2,5})$/i);
const byMime = { "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/wav": "wav", "audio/ogg": "ogg",
"audio/webm": "webm", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac",
"video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov",
"image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
const ext = (named ? named[1].toLowerCase() : null) || byMime[mime] || "bin";
const folder = kind || (mime.indexOf("audio") === 0 ? "audio" : mime.indexOf("video") === 0 ? "video" : "img");
const path = u.id + "/" + folder + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "." + ext;
const { error } = await c.storage.from("ex-media").upload(path, file, { contentType: mime, upsert: false });
if (error) return { ok: false, error: error.message };
const { data } = c.storage.from("ex-media").getPublicUrl(path);
return { ok: true, url: data && data.publicUrl, path: path };
} catch (e) { return { ok: false, error: String(e) }; }
},

/* ---------- Личный словарь ученика ----------
   Ученик сам добавляет слова и словосочетания, которые встретил; учитель может
   докинуть незнакомое слово прямо во время урока. Слова живут отдельным
   юнитом «Мои слова» — и в словаре, и в тренажёре. */

async myWords(studentId) {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const u = await this.getUser(); if (!u) return [];
const { data, error } = await c.from("my_words")
.select("id,student_id,en,ru,note,ipa,meaning,img,audio,source,created_at")
.eq("student_id", studentId || u.id)
.order("created_at", { ascending: false });
if (error) { console.warn("myWords:", error.message); return []; }
return data || [];
},

/* w: {en, ru, note, ipa, meaning, img, audio, source}. studentId — если добавляет учитель. */
async addWord(w, studentId) {
if (!useCloud) return { ok: false, error: "нужен Supabase" };
const en = (w && w.en || "").trim();
if (!en) return { ok: false, error: "впиши слово или фразу" };
const c = ensureClient(); if (!c) return { ok: false };
const u = await this.getUser(); if (!u) return { ok: false, error: "войди в кабинет" };
const row = {
student_id: studentId || u.id, added_by: u.id, en: en,
ru: (w.ru || "").trim(), note: w.note || null, ipa: w.ipa || null,
meaning: w.meaning || null, img: w.img || null, audio: w.audio || null,
source: w.source || "search"
};
const { data, error } = await c.from("my_words").insert(row).select("id").single();
if (error) {
if ((error.message || "").indexOf("my_words_uniq") >= 0)
return { ok: false, error: "«" + en + "» уже есть в словаре", dup: true };
return { ok: false, error: error.message };
}
return { ok: true, id: data && data.id };
},

async updateWord(id, patch) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const row = {};
["en", "ru", "note", "ipa", "meaning", "img", "audio"].forEach(function (k) {
if (patch && k in patch) row[k] = patch[k];
});
if (!Object.keys(row).length) return { ok: false, error: "нечего менять" };
const { error } = await c.from("my_words").update(row).eq("id", id);
return { ok: !error, error: error && error.message };
},

async removeWord(id) {
if (!useCloud) return { ok: false };
const c = ensureClient(); if (!c) return { ok: false };
const { error } = await c.from("my_words").delete().eq("id", id);
return { ok: !error, error: error && error.message };
},

/* Таблица лидеров: [{name, week_points, total_points}] (только облако) */
async leaderboard() {
if (!useCloud) return [];
const c = ensureClient(); if (!c) return [];
const { data, error } = await c.from("leaderboard")
.select("name,week_points,total_points")
.order("week_points", { ascending: false })
.limit(10);
if (error) { console.warn("leaderboard:", error.message); return []; }
return data || [];
},
	/* ========== ПЛАТФОРМА MVP: курсы Speakout, ДЗ по юнитам, материалы, детальный прогресс ========== */
	/* Учитель: назначить ученику курс (один активный) */
	async enrolCourse(studentId, course) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
		const { error } = await c.from("enrolments").upsert(
			{ teacher_id: u.id, student_id: studentId, course: course }, { onConflict: "student_id" });
		return { ok: !error, error: error && error.message };
	},
	/* Ученик: свой назначенный курс */
	async myCourse() {
		if (!useCloud) return null;
		const c = ensureClient(); if (!c) return null;
		const u = await this.getUser(); if (!u) return null;
		const { data } = await c.from("enrolments").select("course").eq("student_id", u.id).maybeSingle();
		return data ? data.course : null;
	},
	/* Учитель: курс конкретного ученика */
	async studentCourse(studentId) {
		if (!useCloud) return null;
		const c = ensureClient(); if (!c) return null;
		const { data } = await c.from("enrolments").select("course").eq("student_id", studentId).maybeSingle();
		return data ? data.course : null;
	},
	/* Учитель: выдать ДЗ по юниту Speakout */
	async addHW(studentId, course, unit, note, options={}) {
    const c=ensureClient();if(!c)return {ok:false,error:'Нет связи'};
    const {data,error}=await c.rpc('assign_homework',{p_id:options.id||crypto.randomUUID(),p_student:studentId,p_course:course,p_unit:unit,p_note:note||null,p_share:!!options.share});
    return {ok:!error,id:data,error:error?.message};
  },
  async shareHomework(id){const c=ensureClient();if(!c)return {ok:false};const {data,error}=await c.rpc('share_homework',{p_id:id});return {ok:!error,id:data,error:error?.message};},
  async homeworkCards(ids){const c=ensureClient();if(!c||!ids.length)return [];const {data,error}=await c.from('hw').select(HW_COLS+',student_id,teacher_id').in('id',ids);if(error)throw error;return data||[];},
  async chatIncoming(since){const c=ensureClient(),u=await this.getUser();if(!c||!u)return [];const {data,error}=await c.from('messages').select('id,sender_id,teacher_id,student_id,created_at,read_at').neq('sender_id',u.id).is('deleted_at',null).gt('created_at',since).order('created_at',{ascending:false}).limit(100);if(error)throw error;return data||[];},
  async recordingUpload(blob,teacherId,studentId,expectedUserId,id,meta){
    const c=ensureClient();if(!c)return {ok:false,error:'Нет связи'};
    const u=await this.presentationSession();if(u?.id!==expectedUserId)return {ok:false,error:'Аккаунт изменился. Обнови страницу.'};
    if(!blob.size||blob.size>25*1024*1024)return {ok:false,error:'Запись должна быть меньше 25 МБ'};
    const type=blob.type.split(';')[0],ext=type.includes('mp4')?'mp4':type.includes('ogg')?'ogg':'webm';
    const path=[teacherId,studentId,u.id,id+'.'+ext].join('/');
    const {error}=await c.storage.from('chat-recordings').upload(path,blob,{contentType:type,upsert:false});
    if(error&&!(['409','Duplicate'].includes(String(error.statusCode||error.error))))return {ok:false,error:error.message};
    return {ok:true,url:'chat-recordings:'+path,kind:meta.recording==='circle'?'video':'audio',name:meta.recording==='circle'?'Видеокружок':'Голосовое сообщение',size:blob.size,meta};
  },
  async recordingUrl(value){
    if(!value?.startsWith('chat-recordings:'))return value;
    const c=ensureClient();if(!c)throw Error('Нет связи');
    const {data,error}=await c.storage.from('chat-recordings').createSignedUrl(value.slice(16),3600);if(error)throw error;return data.signedUrl;
  },

	async listHW(studentId) { /* учитель */
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data } = await c.from("hw").select(HW_COLS).eq("student_id", studentId).order("created_at", { ascending: false });
		return data || [];
	},
	async myHW() { /* ученик */
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const u = await this.getUser(); if (!u) return [];
		const { data } = await c.from("hw").select(HW_COLS).eq("student_id", u.id).order("created_at", { ascending: false });
		return data || [];
	},
	async setHWDone(id, done) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("hw").update({ done: !!done }).eq("id", id);
		return { ok: !error, error: error && error.message };
	},

	/* --- Цикл проверки: new → submitted → done | rework → submitted --- */

	/* Ученик отправляет работу учителю. Больше он ничего изменить не может — это стережёт база. */
	async hwSubmit(id) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("hw").update({ status: "submitted" }).eq("id", id);
		return { ok: !error, error: error && error.message };
	},

	/* Учитель принимает работу */
	async hwAccept(id, feedback) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const patch = { status: "done" };
		if (feedback !== undefined) patch.feedback = feedback || null;
		const { error } = await c.from("hw").update(patch).eq("id", id);
		return { ok: !error, error: error && error.message };
	},

	/* Учитель возвращает на доработку — комментарий обязателен, иначе ученик не поймёт, что чинить */
	async hwRework(id, feedback) {
		if (!useCloud) return { ok: false };
		const text = String(feedback || "").trim();
		if (!text) return { ok: false, error: "напиши, что нужно доработать" };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("hw").update({ status: "rework", feedback: text }).eq("id", id);
		return { ok: !error, error: error && error.message };
	},

	/* ---------- Расписание ----------
	   Постоянные уроки по дням недели. Время хранится московское:
	   учитель ставит его в своём поясе, ученику страница пересчитает. */

	async myLessons() {              /* учитель: всё своё расписание */
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const u = await this.getUser(); if (!u) return [];
		const { data, error } = await c.from("lessons")
			.select("id,student_id,weekday,at_msk,minutes,note,active")
			.eq("teacher_id", u.id).eq("active", true)
			.order("weekday", { ascending: true }).order("at_msk", { ascending: true });
		if (error) throw error;
		return data || [];
	},

	async myLessonsAsStudent() {     /* ученик: свои уроки */
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const u = await this.getUser(); if (!u) return [];
		const { data, error } = await c.from("lessons")
			.select("id,teacher_id,weekday,at_msk,minutes,note")
			.eq("student_id", u.id).eq("active", true)
			.order("weekday", { ascending: true }).order("at_msk", { ascending: true });
		if (error) throw error;
		return data || [];
	},

	/* Поставить урок. days — массив номеров дней (1 = понедельник). */
	async addLessons(studentId, days, atMsk, minutes, note) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		if (!days || !days.length) return { ok: false, error: "выбери хотя бы один день" };
		if (!atMsk) return { ok: false, error: "укажи время" };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
		const rows = days.map(d => ({
			teacher_id: u.id, student_id: studentId, weekday: +d,
			at_msk: atMsk, minutes: minutes || 50, note: note || null
		}));
		const { error } = await c.from("lessons").insert(rows);
		return { ok: !error, error: error && error.message, added: rows.length };
	},

	async removeLesson(id) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("lessons").delete().eq("id", id);
		return { ok: !error, error: error && error.message };
	},

	/* Изменить постоянный урок: день, время, длительность, заметку.
	   Передавай только те поля, которые меняешь. */
	async updateLesson(id, patch) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		if (!id || !patch) return { ok: false, error: "нечего менять" };
		const c = ensureClient(); if (!c) return { ok: false };
		const row = {};
		if (patch.weekday != null) row.weekday = +patch.weekday;
		if (patch.at_msk)          row.at_msk  = patch.at_msk;
		if (patch.minutes != null) row.minutes = +patch.minutes;
		if ("note" in patch)       row.note    = patch.note || null;
		if (!Object.keys(row).length) return { ok: false, error: "нечего менять" };
		const { error } = await c.from("lessons").update(row).eq("id", id);
		return { ok: !error, error: error && error.message };
	},

	/* Отмены и переносы отдельных занятий */
	async lessonChanges(fromDate, toDate) {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
        const valid=d=>!d||/^\d{4}-\d{2}-\d{2}$/.test(d);
        if(!valid(fromDate)||!valid(toDate))throw Error("Некорректный диапазон дат");
        const bounds=column=>[fromDate&&column+'.gte.'+fromDate,toDate&&column+'.lte.'+toDate].filter(Boolean);
        const filters=['on_date','new_date'].map(column=>{const terms=bounds(column);return terms.length>1?'and('+terms.join(',')+')':terms[0];}).filter(Boolean);
        const rows=[];
        for(let start=0;;start+=200){
          let query=c.from("lesson_changes").select("id,lesson_id,on_date,status,new_date,new_at_msk,reason").order('id').range(start,start+199);
          if(filters.length)query=query.or(filters.join(','));
          const {data,error}=await query;if(error)throw error;
          rows.push(...(data||[]));if(!data||data.length<200)return rows;
        }
	},

	async cancelLesson(lessonId, onDate, reason) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("lesson_changes").upsert(
			{ lesson_id: lessonId, on_date: onDate, status: "cancelled", reason: reason || null },
			{ onConflict: "lesson_id,on_date" });
		return { ok: !error, error: error && error.message };
	},

	async moveLesson(lessonId, onDate, newDate, newAtMsk, reason) {
        const validDate=value=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return false;const date=new Date(value+'T00:00:00Z');return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value;};
        newDate=(newDate||onDate||'').trim();
        if(!validDate(onDate)||!validDate(newDate))return {ok:false,error:"Укажите существующую дату в формате ГГГГ-ММ-ДД"};
        if(newAtMsk){newAtMsk=newAtMsk.trim();if(!/^([01]?\d|2[0-3]):[0-5]\d$/.test(newAtMsk))return {ok:false,error:"Укажите время от 00:00 до 23:59"};newAtMsk=newAtMsk.padStart(5,'0');}
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("lesson_changes").upsert(
			{ lesson_id: lessonId, on_date: onDate, status: "moved",
			  new_date: newDate || onDate, new_at_msk: newAtMsk || null, reason: reason || null },
			{ onConflict: "lesson_id,on_date" });
		return { ok: !error, error: error && error.message };
	},

	async undoLessonChange(lessonId, onDate) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("lesson_changes").delete()
			.eq("lesson_id", lessonId).eq("on_date", onDate);
		return { ok: !error, error: error && error.message };
	},

	/* ---------- Shadowing: библиотека звуков и попытки ---------- */

	async shSounds() {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.from("sh_sounds")
			.select("id,ipa,title,hint,examples,position").order("position", { ascending: true });
		if (error) { console.warn("shSounds:", error.message); return []; }
		return data || [];
	},

	async shPhrases(soundId) {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.from("sh_phrases")
			.select("id,sound_id,text,ipa,translation,level,audio_url,audio_credit,yt_id,yt_start,yt_end,position")
			.eq("sound_id", soundId).order("position", { ascending: true });
		if (error) { console.warn("shPhrases:", error.message); return []; }
		return data || [];
	},

	/* Учитель добавляет фразу в библиотеку */
	async shAddPhrase(p) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
		const { error } = await c.from("sh_phrases").insert({
			author_id: u.id, sound_id: p.sound_id, text: p.text, ipa: p.ipa || null,
			translation: p.translation || null, level: p.level || "A2",
			audio_url: p.audio_url || null, audio_credit: p.audio_credit || null,
			yt_id: p.yt_id || null, yt_start: p.yt_start || null, yt_end: p.yt_end || null,
			position: p.position || 100
		});
		return { ok: !error, error: error && error.message };
	},

	async shSaveTake(t) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false };
		const { error } = await c.from("sh_takes").insert({
			student_id: u.id, phrase_id: t.phrase_id, score: t.score,
			words_score: t.words_score, pitch_score: t.pitch_score, tempo_score: t.tempo_score,
			heard: t.heard || null, metrics: t.metrics || null
		});
		return { ok: !error, error: error && error.message };
	},

	/* Лучшие попытки ученика по списку фраз */
	async shMyBest(phraseIds) {
		if (!useCloud || !phraseIds || !phraseIds.length) return [];
		const c = ensureClient(); if (!c) return [];
		const u = await this.getUser(); if (!u) return [];
		const { data, error } = await c.from("sh_takes")
			.select("phrase_id,score,created_at")
			.eq("student_id", u.id).in("phrase_id", phraseIds)
			.order("score", { ascending: false });
		if (error) { console.warn("shMyBest:", error.message); return []; }
		return data || [];
	},

	/* Прогресс ученика по shadowing — для учителя */
	async shStudentProgress(studentId) {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.from("sh_takes")
			.select("phrase_id,score,pitch_score,tempo_score,created_at")
			.eq("student_id", studentId).order("created_at", { ascending: false }).limit(200);
		if (error) { console.warn("shStudentProgress:", error.message); return []; }
		return data || [];
	},

	/* Результаты ученика по конкретным упражнениям урока (для блочной домашки) */
	async attemptsFor(studentId, exerciseIds) {
		if (!useCloud || !exerciseIds || !exerciseIds.length) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.from("attempts")
			.select("exercise_id,ex_type,correct,created_at")
			.eq("student_id", studentId).in("exercise_id", exerciseIds)
			.order("created_at", { ascending: false });
		if (error) { console.warn("attemptsFor:", error.message); return []; }
		return data || [];
	},

	/* Названия упражнений по списку id — чтобы учитель видел, что именно задал */
	async exercisesByIds(ids) {
		if (!useCloud || !ids || !ids.length) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.from("exercises")
			.select("id,type,title,section,position").in("id", ids)
			.order("position", { ascending: true });
		if (error) { console.warn("exercisesByIds:", error.message); return []; }
		return data || [];
	},

	/* Работы всего класса, ждущие проверки */
	async hwToReview() {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const u = await this.getUser(); if (!u) return [];
		const { data } = await c.from("hw").select(HW_COLS)
			.eq("teacher_id", u.id).eq("status", "submitted")
			.order("submitted_at", { ascending: true });
		return data || [];
	},
	async deleteHW(id) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("hw").delete().eq("id", id);
		return { ok: !error, error: error && error.message };
	},
	/* Материалы (доп. ссылки сверх курса) */
	async addMaterial(studentId, title, url, note) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false, error: "not signed in" };
		const { error } = await c.from("materials").insert(
			{ teacher_id: u.id, student_id: studentId, title: title, url: url, note: note || null });
		return { ok: !error, error: error && error.message };
	},
	async listMaterials(studentId) { /* учитель */
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data } = await c.from("materials").select("id,title,url,note,created_at").eq("student_id", studentId).order("created_at", { ascending: false });
		return data || [];
	},
	async myMaterials() { /* ученик */
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const u = await this.getUser(); if (!u) return [];
		const { data } = await c.from("materials").select("id,title,url,note,created_at").eq("student_id", u.id).order("created_at", { ascending: false });
		return data || [];
	},
	async deleteMaterial(id) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const { error } = await c.from("materials").delete().eq("id", id);
		return { ok: !error, error: error && error.message };
	},
	/* Ученик: сохранить пачку ответов по юниту (детальный прогресс) */
	async saveHwAttempts(rows) {
		if (!useCloud || !rows || !rows.length) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false };
		const payload = rows.map(r => ({
			student_id: u.id, course: r.course, unit: r.unit, ex_index: r.ex_index,
			section: r.section || null, question: (r.question || "").slice(0, 500),
			answer: (r.answer == null ? null : String(r.answer).slice(0, 300)),
			correct: !!r.correct, duration_ms: r.duration_ms || null
		}));
		const { error } = await c.from("hw_attempts").insert(payload);
		return { ok: !error, error: error && error.message };
	},
	/* Ученик: своя сводка по курсу — сколько верных ответов в каждой части юнита.
	   Возвращает { "<unit>|<part>": {attempts, correct} }, например {"0|workbook":{...}}.
	   Часть берётся из префикса section ("workbook:gap"); строки без префикса
	   считаются уроком. Читает свои строки по политике ha_student_read. */
	async myHwSummary(course) {
		if (!useCloud) return {};
		const c = ensureClient(); if (!c) return {};
		const u = await this.getUser(); if (!u) return {};
		let q = c.from("hw_attempts").select("unit,section,correct").eq("student_id", u.id).limit(5000);
		if (course) q = q.eq("course", course);
		const { data, error } = await q;
		if (error || !data) { if (error) console.warn("myHwSummary:", error.message); return {}; }
		const out = {};
		data.forEach(r => {
			const raw = String(r.section || "");
			const i = raw.indexOf(":");
			const part = i > 0 ? raw.slice(0, i) : "lesson";
			const k = r.unit + "|" + part;
			if (!out[k]) out[k] = { attempts: 0, correct: 0 };
			out[k].attempts++;
			if (r.correct) out[k].correct++;
		});
		return out;
	},
	/* ---------- Чат: учитель ↔ ученик ---------- */
	/* Сообщения одной пары (учитель, ученик), по возрастанию времени.
	   sinceIso — необязательно: только новее указанного времени (для опроса). */
    async chatPage(teacherId,studentId,options={}) {
      if(!useCloud)return [];
      const c=ensureClient();if(!c)throw Error("Нет подключения к аккаунту");
      const columns="id,sender_id,teacher_id,student_id,body,read_at,created_at,att_url,att_kind,att_name,att_size,deleted_at,media_meta,homework_id";
      const ascending=!!options.after,limit=Math.min(200,Math.max(1,options.limit||100));
      let query=c.from('messages').select(columns).eq('teacher_id',teacherId).eq('student_id',studentId)
        .order('created_at',{ascending}).order('id',{ascending}).limit(limit);
      if(options.ids){if(!options.ids.length)return [];query=query.in('id',options.ids);}
      const cursor=options.after||options.before;
      if(cursor){
        const time=typeof cursor==='string'?cursor:cursor.created_at;
        if(!/^[0-9T:.+Z-]+$/.test(time||'')||!Number.isFinite(Date.parse(time)))throw Error('Некорректная дата сообщения');
        if(typeof cursor==='string')query=query.gte('created_at',time);
        else {
          if(!/^[0-9a-f-]{36}$/i.test(cursor.id||''))throw Error('Некорректный указатель сообщения');
          const op=options.after?'gt':'lt';
          query=query.or('created_at.'+op+'.'+time+',and(created_at.eq.'+time+',id.'+op+'.'+cursor.id+')');
        }
      }
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
      try{
        if(query.abortSignal)query=query.abortSignal(controller.signal);
        const {data,error}=await query;if(error)throw error;
        return ascending?(data||[]):(data||[]).reverse();
      }finally{clearTimeout(timeout);}
    },
    async chatMessages(teacherId,studentId,sinceIso) {
      return this.chatPage(teacherId,studentId,sinceIso?{after:sinceIso,limit:200}:{limit:100});
    },
	/* att — необязательное вложение: { url, kind, name, size } */
	async chatSend(teacherId, studentId, body, att, clientId, expectedUserId) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false };
		let u;try{u=await this.presentationSession();}catch(error){return {ok:false,error:'Не удалось проверить аккаунт. Повторите отправку.'};}
    if(expectedUserId&&u?.id!==expectedUserId)return {ok:false,error:'Аккаунт изменился. Обновите страницу.'};
    if (!u) return { ok: false, error: "not signed in" };
		const text = (body || "").trim();
		if (!text && !(att && att.url)) return { ok: false, error: "пусто" };
		const row = { id:clientId||crypto.randomUUID(), teacher_id: teacherId, student_id: studentId, sender_id: u.id, body: text.slice(0, 2000) };
		if (att && att.url) {
			row.att_url = att.url;
			row.att_kind = att.kind || "file";
			row.att_name = (att.name || "").slice(0, 200);
			row.att_size = att.size || null;
      row.media_meta = att.meta || {};
		}
		const { data, error } = await c.from("messages")
			.insert(row)
			.select("id,sender_id,teacher_id,student_id,body,read_at,created_at,att_url,att_kind,att_name,att_size,deleted_at,media_meta,homework_id").single();
		if(error?.code==='23505'){
      const prior=await c.from('messages').select('id,sender_id,teacher_id,student_id,body,read_at,created_at,att_url,att_kind,att_name,att_size,deleted_at,media_meta,homework_id')
        .eq('id',row.id).eq('sender_id',u.id).eq('teacher_id',teacherId).eq('student_id',studentId).maybeSingle();
      if(!prior.error&&prior.data)return {ok:true,msg:prior.data};
    }
    return { ok: !error, msg: data, error: error && error.message };
	},
	/* Удалить своё сообщение. Строка остаётся надгробием («сообщение удалено»),
	   но текст и вложение стираются: из базы, из хранилища и из реакций.
	   Файл убираем первым — если после этого что-то сорвётся, ссылка на него
	   всё равно исчезнет вместе со строкой при повторной попытке. */
	async chatDelete(messageId, attUrl) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c) return { ok: false };
		if(attUrl?.startsWith("chat-recordings:")){await c.storage.from("chat-recordings").remove([attUrl.slice(16)]);}
		if (attUrl) {
			try {
				const mark = "/chat-media/";
				const i = attUrl.indexOf(mark);
				if (i > -1) {
					const path = decodeURIComponent(attUrl.slice(i + mark.length).split("?")[0]);
					await c.storage.from("chat-media").remove([path]);
				}
			} catch (e) { /* файл мог быть уже удалён — не повод срывать удаление */ }
		}
		const { data, error } = await c.rpc("delete_message", { msg_id: messageId });
		if (error) return { ok: false, error: error.message };
		if (data === false) return { ok: false, error: "можно удалять только свои сообщения" };
		return { ok: true };
	},
	/* Поиск гифок. Ключ GIPHY живёт в секретах проекта, в браузер не попадает;
	   пустой запрос отдаёт популярное. */
	async gifSearch(q, pos) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		const c = ensureClient(); if (!c || !c.functions) return { ok: false, error: "нет связи" };
		try {
			const { data, error } = await c.functions.invoke("gif-search", {
				body: { q: q || "", pos: pos || "", limit: 24 },
			});
			if (error) {
				let msg = "Каталог гифок недоступен";
				try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch (e) {}
				return { ok: false, error: msg };
			}
			if (data && data.error) return { ok: false, error: data.error };
			return { ok: true, items: (data && data.items) || [], next: (data && data.next) || "" };
		} catch (e) { return { ok: false, error: "Каталог гифок не отвечает" }; }
	},
	/* Файл в переписку. Лежит в отдельном хранилище chat-media,
	   путь случайный — по прямой ссылке чужой файл не угадать. */
	async chatUpload(file) {
		if (!useCloud) return { ok: false, error: "нужен Supabase" };
		if (!file) return { ok: false, error: "нет файла" };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false, error: "войди заново" };
		if (file.size > 25 * 1024 * 1024) return { ok: false, error: "файл больше 25 МБ" };
		try {
			const mime = file.type || "application/octet-stream";
			const named = (file.name || "").match(/\.([a-z0-9]{1,6})$/i);
			const ext = named ? named[1].toLowerCase() : "bin";
			const path = u.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 9) + "." + ext;
			const { error } = await c.storage.from("chat-media").upload(path, file, { contentType: mime, upsert: false });
			if (error) return { ok: false, error: error.message };
			const { data } = c.storage.from("chat-media").getPublicUrl(path);
			const kind = mime.indexOf("image") === 0 ? "image"
				: mime.indexOf("video") === 0 ? "video"
				: mime.indexOf("audio") === 0 ? "audio" : "file";
			return { ok: true, url: data.publicUrl, kind: kind, name: file.name || ("файл." + ext), size: file.size };
		} catch (e) { return { ok: false, error: "не удалось загрузить" }; }
	},
	/* ---------- реакции на сообщения ---------- */
	async chatReactions(ids) {
		if (!useCloud || !ids || !ids.length) return {};
		const c = ensureClient(); if (!c) return {};
		const { data } = await c.from("message_reactions")
			.select("message_id,user_id,reaction").in("message_id", ids);
		const out = {};
		(data || []).forEach(function (r) {
			(out[r.message_id] = out[r.message_id] || []).push({ user: r.user_id, r: r.reaction });
		});
		return out;
	},
	/* Одна реакция от человека на сообщение: повторный клик по той же — снимает */
	async chatReact(messageId, reaction) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false };
		const { data: has } = await c.from("message_reactions")
			.select("reaction").eq("message_id", messageId).eq("user_id", u.id).maybeSingle();
		if (has && has.reaction === reaction) {
			const { error } = await c.from("message_reactions")
				.delete().eq("message_id", messageId).eq("user_id", u.id);
			return { ok: !error, removed: true, error: error && error.message };
		}
		if (has) {
			const { error } = await c.from("message_reactions")
				.update({ reaction: reaction }).eq("message_id", messageId).eq("user_id", u.id);
			return { ok: !error, error: error && error.message };
		}
		const { error } = await c.from("message_reactions")
			.insert({ message_id: messageId, user_id: u.id, reaction: reaction });
		return { ok: !error, error: error && error.message };
	},
	/* Живая подписка на переписку пары.
	   Раньше чат опрашивал сервер раз в 5 секунд — отсюда задержка доставки
	   и лишние запросы. Теперь база сама присылает событие, как только
	   появилось новое сообщение или входящее отметили прочитанным.
	   Возвращает функцию отписки; на неудачу — null, тогда вызывающий
	   код остаётся на опросе. */
    chatSubscribe(teacherId,studentId,onInsert,onUpdate,onStatus) {
      if(!useCloud)return null;
      const c=ensureClient();if(!c?.channel)return null;
      let stopped=false;
      const receive=callback=>payload=>{const m=payload.new;if(!stopped&&m?.teacher_id===teacherId&&m.student_id===studentId)callback?.(m);};
      try {
        const channel=c.channel('chat:'+teacherId+':'+studentId+':'+Math.random().toString(36).slice(2))
          .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'student_id=eq.'+studentId},receive(onInsert))
          .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages',filter:'student_id=eq.'+studentId},receive(onUpdate))
          .subscribe((status,error)=>{if(!stopped)onStatus?.(status,error);});
        return ()=>{stopped=true;try{Promise.resolve(c.removeChannel(channel)).catch(()=>{});}catch(error){}};
      }catch(error){onStatus?.('CHANNEL_ERROR',error);return null;}
    },
	/* Получатель отмечает входящие сообщения пары прочитанными */
	async chatMarkRead(teacherId, studentId) {
		if (!useCloud) return { ok: false };
		const c = ensureClient(); if (!c) return { ok: false };
		const u = await this.getUser(); if (!u) return { ok: false };
		const { error } = await c.from("messages")
			.update({ read_at: new Date().toISOString() })
			.eq("teacher_id", teacherId).eq("student_id", studentId)
			.neq("sender_id", u.id).is("read_at", null);
		return { ok: !error, error: error && error.message };
	},
	/* Ученик: его учитель {teacher_id, name} или null */
	async myTeacher() {
		if (!useCloud) return null;
		const c = ensureClient(); if (!c) return null;
		const { data, error } = await c.rpc("my_teacher");
		if (error) { console.warn("my_teacher:", error.message); return null; }
		return (data && data[0]) || null;
	},
	/* Учитель: непрочитанные по ученикам { student_id: count } */
	async teacherUnread() {
		if (!useCloud) return {};
		const c = ensureClient(); if (!c) return {};
		const { data, error } = await c.rpc("teacher_unread");
		if (error) { console.warn("teacher_unread:", error.message); return {}; }
		const map = {}; (data || []).forEach(r => { map[r.student_id] = r.unread; });
		return map;
	},
	/* Ученик: сколько непрочитанных сообщений от учителя */
	async myUnread() {
		if (!useCloud) return 0;
		const c = ensureClient(); if (!c) return 0;
		const u = await this.getUser(); if (!u) return 0;
		const { count, error } = await c.from("messages")
			.select("id", { count: "exact", head: true })
			.eq("student_id", u.id).neq("sender_id", u.id).is("read_at", null);
		return error ? 0 : (count || 0);
	},

	/* Учитель: детальные результаты ученика по юниту */
	async studentHwResults(studentId, course, unit) {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.rpc("student_hw_results", { p_student: studentId, p_course: course, p_unit: unit });
		if (error) { console.warn("student_hw_results:", error.message); return []; }
		return data || [];
	},
	/* Учитель: сводка ДЗ ученика (юниты, попытки, верно, время) */
	async studentHwSummary(studentId) {
		if (!useCloud) return [];
		const c = ensureClient(); if (!c) return [];
		const { data, error } = await c.rpc("student_hw_summary", { p_student: studentId });
		if (error) { console.warn("student_hw_summary:", error.message); return []; }
		return data || [];
	},

};

return api;
})();

/* Превратить ссылку внешней платформы в адрес для встраивания (iframe).
Поддержка: YouTube, Vimeo, Wordwall, LearningApps, LiveWorksheets, Quizlet,
Genially, Miro, Google Drive/Docs. Прочие ссылки — как есть. */
window.SM_embed = function (url) {
url = (url || "").trim();
if (!url) return null;
if (!/^https?:\/\//i.test(url)) url = "https://" + url;
var m;
if ((m = url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/i)))
return { src: "https://www.youtube-nocookie.com/embed/" + m[1], ratio: 56.25, name: "YouTube" };
if ((m = url.match(/vimeo\.com\/(\d+)/i)))
return { src: "https://player.vimeo.com/video/" + m[1], ratio: 56.25, name: "Vimeo" };
if ((m = url.match(/wordwall\.net\/(?:[a-z]{2,3}\/)?(?:resource|play|embed)\/(\d+)/i)))
return { src: "https://wordwall.net/embed/" + m[1], h: 500, name: "Wordwall" };
if ((m = url.match(/learningapps\.org\/(?:watch\?v=|display\?v=|view)(\w+)/i)))
return { src: "https://learningapps.org/watch?v=" + m[1], h: 540, name: "LearningApps" };
if ((m = url.match(/learningapps\.org\/(\d+)/i)))
return { src: "https://learningapps.org/watch?app=" + m[1], h: 540, name: "LearningApps" };
if (/liveworksheets\.com/i.test(url))
return { src: url, h: 900, name: "LiveWorksheets" };
if ((m = url.match(/quizlet\.com\/(\d+)/i)))
return { src: "https://quizlet.com/" + m[1] + "/flashcards/embed?x=1jj1", h: 500, name: "Quizlet" };
if ((m = url.match(/view\.geniall?y?\.?(?:ly|com)?\/(\w+)/i)))
return { src: url, h: 620, name: "Genially" };
if ((m = url.match(/miro\.com\/app\/board\/([\w=~-]+)\//i)))
return { src: "https://miro.com/app/live-embed/" + m[1] + "/", h: 620, name: "Miro" };
if ((m = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/i)))
return { src: "https://drive.google.com/file/d/" + m[1] + "/preview", h: 620, name: "Google Drive" };
if (/docs\.google\.com/i.test(url))
return { src: url.replace(/\/edit[^\/]*$/, "/preview"), h: 620, name: "Google Docs" };
return { src: url, h: 620, name: "сайт" };
};

/* ===========================================================================
   Курс ученика — из базы, а не из настроек браузера.
   Раньше активный учебник хранился только в localStorage и записывался лишь
   в админке. Поэтому ученик, которому назначен, скажем, Speakout B1, всюду
   видел Super Minds: его курс просто негде было взять.
   Теперь порядок такой: назначенный учителем курс → выбор, сохранённый
   учеником ранее → то, что осталось в браузере. Результат кладём и в
   localStorage, чтобы страницы без сети открывались сразу правильными.
   =========================================================================== */
(function () {
  if (!window.SM_useCourse) return;   // words.js не подключён — нечего настраивать

  function apply(slug) {
    if (!slug || !window.SM_COURSE_DATA[slug]) return false;
    window.SM_useCourse(slug);
    try { localStorage.setItem("sm-course", slug); } catch (e) {}
    return true;
  }

  /* Ученик сам переключил учебник — запоминаем выбор на сервере,
     чтобы он пережил другой браузер и очистку кэша. */
  window.SM.pickCourse = async function (slug) {
    if (!apply(slug)) return { ok: false, error: "неизвестный курс" };
    /* Записать выбор на сервер обязательно: при следующей загрузке страницы
       курс берётся из базы, и без этой записи выбор ученика откатывается
       на прежний учебник. Ошибку не глотаем — пусть будет видно. */
    let r = { ok: false, error: "нет сети" };
    try { r = (await window.SM.setMyCourse(slug)) || r; } catch (e) { r = { ok: false, error: String(e) }; }
    if (!r.ok) console.warn("[sm] курс не сохранён на сервере:", r.error);
    return r;
  };

  window.SM_ready = Promise.resolve(window.SM_ready).then(async function () {
    /* Speakout мог подключиться позже words.js */
    if (window.SM_absorbSpeakout) window.SM_absorbSpeakout();
    if (window.SM_absorbCourseWords) window.SM_absorbCourseWords();

    let picked = null, assigned = null, signedIn = false;
    try { signedIn = !!(await window.SM.getUser()); } catch (e) {}
    if (signedIn) {
      try { assigned = await window.SM.myCourse(); } catch (e) {}
      try {
        const prof = await window.SM.myProfile();
        if (prof && prof.course) picked = prof.course;
      } catch (e) {}
    }

    /* Главный — курс, назначенный учителем в разделе «Мой класс».
       Дальше — последний выбор самого ученика. Он лежит в браузере (его
       кладёт pickCourse в момент нажатия) и в базе (на случай другого
       устройства). Браузер идёт первым: запись в базу может не пройти,
       и тогда старое значение из базы откатывало бы свежий выбор назад —
       именно так словарь показывал чужой учебник. */
    const before = window.SM_COURSE && window.SM_COURSE.id;
    const ok = apply(assigned) || apply(window.SM_wantedCourse) || apply(picked);
    if (!ok) window.SM_useCourse(window.SM_wantedCourse);
    const after = window.SM_COURSE && window.SM_COURSE.id;

    /* Курс уточнился уже после отрисовки страницы. Страницы, которые ждут
       SM_ready, разберутся сами (они ставят SM_HANDLES_COURSE). Остальные
       успели нарисоваться на курсе по умолчанию и показали бы чужие слова —
       их обновляем один раз. */
    if (after !== before && !window.SM_HANDLES_COURSE){
      let key = "sm-reload-" + location.pathname + "-" + after;
      let already = false;
      try { already = sessionStorage.getItem(key) === "1"; sessionStorage.setItem(key, "1"); } catch (e) {}
      if (!already) { location.reload(); return { course: window.SM_COURSE, units: window.SM_UNITS }; }
    }

    return {
      course: window.SM_COURSE,
      units: window.SM_UNITS,
      assigned: assigned || null,                  /* что назначил учитель */
      picked: !!picked,                            /* ученик выбирал сам */
      needsChoice: signedIn && !assigned && !picked /* назначения нет — пусть выберет сам */
    };
  }).catch(function () {
    return { course: window.SM_COURSE, units: window.SM_UNITS, picked: false, needsChoice: false };
  });
})();

/* ---------------------------------------------------------------------------
   Подстраховка для loading="lazy".
   Часть браузеров и расширений не запускает нативную ленивую загрузку для
   картинок, вставленных скриптом: запрос не уходит вовсе, и на месте фото
   остаётся пустота. Догружаем вручную только то, что уже близко к экрану, —
   ленивость сохраняется, дальние картинки по-прежнему ждут прокрутки.
--------------------------------------------------------------------------- */
(function () {
  var t;
  function fix(img) {
    if (img.complete && img.naturalWidth > 0) return;
    img.loading = "eager";
    img.src = img.src;
  }
  function sweep() {
    var list = document.querySelectorAll('img[loading="lazy"]');
    for (var i = 0; i < list.length; i++) {
      var img = list[i], r = img.getBoundingClientRect();
      if (r.top > innerHeight * 1.5 || r.bottom < -innerHeight * 0.5) continue;
      fix(img);
    }
  }
  function schedule() { clearTimeout(t); t = setTimeout(sweep, 250); }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("load", function () { setTimeout(sweep, 1200); setTimeout(sweep, 3000); });

  /* Основной механизм: следим за появлением картинки в поле зрения сами.
     Карточки вставляются скриптом уже после загрузки страницы, поэтому за
     новыми узлами тоже наблюдаем. */
  if (window.IntersectionObserver && window.MutationObserver) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        fix(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "300px" });

    function watch(root) {
      if (!root || !root.querySelectorAll) return;
      var l = root.querySelectorAll('img[loading="lazy"]');
      for (var i = 0; i < l.length; i++) io.observe(l[i]);
    }
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        for (var i = 0; i < m.addedNodes.length; i++) {
          var n = m.addedNodes[i];
          if (n.nodeType !== 1) continue;
          if (n.matches && n.matches('img[loading="lazy"]')) io.observe(n); else watch(n);
        }
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", function () { watch(document); });
    else watch(document);
  }
})();
