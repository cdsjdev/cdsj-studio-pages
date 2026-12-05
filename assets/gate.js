(() => {
 'use strict';
 const config=JSON.parse(document.getElementById('encrypted-page').textContent);
 const form=document.getElementById('login-form'),message=document.getElementById('login-message'),button=form.querySelector('button');
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
 const storageKey='cdsj-unlock-v1';
 let busy=false;
 async function open(raw){
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(config.iv)},key,decode(config.data));
  const text=new TextDecoder('utf-8',{fatal:true}).decode(result);
  try{sessionStorage.setItem(storageKey,JSON.stringify({salt:config.salt,key:encode(raw)}));}catch{}
  // Exact authenticated HTML from the private build; scripts run as the normal reader document.
  document.open();document.write(text.replaceAll('chapter-001-flood.png','chapter-001-minimal.png').replaceAll('assets/styles.css"','assets/styles.css?v=waist1"').replaceAll('assets/app.js"','assets/app.js?v=music1"'));document.close();
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;busy=true;button.disabled=true;message.textContent='正在解密，请稍候…';
  try{
   if(!crypto.subtle)throw Error('Web Crypto unavailable');
   const username=form.elements.username.value.trim(),password=form.elements.password.value;
   const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(username+'\u0000'+password),'PBKDF2',false,['deriveBits']);
   const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:decode(config.salt),iterations:config.iterations,hash:'SHA-256'},material,256);
   form.elements.password.value='';await open(raw);
  }catch{message.textContent=window.isSecureContext?'用户名或密码不正确，请重新输入。':'请通过 HTTPS 或 localhost 打开此页面。';button.disabled=false;busy=false;}
 });
 try{const cached=JSON.parse(sessionStorage.getItem(storageKey));if(cached?.salt===config.salt){busy=true;button.disabled=true;message.textContent='正在恢复阅读…';open(decode(cached.key)).catch(()=>{sessionStorage.removeItem(storageKey);busy=false;button.disabled=false;message.textContent='请重新登录。';});}}catch{}
})();

;(()=>{const own=document.currentScript;if(!own)return;const script=document.createElement('script');script.src=new URL('music.js?v=1',own.src).href;document.head.append(script);})();
