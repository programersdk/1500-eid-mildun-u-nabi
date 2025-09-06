// scripts: load data, populate UI, search, timeline modal, dark mode
(function(){
  const CHAPTERS_URL = './data/chapters.json';
  const TIMELINE_URL = './data/timeline.json';

  function qs(sel, el=document) { return el.querySelector(sel) }
  function qsa(sel, el=document) { return Array.from(el.querySelectorAll(sel)) }

  // fetch JSON helpers
  async function fetchJson(url){ try{ const r=await fetch(url); return await r.json() }catch(e){console.warn('fetch failed',url,e);return null} }

  // populate featured on index
  async function populateFeatured(){
    const el = qs('#featured-chapters');
    const data = await fetchJson(CHAPTERS_URL) || {chapters:[]};
    const featured = data.chapters.slice(0,4);
    el.innerHTML = featured.map(c=>`<a class="card" href="./seerah.html#${c.id}"><h3>${c.title}</h3><p>${c.excerpt||''}</p></a>`).join('');
  }

  // populate chapters list on seerah page
  async function populateChaptersList(){
    const list = qs('#chapters-list');
    if(!list) return;
    const data = await fetchJson(CHAPTERS_URL) || {chapters:[]};
    list.innerHTML = data.chapters.map(c=>`<li><a href="#" data-id="${c.id}">${c.title}</a></li>`).join('');

    list.addEventListener('click', e=>{
      const a = e.target.closest('a'); if(!a) return; e.preventDefault(); const id=a.dataset.id; openChapter(id);
    });

    // if page loaded with hash
    const hash = location.hash.replace('#',''); if(hash) openChapter(hash);
  }

  function renderChapterToDOM(ch){
    const title = qs('#chapter-title'); const content = qs('#chapter-content');
    if(title) title.textContent = ch.title;
    if(content) content.innerHTML = ch.html || `<p class="placeholder">${ch.excerpt||'ابواب کی عبارت یہاں شامل کریں۔'}</p>`;
  }

  async function openChapter(id){
    const data = await fetchJson(CHAPTERS_URL) || {chapters:[]};
    const ch = data.chapters.find(x=>x.id===id);
    if(!ch) return alert('باب نہیں ملا');
    renderChapterToDOM(ch);
    history.replaceState(null,'',`#${id}`);
    window.scrollTo({top:0,behavior:'smooth'});
  }

  // populate timeline
  async function populateTimeline(){
    const el = qs('#timeline'); if(!el) return;
    const data = await fetchJson(TIMELINE_URL) || {events:[]};
    el.innerHTML = data.events.map(ev=>`<div class="timeline-item" data-id="${ev.id}"><strong>${ev.year||''}</strong> — <span class="title">${ev.title}</span><p class="muted">${ev.excerpt||''}</p></div>`).join('');
    el.addEventListener('click', e=>{ const item = e.target.closest('.timeline-item'); if(!item) return; openModalForEvent(item.dataset.id); });
  }

  async function openModalForEvent(id){
    const data = await fetchJson(TIMELINE_URL) || {events:[]};
    const ev = data.events.find(x=>x.id===id); if(!ev) return;
    const modal = qs('#modal'); qs('#modal-content').innerHTML = `<h2>${ev.title}</h2><p>${ev.html||ev.excerpt||''}</p>`; modal.setAttribute('aria-hidden','false');
  }

  // modal close
  function initModal(){
    document.body.addEventListener('click', e=>{
      if(e.target.closest('.modal-close')){ const modal = qs('#modal'); modal.setAttribute('aria-hidden','true'); }
    });
  }

  // search
  async function initSearch(){
    const input = qs('#search-input'); if(!input) return;
    const data = await fetchJson(CHAPTERS_URL) || {chapters:[]};
    input.addEventListener('input', e=>{
      const q = e.target.value.trim(); const out = qs('#search-results'); if(!q){ out.innerHTML=''; return; }
      const matches = data.chapters.filter(c=> (c.title+c.excerpt+(c.html||'')).toLowerCase().includes(q.toLowerCase()));
      out.innerHTML = matches.map(m=>`<a class="card" href="./seerah.html#${m.id}"><h3>${m.title}</h3><p>${m.excerpt||''}</p></a>`).join('') || '<div class="card">کوئی نتیجہ نہیں ملا</div>';
    });
  }

  // gallery
  async function populateGallery(){
    const el = qs('#gallery'); if(!el) return;
    // placeholder images list
    const imgs = [
      {id:'g1',title:'Calligraphy 1',src:'./gallery/img1.jpg'},
      {id:'g2',title:'Masjid Nabawi',src:'./gallery/img2.jpg'}
    ];
    el.innerHTML = imgs.map(i=>`<div class="tile"><img src="${i.src}" alt="${i.title}" style="width:100%;height:auto;border-radius:6px" /><div>${i.title}</div></div>`).join('');
  }

  // nav toggle for small screens
  function initNavToggle(){
  const btn = qs('.nav-toggle'); if(!btn) return;
  // If we have a side-drawer, the drawer handlers will manage the hamburger; avoid duplicate toggles
  const drawer = qs('#sideDrawer'); if(drawer) return;
  btn.addEventListener('click', ()=>{ const expanded = btn.getAttribute('aria-expanded')==='true'; btn.setAttribute('aria-expanded', String(!expanded)); document.body.classList.toggle('nav-open'); });
  }

  // dark mode toggle via class on body
  function initDarkModeToggle(){
    // if user has saved preference
    const saved = localStorage.getItem('dark'); if(saved==='1') document.body.classList.add('dark');
    // visible toggle button
    const btn = qs('#darkToggle'); if(btn){ btn.addEventListener('click', ()=>{ document.body.classList.toggle('dark'); localStorage.setItem('dark', document.body.classList.contains('dark')?'1':'0'); }); }
    // legacy double-click on branding
    const logo = qs('.branding'); if(logo) logo.addEventListener('dblclick', ()=>{ document.body.classList.toggle('dark'); localStorage.setItem('dark', document.body.classList.contains('dark')?'1':'0'); });
  }

  // header sticky on scroll and side drawer
  function initHeaderInteractions(){
    const header = qs('#siteHeader'); if(!header) return;
    const drawer = qs('#sideDrawer'); const openBtn = qs('.hamburger'); const closeBtn = qs('#drawerClose');

    // sticky
    let lastScroll = 0; window.addEventListener('scroll', ()=>{
      const sc = window.scrollY || window.pageYOffset; if(sc>60){ header.classList.add('sticky'); } else { header.classList.remove('sticky'); }
      lastScroll = sc;
    }, {passive:true});

  // drawer open/close
  function openDrawer(){ if(!drawer) return; drawer.setAttribute('aria-hidden','false'); document.documentElement.style.overflow='hidden'; if(openBtn) openBtn.setAttribute('aria-expanded','true'); const firstLink = drawer.querySelector('a'); if(firstLink) firstLink.focus(); }
  function closeDrawer(){ if(!drawer) return; drawer.setAttribute('aria-hidden','true'); document.documentElement.style.overflow='auto'; if(openBtn) openBtn.setAttribute('aria-expanded','false'); }
  if(openBtn){ openBtn.addEventListener('click', (e)=>{ e.stopPropagation(); openDrawer(); }); }
  if(closeBtn){ closeBtn.addEventListener('click', (e)=>{ e.stopPropagation(); closeDrawer(); }); }
  // close drawer on outside click
  document.addEventListener('click', (e)=>{ if(!drawer) return; if(drawer.getAttribute('aria-hidden')==='false' && !e.target.closest('.side-drawer') && !e.target.closest('.hamburger')){ closeDrawer(); } });
  // escape to close
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && drawer && drawer.getAttribute('aria-hidden')==='false'){ closeDrawer(); } });
  }

  // search toggle (header) - toggles visibility of search input in header area
  function initSearchToggle(){
    const btn = qs('#searchToggle'); if(!btn) return; const searchBox = qs('#search-input');
    btn.addEventListener('click', ()=>{ if(!searchBox) return; searchBox.scrollIntoView({behavior:'smooth',block:'center'}); searchBox.focus(); });
  }

  // language switcher
  function initLanguageSwitcher(){
    const switcher = qs('#langSwitch'); if(!switcher) return;
    const btnUr = switcher.querySelector('.lang-btn'); const btnEn = switcher.querySelector('.lang-btn.en');
    const saved = localStorage.getItem('lang') || 'ur';
    function apply(lang){ if(lang==='en'){ btnUr.classList.remove('active'); btnEn.classList.add('active'); document.documentElement.lang='en'; document.documentElement.dir='ltr'; } else { btnEn.classList.remove('active'); btnUr.classList.add('active'); document.documentElement.lang='ur'; document.documentElement.dir='rtl'; } localStorage.setItem('lang', lang); }
    apply(saved);
    btnUr.addEventListener('click', ()=>apply('ur'));
    btnEn.addEventListener('click', ()=>apply('en'));
  }

  // Initialize relevant bits depending on page
  document.addEventListener('DOMContentLoaded', ()=>{
    populateFeatured(); populateChaptersList(); populateTimeline(); populateGallery(); initModal(); initSearch(); initNavToggle(); initDarkModeToggle();
  initHeaderInteractions(); initSearchToggle(); initLanguageSwitcher();
  });
})();
