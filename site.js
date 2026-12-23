(() => {
  'use strict';
  const $ = (selector, scope=document) => scope.querySelector(selector);
  const all = (selector, scope=document) => Array.from(scope.querySelectorAll(selector));
  const root = document.documentElement;
  const mast = $('.masthead');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const theme = $('.theme');
  const menu = $('.menu');
  const nav = $('#navigation');

  function changeScene(dark) {
    root.dataset.theme=dark?'dark':'light';
    theme.setAttribute('aria-pressed',String(dark));
    theme.title=dark?'Switch to sunset':'Switch to moonlight';
    theme.setAttribute('aria-label',theme.title);
    $('use',theme).setAttribute('href',dark?'#sun':'#moon');
    $('meta[name="theme-color"]').content=dark?'#050e22':'#08151e';
    window.dispatchEvent(new Event('themechange'));
  }
  changeScene(root.dataset.theme==='dark');
  theme.addEventListener('click',()=>{
    const dark=root.dataset.theme!=='dark';
    changeScene(dark);
    try { localStorage.setItem('kdr-scene',dark?'moonlight':'sunset'); } catch (_) {}
  });

  const collection=$('.work-grid');
  const selectors=all('[data-layout]');
  selectors.forEach(button=>button.addEventListener('click',()=>{
    const view=button.dataset.layout;
    if (collection.dataset.view===view) return;
    selectors.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    collection.dataset.view=view;
    if(!reduced.matches && !root.classList.contains('paused') && collection.animate){
      collection.animate([{opacity:.26,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0px)'}],{duration:480,easing:'cubic-bezier(.2,.7,.19,1)'});
    }
    requestTrack();
  }));

  function setMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Close menu':'Open menu');
    nav.classList.toggle('open',open);
    mast.classList.toggle('expanded',open);
  }
  menu.addEventListener('click',()=>{
    const opening=!nav.classList.contains('open');
    setMenu(opening);
    if(opening) $('a',nav).focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.bar')) setMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){
      setMenu(false);menu.focus();
    }
  });
  matchMedia('(max-width: 760px)').addEventListener('change',()=>setMenu(false));

  const navLinks=all('a',nav);
  const anchors=navLinks.map(link=>$(link.hash));
  const footer=$('footer');
  let scheduled=false;
  function trackSection(){
    mast.classList.toggle('scroll',scrollY>40);
    const limit=window.innerHeight*.38;
    let active=null;
    for(let i=0;i<anchors.length;i++) if(anchors[i].getBoundingClientRect().top<=limit)active=navLinks[i];
    if(footer.getBoundingClientRect().top<limit || window.scrollY+innerHeight>=root.scrollHeight-2)active=null;
    navLinks.forEach(link=>{
      if(link===active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    scheduled=false;
  }
  function requestTrack(){
    if(!scheduled) { requestAnimationFrame(trackSection); scheduled=true; }
  }
  window.addEventListener('resize',requestTrack);
  window.addEventListener('scroll',requestTrack,{passive:true});
  requestTrack();

  if ('IntersectionObserver' in window && !reduced.matches) {
    const reveal=new IntersectionObserver(entries=>{
      entries.forEach(({target,isIntersecting})=>{
        if(isIntersecting){
          target.classList.add('shown');
          target.classList.remove('pending');
          reveal.unobserve(target);
        }
      });
    },{rootMargin:'0px 0px -4% 0px'});
    all('.reveal, .metrics').forEach(el=>{
      if(el.getBoundingClientRect().top>window.innerHeight){
        el.classList.add('pending');
        reveal.observe(el);
      }
    });
    // Keyboard users and fragment links can arrive before a scroll finishes.
    document.addEventListener('focusin',e=>{
      const block=e.target.closest('.pending');
      if(block) block.classList.remove('pending');
    });
  }

  const dialog = $('#case-dialog');
  const body = $('.case-body',dialog);
  const cases=all('.project [data-case]');
  const nextButton=$('.next-project',dialog);
  let origin, current;
  function populate(key) {
    current=cases.findIndex(el=>el.dataset.case===key);
    const next=cases[(current+1)%cases.length];
    body.textContent='';
    body.appendChild($('#'+key).content.cloneNode(true));
    const title=$('h2',body);
    title.id='case-title';
    title.setAttribute('tabindex','-1');
    const plot=document.createElement('div');
    $('.outcome',body).insertAdjacentElement('afterend',plot);
    window.drawDiagram(plot,key);
    $('.case-label',dialog).textContent='Project 0'+(current+1)+' / 0'+cases.length;
    $('.next-name',dialog).textContent=next.textContent;
    if(!reduced.matches && !root.classList.contains('paused') && body.animate){
      body.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0px)'}],{duration:330,easing:'ease-out'});
    }
    dialog.scrollTop=0;
  }
  nextButton.addEventListener('click',()=>{
    populate(cases[(current+1)%cases.length].dataset.case);
    $('#case-title').focus({preventScroll:true});
  });
  function openProject(button) {
    origin=button;
    populate(button.dataset.case);
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open','');
    root.classList.add('locked');
    window.dispatchEvent(new Event('dialogchange'));
    dialog.scrollTop=0;
    $('.close',dialog).focus({preventScroll:true});
  }
  function restore() {
    if(dialog.hasAttribute('open') || !origin) return;
    root.classList.remove('locked');
    window.dispatchEvent(new Event('dialogchange'));
    if(origin) origin.focus({preventScroll:true});
    origin=null;
  }
  function closeProject() {
    if(dialog.close) dialog.close();
    else dialog.removeAttribute('open');
    restore();
  }
  all('[data-case]').forEach(button=>button.addEventListener('click',()=>openProject(button)));
  $('.close',dialog).addEventListener('click',closeProject);
  dialog.addEventListener('close',restore);
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const {top,bottom,left,right}=dialog.getBoundingClientRect();
    if(e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom)closeProject();
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !dialog.close && dialog.hasAttribute('open'))closeProject();
  });

  // Clipboard API for HTTPS and a selection fallback for a local preview.
  const copy=$('.copy'),status=$('#status');
  let messageTimer;
  copy.addEventListener('click',async()=>{
    clearTimeout(messageTimer);
    const email=$('.email a');
    let copied=false;
    try {
      await navigator.clipboard.writeText(email.textContent);
      copied=true;
    } catch (_) {
      const range=document.createRange();
      range.selectNodeContents(email);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try {copied=document.execCommand('copy');}catch(_){}
      if(copied)selection.removeAllRanges();
    }
    status.textContent=copied?'Email copied':'Email selected. Use your device’s Copy command.';
    $('use',copy).setAttribute('href',copied?'#check':'#copy');
    messageTimer=setTimeout(()=>{
      status.textContent='';$('use',copy).setAttribute('href','#copy');
    },3000);
  });

  const formatter = new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'});
  const clocks = all('.clock');
  function updateClock(){
    const now=new Date();
    clocks.forEach(time=>{ time.dateTime=now.toISOString();time.textContent=formatter.format(now); });
  }
  updateClock();
  setInterval(updateClock,15000);
})();
