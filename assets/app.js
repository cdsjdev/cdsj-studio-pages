(() => {
  'use strict';
  const base = new URL('../', document.currentScript.src);
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const get = key => { try{return JSON.parse(localStorage.getItem(key));}catch{return null;} };
  const set = (key,value) => { try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;} };
  let toastTimer;
  const toast = message => {const el=$('.toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2600);};
  const menu=$('.menu-toggle'),nav=$('#site-nav');
  menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);menu.textContent=open?'收起':'菜单';});
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && nav?.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='菜单';menu.focus();}});
  const search=$('[data-search-books]');
  search?.addEventListener('input',()=>{const q=search.value.trim().toLocaleLowerCase();let count=0;all('[data-book]').forEach(card=>{card.hidden=!card.dataset.title.toLocaleLowerCase().includes(q);if(!card.hidden)count++;});$('[data-search-empty]').hidden=count!==0;});
  const filter=$('[data-filter-videos]');
  filter?.addEventListener('change',()=>{let count=0;all('[data-film-book]').forEach(el=>{el.hidden=filter.value!=='all' && el.dataset.filmBook!==filter.value;if(!el.hidden)count++;});const empty=$('[data-video-empty]');if(empty)empty.hidden=count!==0;});
  const dialog=$('.video-dialog'),video=dialog?.querySelector('video');let lastTrigger;
  all('[data-video-src]').forEach(button=>button.addEventListener('click',()=>{
    lastTrigger=button;$('#video-title').textContent=button.dataset.videoTitle;video.pause();video.replaceChildren();
    video.src=button.dataset.videoSrc;video.poster=button.dataset.videoPoster||'';
    if(button.dataset.videoCaptions){const track=document.createElement('track');Object.assign(track,{kind:'captions',label:'中文字幕',srclang:'zh',src:button.dataset.videoCaptions,default:true});video.append(track);}
    $('.video-error').hidden=true;dialog.showModal();video.play().catch(()=>{});
  }));
  $('[data-close-video]')?.addEventListener('click',()=>dialog.close());
  dialog?.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
  dialog?.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.replaceChildren();video.load();lastTrigger?.focus();});
  video?.addEventListener('error',()=>{$('.video-error').hidden=false;});
  const reader=$('[data-book-id]');
  if(reader){
    const preference=get('cdsj-reader-settings')||{};
    let size=Number(preference.size);if(!Number.isFinite(size))size=20;size=Math.max(16,Math.min(28,size));
    let dark=preference.dark===true;
    const apply=()=>{document.documentElement.style.setProperty('--reader-size',size+'px');document.body.dataset.theme=dark?'dark':'light';const button=$('[data-reader-theme]');button.setAttribute('aria-pressed',String(dark));button.setAttribute('aria-label',dark?'切换日间阅读':'切换夜间阅读');button.textContent=dark?'日读':'夜读';};
    apply();
    all('[data-font]').forEach(button=>button.addEventListener('click',()=>{size=Math.max(16,Math.min(28,size+(button.dataset.font==='larger'?2:-2)));apply();set('cdsj-reader-settings',{size,dark});}));
    $('[data-reader-theme]')?.addEventListener('click',()=>{dark=!dark;apply();set('cdsj-reader-settings',{size,dark});});
    const docProgress=()=>Math.max(0,Math.min(1,window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight)));
    const remember=()=>set('cdsj-last-read',{book:reader.dataset.bookId,chapter:reader.dataset.chapterId,title:reader.dataset.chapterTitle,path:reader.dataset.chapterPath,progress:docProgress(),updated:Date.now()});
    $('[data-bookmark]')?.addEventListener('click',()=>{toast(remember()?'已记住阅读位置':'浏览器未允许保存，请手动收藏此页');});
    const saved=get('cdsj-last-read');
    if(new URLSearchParams(location.search).get('resume')==='1'&&saved?.path===reader.dataset.chapterPath&&Number.isFinite(saved.progress))requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo(0,Math.max(0,Math.min(1,saved.progress))*(document.documentElement.scrollHeight-window.innerHeight))));
    let tick=false;
    window.addEventListener('scroll',()=>{if(!tick){requestAnimationFrame(()=>{$('.reading-progress>span').style.width=(docProgress()*100)+'%';tick=false;});tick=true;}},{passive:true});
    window.addEventListener('pagehide',remember);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')remember();});
  }
  const resume=$('[data-resume]');
  if(resume){const saved=get('cdsj-last-read');if(saved?.path)(window.CDSJ_CATALOG?Promise.resolve(window.CDSJ_CATALOG):fetch(new URL('assets/catalog.json',base)).then(r=>{if(!r.ok)throw Error();return r.json();})).then(catalog=>{
    const book=catalog.find(n=>n.id===saved.book);const chapter=book?.chapters.find(c=>c.id===saved.chapter&&c.path===saved.path);if(!chapter)return;
    $('[data-resume-title]').textContent=book.title+' · '+chapter.title;
    $('[data-resume-link]').href=new URL(chapter.path+'?resume=1',base).href;resume.hidden=false;
  }).catch(()=>{});}
})();

;(()=>{const own=document.currentScript;if(!own)return;const script=document.createElement('script');script.src=new URL('music.js?v=2',own.src).href;document.head.append(script);})();
