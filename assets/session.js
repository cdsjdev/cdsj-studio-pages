(() => {
 const nav=document.getElementById('site-nav');if(!nav)return;
 const logout=document.createElement('button');logout.type='button';logout.className='session-logout';logout.textContent='退出';logout.setAttribute('aria-label','退出当前阅读会话');
 logout.addEventListener('click',()=>{try{sessionStorage.removeItem('cdsj-unlock-v1');}catch{}location.reload();});nav.append(logout);
 // Removing the old decrypted page from the back-forward cache prevents reading it after logout.
 window.addEventListener('pageshow',event=>{if(event.persisted){try{if(!sessionStorage.getItem('cdsj-unlock-v1'))location.reload();}catch{location.reload();}}});
})();
