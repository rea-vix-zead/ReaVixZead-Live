(() => {
 'use strict';
 const API="https://reavixzead-starboard.workspace-533554.chatgpt.site";
 const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
 let memoryVisitor;
 function uuid(){if(crypto.randomUUID)return crypto.randomUUID();const a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;const s=[...a].map(n=>n.toString(16).padStart(2,'0')).join('');return s.slice(0,8)+'-'+s.slice(8,12)+'-'+s.slice(12,16)+'-'+s.slice(16,20)+'-'+s.slice(20);}
 function visitor(day){let value=memoryVisitor;try{value=JSON.parse(localStorage.getItem('rvz-public-visitor'))||value;}catch{}if(!value||value.day!==day||!UUID.test(value.id)){value={day,id:uuid(),recorded:false};}memoryVisitor=value;try{localStorage.setItem('rvz-public-visitor',JSON.stringify(value));}catch{}return value;}
 function saveVisitor(value){memoryVisitor=value;try{localStorage.setItem('rvz-public-visitor',JSON.stringify(value));}catch{}}
 async function api(path,options={}){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{const response=await fetch(API+path,{credentials:'omit',signal:controller.signal,...options});const data=await response.json();if(!response.ok){const error=new Error(data.error||'服務暫時忙碌，晚一點再試試。');error.status=response.status;throw error;}return data;}finally{clearTimeout(timer);}
 }
 function paintCount(data){document.querySelectorAll('[data-daily-visitors]').forEach(el=>{el.textContent=Number.isInteger(data.count)&&data.count>=0?String(data.count):'暫無資料';});document.querySelectorAll('[data-visitor-day]').forEach(el=>{el.textContent=data.day+' · 台灣時間';});}
 async function countVisit(){
  try{let data=await api('/api/visits');const who=visitor(data.day);if(!who.recorded){data=await api('/api/visits',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId:who.id})});who.day=data.day;who.recorded=true;saveVisitor(who);}paintCount(data);}
  catch{document.querySelectorAll('[data-daily-visitors]').forEach(el=>{el.textContent='暫無資料';});}
 }
 countVisit();
 const form=document.getElementById('starboard-form');if(!form)return;
 const list=document.getElementById('starboard-list'),status=document.getElementById('starboard-list-status'),more=document.getElementById('starboard-more');
 const loginPanel=document.getElementById('starboard-login-panel'),authStatus=document.getElementById('starboard-auth-status');
 const emotes={watch:['raven-watch.png','看戲'],live:['raven-live.png','開播'],cheer:['raven-cheer.png','加油'],celebrate:['raven-celebrate.png','慶祝']};
 let cursor=null,loading=false,submissionId=uuid(),session='';
 const sessionKey='rvz-starboard-session';
 try{session=sessionStorage.getItem(sessionKey)||'';}catch{}
 function post(path,data,authenticated=false){
  const headers={'Content-Type':'application/json'};
  if(authenticated&&session)headers.Authorization='Bearer '+session;
  return api(path,{method:'POST',headers,body:JSON.stringify(data)});
 }
 function showSession(value,notice=''){
  session=value;
  try{if(value)sessionStorage.setItem(sessionKey,value);else sessionStorage.removeItem(sessionKey);}catch{}
  if(loginPanel)loginPanel.hidden=Boolean(value);
  form.hidden=!value;
  if(authStatus)authStatus.textContent=notice;
 }
 function authError(error){
  if(error.status===401||error.status===403)showSession('',error.message);
 }
 async function startSession(){
  if(!loginPanel)return;
  showSession(session);
  const hash=location.hash.slice(1);
  if(!hash.startsWith('starboard-login=')&&!hash.startsWith('starboard-error='))return;
  history.replaceState(null,'','#starboard');
  document.getElementById('starboard').scrollIntoView();
  const params=new URLSearchParams(hash);
  if(params.has('starboard-error')){
   showSession('',params.get('starboard-error')==='membership'?'只有「狗窩小鎮｜Doghouse Town」成員可以留言，加入後再試一次。':'Discord 登入尚未完成，請再試一次。');
   return;
  }
  authStatus.textContent='正在確認 Discord 登入……';
  try{const data=await post('/api/discord/exchange',{ticket:params.get('starboard-login')});showSession(data.session,'已登入，可以留言了。');}
  catch(error){showSession('',error.message);}
 }
 const node=(tag,text,className)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;};
 function render(message){
  const item=node('article',undefined,'starboard-message'),heading=node('div',undefined,'starboard-author'),emote=emotes[message.emote]||emotes.watch;
  const image=node('img');image.src='assets/'+emote[0];image.alt='渡鴉表情：'+emote[1];image.width=52;image.height=52;
  const author=node('div');const time=node('time',new Date(message.createdAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}));time.dateTime=new Date(message.createdAt).toISOString();author.append(node('strong',message.nickname),time);heading.append(image,author);item.append(heading,node('p',message.body,'starboard-body'));
  if(message.reply){const reply=node('div',undefined,'starboard-reply');reply.append(node('strong','杰德回覆'),node('p',message.reply));item.append(reply);}
  if(loginPanel){
   const report=node('button','檢舉留言','button button-secondary');report.type='button';
   report.addEventListener('click',async()=>{
    if(!session){authStatus.textContent='請先用 Discord 登入，再檢舉這則留言。';document.getElementById('starboard-login').focus();return;}
    report.disabled=true;
    try{await post('/api/reports',{id:message.id},true);report.textContent='已送出檢舉';}
    catch(error){authError(error);status.textContent=error.message;report.disabled=false;}
   });
   item.append(report);
  }
  list.append(item);
 }
 async function load(reset){
  if(loading)return;loading=true;more.disabled=true;document.getElementById('starboard-refresh').disabled=true;
  status.textContent='正在收集星光……';
  try{const data=await api('/api/messages'+(!reset&&cursor?'?cursor='+encodeURIComponent(cursor):''));if(reset)list.replaceChildren();data.messages.forEach(render);cursor=data.nextCursor;more.hidden=!cursor;status.textContent=list.children.length?'這裡只顯示已通過審核的留言。':'還沒有公開留言，來留下一句問候吧。';}
  catch{status.textContent='留言暫時無法載入，稍後按「重新整理留言」再試試。';}
  finally{loading=false;more.disabled=false;document.getElementById('starboard-refresh').disabled=false;}
 }
 more.addEventListener('click',()=>load(false));document.getElementById('starboard-refresh').addEventListener('click',()=>load(true));load(true);
 document.getElementById('starboard-logout')?.addEventListener('click',()=>showSession('','已登出留言板。'));
 startSession();
 form.addEventListener('input',()=>{submissionId=uuid();});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(!form.reportValidity())return;
  const button=document.getElementById('starboard-submit'),notice=document.getElementById('starboard-submit-status');if(button.disabled)return;
  button.disabled=true;notice.textContent='正在把問候送到星河……';
  try{const data=new FormData(form);
   await post('/api/messages',{id:submissionId,nickname:data.get('nickname'),message:data.get('message'),emote:data.get('emote'),website:data.get('website')},true);
   document.getElementById('starboard-message').value='';submissionId=uuid();notice.textContent='留言已公開。謝謝你的問候！';await load(true);
  }catch(error){authError(error);notice.textContent=error.name==='AbortError'?'連線有點久，內容還在，可以稍後再送一次。':error.message||'留言暫時無法送出，請稍後再試。';}
  finally{button.disabled=false;}
 });
})();

