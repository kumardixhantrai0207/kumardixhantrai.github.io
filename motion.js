// Live atmosphere and a small illustrative model of contact pressure.
// The two landscape illustrations are fixed backdrops. The foreground is drawn live.
(() => {
  'use strict';
  const $ = s=>document.querySelector(s);
  const root=document.documentElement, hero=$('#hero'), sky=$('#sky'), surface=$('#contact-surface');
  const button=$('.motion'), pressure=$('#force-input');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,max,min,exp,pow}=Math, tau=2*PI;
  const light=sky.getContext('2d'), lab=surface.getContext('2d');
  let night=root.dataset.theme==='dark', playing=!reduced.matches;
  let skyVisible=true,labVisible=false, raf=0, last=0, t=0, labTime=0;
  let w=0,h=0, sunX=0,sunY=0, px=0, mx=0,my=0;
  let seed=1403;
  const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const stars=Array.from({length:142},()=>[rand(),rand(),rand(),.29+rand()*.89]);
  const fireflies=Array.from({length:70},()=>[rand(),rand(),rand()*tau,rand()]);
  const birds=Array.from({length:7},(_,i)=>[i,rand(),rand(),rand()]);
  let impulse=null;
  let strength=.42,target=.42,speed=0;
  function size(){
    px=min(devicePixelRatio||1,1.7);
    w=hero.clientWidth; h=hero.clientHeight;
    sky.width=w*px;sky.height=h*px;light.setTransform(px,0,0,px,0,0);
    const rect=$('.view').getBoundingClientRect(), cover=max(rect.width/1672,rect.height/941);
    sunX=(rect.width-cover*1672)*(innerWidth<=700?.812:.76)+1319*cover;
    sunY=rect.top-hero.getBoundingClientRect().top+(rect.height-cover*941)*.47+352*cover;
    const sw=surface.clientWidth||520,sh=surface.clientHeight||320;
    surface.width=sw*px;surface.height=sh*px;
    lab.setTransform(surface.width/800,0,0,surface.height/510,0,0);
    renderSky();drawPad();schedule();
  }
  function shimmer(ctx,x,y,r,color,alpha){
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'rgba('+color+','+alpha+')');
    grad.addColorStop(.44,'rgba('+color+','+alpha*.27+')');
    grad.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function shootingStar(x,y,age,len,angle){
    if(age<0||age>1)return;
    const ease=1-pow(1-age,1.75), head=len*ease;
    const tail=max(0,head-len*.47*(1-age*age));
    light.save();light.translate(x,y);light.rotate(angle);
    const grad=light.createLinearGradient(tail,0,head+.01,0);
    grad.addColorStop(0,'rgba(220,235,255,0)');grad.addColorStop(1,'#fff7dc');
    light.strokeStyle=grad;light.lineWidth=1.3;light.globalAlpha=sin(age*PI)*.85;
    light.beginPath();light.moveTo(tail,0);light.lineTo(head,0);light.stroke();
    shimmer(light,head,0,8,'254,233,197',.65);light.restore();
  }

  // A shallow V in changing formation. Each bird glides between short wingbeats.
  function fly(){
    const scale=min(w/1410,h/810), phase=(t*.037+.49)%1;
    const opacity=min(1,phase*4,(1-phase)*5);
    const x0=(phase*.83+.156)*w;
    const y0=sunY-(.023+.051*sin(phase*6.28+2))*h;
    if(w<720 || night || w/h<1.15)return;
    light.fillStyle='#181312';
    for (const [i,z,a,b] of birds){
      const t0=t*(.82+z*.17)+a;
      const gliding=max(.08,min(1,1.1+1.55*sin(2.42*t0)));
      const up=-.39+.62*sin(13.3*t0)*gliding;
      const bend=up*.46-.31;
      const cx=x0-(i*21+z*22)*scale+sin(t0*1.9)*4;
      const cy=y0+(.55*(i%2===0?i:-i)*14+b*15)*scale+sin(t0*2.3)*3;
      const s=(4+4.5*b)*scale;
      light.save();
      light.translate(cx,cy); light.scale(s,s); light.rotate(.12*sin(t0));
      light.globalAlpha=opacity*(.66+b*.32);
      light.beginPath();
      light.moveTo(-1,up);light.quadraticCurveTo(-.32,bend,0,-.085);
      light.quadraticCurveTo(.32,bend,1,up);
      light.quadraticCurveTo(.42,bend+.16,.03,.1);light.lineTo(-.05,.1);
      light.quadraticCurveTo(-.46,bend+.16,-1,up);light.fill();light.restore();
    }
  }
  function renderSky(){
    if(!w)return;
    light.clearRect(0,0,w,h);
    const glow=night?'184,216,255':'255,188,105';
    light.globalCompositeOperation='lighter';
    shimmer(light,sunX,sunY,min(w,h)*.34,glow,.066+.038*sin(t*.98));
    for(const [a,b,z,r] of stars){
      const x=a*w+z*mx*12, y=b*h*.245+z*my*8;
      const glint=pow(.5+.5*sin(t*(.8+z)+a*50),4);
      light.fillStyle=night?'#bfdaff':'#f8ebd8';
      light.globalAlpha=(.1+.77*glint)*(.9-.6*b)*(night?1:.75);
      light.beginPath();light.arc(x,y,r,0,tau);light.fill();
      if(z>.92&&glint>.7)shimmer(light,x,y,6,glow,.53);
    }
    light.globalAlpha=1;
    for (const [a,b,z,r] of fireflies){
      const x=(((a+t*.0038*(r+.45))%1)*.71+.31)*w+14*sin(.34*t+z)+mx*r*20;
      const y=sunY+(h-sunY)*(.82-((b+t*.006*(1+r))%1)*.7)+13*cos(t*.4+z)+r*my*13;
      const dim=max(.01,sin(t*(.5+.5*r)+z)*.43+.46);
      light.globalAlpha=(.21+.64*r)*dim;
      light.fillStyle=night?'#bfdaff':'#ffd4a1';
      light.beginPath();light.arc(x,y,.4+r*.89,0,tau);light.fill();
      if(r>.55)shimmer(light,x,y,6.6,glow,.47);
    }
    light.globalAlpha=1;
    const streak=t%13;
    shootingStar(w*.76,h*.082,(streak-1.45)/1.85,w*.122,2.67);
    if(night)shootingStar(w*.55,h*.02,(streak-8.6)/1.7,w*.12,2.52);
    if(impulse)shootingStar(impulse[0],impulse[1],(t-impulse[2])/1.35,.15*w,2.64);
    light.globalCompositeOperation='source-over';
    fly();
  }

  // This surface is a conceptual response to the slider, not experimental readings.
  const pad=(u,v)=> {
    const d=pow(u*3.4,2)+pow(v*2.1,2), r=exp(-d);
    const sink=(14+strength*117)*r;
    const crest=sin(3.9*d-labTime*2.4)*6.5*exp(-d*.63)*(strength+.16);
    return [400+u*440*(1+.46*v),288+v*181+sink+crest];
  };
  function drawPad(){
    if(!lab)return;
    lab.clearRect(0,0,800,510);
    const color=night?'140,198,245':'236,161,107';
    const center=pad(0,0), depth=102;
    const yy=center[1]-depth*.99;
    shimmer(lab,400,yy,240,color,.13);
    // Draw the grid behind and in front of the point of contact separately.
    function grid(lo,hi){
      lab.beginPath();lab.lineWidth=1.12;
      for(let j=lo;j<=hi;j++){
        for(let i=-54;i<=54;i++){
          const p=pad(i/54,j/19);
          if(i===-54) lab.moveTo(...p);else lab.lineTo(...p);
        }
      }
      for(let i=-27;i<=27;i++){
        const start=lo===1?0:lo*2;
        for(let j=start;j<=hi*2;j++){
          const p=pad(i/27,j/38);
          if(j===start)lab.moveTo(...p);else lab.lineTo(...p);
        }
      }
      const fade=lab.createLinearGradient(0,98,0,506);
      fade.addColorStop(0,'rgba(255,255,255,.04)');
      fade.addColorStop(.52,'rgba(247,247,241,.7)');
      fade.addColorStop(1,'rgba('+color+',.16)');
      lab.strokeStyle=fade;lab.stroke();
    }
    grid(-19,0);
    const sphere=lab.createRadialGradient(364,yy-52,3,396,yy-5,112);
    (night?['#f6ffff','#cbe9ff','#669ed0','#112949','#82c4ea']:['#fff8ca','#ffb16b','#eb6c32','#852c17','#ff7d3c']).forEach((c,i)=>sphere.addColorStop([0,.28,.66,.92,1][i],c));
    lab.fillStyle=sphere;lab.beginPath();lab.arc(400,yy,depth,0,tau);lab.fill();
    lab.save();lab.clip();
    lab.strokeStyle='rgba(255,255,234,.34)';lab.lineWidth=1.15;
    for(let j=0;j<7;j++){
      const a=PI*j/7+labTime*.055;
      lab.beginPath();lab.ellipse(400,yy,Math.abs(cos(a))*depth,depth,0,0,tau);lab.stroke();
    }
    lab.restore();
    grid(1,19);
    shimmer(lab,400,center[1],51,color,.7);
  }

  function animate(now){
    raf=0;
    if (document.hidden||root.classList.contains('locked')) return;
    const elapsed=now-last;
    if (elapsed>=29 || !playing){
      const dt=min(.05,elapsed*.001); last=now;
      if(playing)t+=dt;
      if(skyVisible)renderSky();
      if(labVisible){
        if(playing){
          labTime+=dt;
          speed+=((target-strength)*145-speed*19)*dt;
          strength+=speed*dt;
        }
        drawPad();
      }
    }
    if(playing)schedule();
  }
  function schedule(){
    if(!raf && !document.hidden && (skyVisible||labVisible))raf=requestAnimationFrame(animate);
  }
  function state(on){
    playing=on;
    root.classList.toggle('paused',!on);
    button.title=on?'Pause motion':'Play motion';
    button.setAttribute('aria-label',button.title);
    button.querySelector('use').setAttribute('href',on?'#pause':'#play');
    if(!playing)strength=target;
    schedule();
  }
  pressure.addEventListener('input',()=>{
    target=Number(pressure.value)/100;
    if(!playing){ strength=target;speed=0; }
    schedule();
  });
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!playing)return;
    mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
  },{passive:true});
  hero.addEventListener('click',e=>{
    if(!playing||e.target.closest('a,button')||e.clientX<w*.47)return;
    impulse=[e.clientX,e.clientY-hero.getBoundingClientRect().top,t];
  });
  button.addEventListener('click',()=>state(!playing));
  reduced.addEventListener('change',()=>state(!reduced.matches));
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.target===hero)skyVisible=entry.isIntersecting;
        else labVisible=entry.isIntersecting;
      });schedule();
    });
    io.observe(hero);io.observe(surface);
  }else{labVisible=true;}
  if('ResizeObserver' in window){
    const ro=new ResizeObserver(size);ro.observe(hero);ro.observe(surface);
  }else window.addEventListener('resize',size);
  window.addEventListener('themechange',()=>{night=root.dataset.theme==='dark';renderSky();drawPad();});
  window.addEventListener('dialogchange',schedule);
  document.addEventListener('visibilitychange',schedule);
  size(); state(playing);
})();
