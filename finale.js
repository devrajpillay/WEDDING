// Local joint coordinates keep hands joined and feet planted as the camera moves.
(() => {
  const $ = s => document.querySelector(s);
  const stage = $('.vista'), dais = $('.dais'), button = $('#toss');
  const canvas = $('#akshata'), ctx = canvas.getContext('2d');
  const {sin, min, max, random} = Math;
  function layer(parent, origin, src, path) {
    const node=document.createElement('div');
    node.className=src?'joint':'pivot';
    node.setAttribute('aria-hidden','true');
    node.style.transformOrigin=origin;
    if (src) node.style.backgroundImage='url("'+src+'")';
    if (path) node.style.clipPath='polygon('+path+')';
    parent.append(node);
    return node;
  }
  const turn=(node,angle)=>node.style.transform='rotate('+angle+'deg)';
  function guest(selector, side, delay, shoulder, elbow, hand, body, upper, lower) {
    const wrapper=$(selector), img=wrapper.querySelector('img');
    img.style.clipPath='polygon('+body+')';
    const arm=layer(wrapper,shoulder);
    layer(arm,shoulder,img.src,upper);
    const fore=layer(arm,elbow,img.src,lower);
    const palm=document.createElement('span');
    palm.style.cssText='position:absolute;left:'+hand[0]+'%;top:'+hand[1]+'%';
    fore.append(palm);
    return {arm,fore,palm,side,delay};
  }
  let people=[], heads=[];
  function setup(){
    people.push(guest('.aunt',1,0,'50% 53%','69% 42%',[91,7],
      '0 0,45% 0,46% 39%,55% 62%,60% 100%,0 100%',
      '43% 40%,62% 31%,78% 48%,54% 63%,50% 63%',
      '57% 0,100% 0,100% 55%,74% 50%,60% 34%'));
    people.push(guest('.uncle',-1,.34,'48% 54%','29% 41%',[10,8],
      '55% 0,100% 0,100% 100%,40% 100%,41% 64%,48% 41%',
      '54% 42%,36% 31%,20% 49%,43% 66%,47% 66%',
      '0 0,44% 0,39% 34%,23% 53%,0 53%'));
    const couple=$('.wedded'), img=couple.querySelector('img');
    img.style.clipPath='polygon(0 14%,22% 14%,37% 16%,50% 16%,50% 22%,68% 22%,82% 21%,100% 21%,100% 100%,0 100%)';
    heads.push(layer(couple,'29% 15%',img.src,
      '0 0,50% 0,50% 17%,37% 17%,22% 15%,0 15%'));
    heads.push(layer(couple,'74% 22%',img.src,
      '50% 0,100% 0,100% 22%,82% 22%,68% 23%,50% 23%'));
  }

  const colors=['#fff2c6','#f6ad24','#fcce43','#fff5db','#ef767c','#ba2344'];
  let grains=[];
  function shower({palm,side}) {
    const rect=canvas.getBoundingClientRect(), hand=palm.getBoundingClientRect();
    const x=(hand.x-rect.x)/rect.width,y=(hand.y-rect.y)/rect.height;
    for(let n=0;n<62;n++){
      grains.push({x,y,age:0,flight:1.15+random()*.9,
        endX:.5+(random()-.5)*.43+side*.035,endY:.55+random()*.12,
        lift:.26+random()*.22, color:n%6, spin:random()*11-5});
    }
  }
  function particles(dt){
    if(!ctx||!grains.length)return;
    const {width:w,height:h}=canvas;
    ctx.clearRect(0,0,w,h);
    grains=grains.filter(g=>{
      g.age+=dt;
      const u=g.age/g.flight;
      if(u>=1)return false;
      const petal=g.color>3;
      const x=g.x+(g.endX-g.x)*u+(petal ? .012:0)*sin(g.age*g.spin*3);
      const y=g.y+(g.endY-g.y)*u-4*g.lift*u*(1-u);
      const size=w*(petal ? .009:.005)*(1-.52*u);
      ctx.fillStyle=colors[g.color];ctx.globalAlpha=min(1,(1-u)*9);
      ctx.beginPath();
      ctx.ellipse(x*w,y*h,size,size*(petal ? .68:.31),g.spin*g.age,0,Math.PI*2);
      ctx.fill();
      return true;
    });
  }

  const still=()=>document.documentElement.classList.contains('still');
  function smooth(x){
    x=min(1,max(0,x)); return x*x*(3-2*x);
  }
  let active=false, ready=false, frame=0, last=0, t=0, phase=-.55, bow=0;
  function animate(now){
    frame=requestAnimationFrame(animate);
    if(now-last<31)return;
    const dt=min(.05,(now-last)/1000);last=now;t+=dt;phase+=dt;
    if(phase>9)phase=0;
    bow+=(smooth((phase-.95)/1.1)-smooth((phase-2.65)/1.28)-bow)*(1-Math.exp(-9*dt));
    dais.style.transform='scale('+(1.04+.095*smooth(t/3)+.115*bow)+')';
    heads.forEach((head,i)=>turn(head,(i?-1:1)*(1.7*sin(t*1.35+i)+8*bow)));
    for(const p of people){
      const u=phase-p.delay;
      const toss=smooth((u-.27)/.38)-smooth((u-1.04)/1.3);
      const windup=smooth(u/.3)-smooth((u-.3)/.35);
      turn(p.arm,p.side*(14-22*toss+3.5*windup+1.1*sin(t*1.72+p.side)));
      turn(p.fore,p.side*(-12-8*windup+17*toss));
      if(u>=.55 && u-dt<.55 && ctx)shower(p);
    }
    particles(dt);
  }
  function sync(){
    if(!active||!ready||still()||document.hidden){
      cancelAnimationFrame(frame); frame=0;
      if(still()){
        grains=[];ctx?.clearRect(0,0,canvas.width,canvas.height);
        dais.style.transform='';
        for(const n of [...heads,...people.flatMap(p=>[p.arm,p.fore])])turn(n,0);
      }
      return;
    }
    if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}
  }
  button.onclick=()=>{
    $('#goodwill').textContent='तुमच्या आशीर्वादासाठी मनःपूर्वक धन्यवाद!';
    if(phase<0 || phase>1.4)phase=0;
  };
  new ResizeObserver(([{contentRect:r}])=>{
    canvas.width=min(940,Math.round(r.width*devicePixelRatio));
    canvas.height=Math.round(canvas.width*1.25);
  }).observe(stage);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting&&entry.intersectionRatio>=.22;
    sync();
  },{threshold:[0,.22]}).observe(stage);
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    Promise.all([...stage.querySelectorAll('img')].map(img=>img.decode())).then(()=>{
      setup();ready=true;button.hidden=false;sync();
    }).catch(()=>{}); // Static image layers remain usable on older browsers.
  },{rootMargin:'400px'}).observe(stage);
})();
