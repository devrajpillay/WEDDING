(() => {
  const fold = document.querySelector('#fold');
  const stage = fold.querySelector('.opening-stage');
  const court = stage.querySelector('.court');
  const canvas = court.querySelector('canvas');
  const narrow = matchMedia('(max-aspect-ratio:4/5)');
  const phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const lightDevice = phone && (navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4);
  const budget = lightDevice ? 440000 : phone ? 820000 : 1550000;
  const grid = lightDevice ? 32 : phone ? 48 : 64;
  const still = () => document.documentElement.classList.contains('still');
  const {sin,exp,min,max,abs} = Math;

  // Project a photograph onto a receding hall. Inverse depth increases
  // from the far doorway towards the floor, ceiling and outer columns.
  function renderer() {
    const gl = canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
    if (!gl) return;
    const program = gl.createProgram();
    function shader(type, code) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, '#version 300 es\n'+code);
      gl.compileShader(sh);
      gl.attachShader(program,sh);
      gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER,`
      uniform vec3 camera;
      uniform vec2 cover;
      uniform float horizon;
      out vec2 tex;
      void main(){
        // Scale the mesh to the screen budget without uploading vertices.
        const int grid = ${grid};
        int i=gl_VertexID/6, j=gl_VertexID%6;
        vec2 corner=vec2((j==1||j==4||j==5)?1.:0.,(j==2||j==3||j==5)?1.:0.);
        tex=(vec2(i%grid,i/grid)+corner)/float(grid);
        vec2 offset=tex-vec2(.5,horizon);
        float depth=max(abs(offset.x)*1.8,abs(offset.y)/(offset.y>0.?1.-horizon:horizon));
        depth=clamp(depth,.17,1.);
        float travel=camera.z;
        // Retain the crown of the arch in the establishing shot.
        if(horizon>.7) travel-=min(.065,travel*.72)*(1.-smoothstep(0.,.36,tex.y));
        float w=1.-travel*depth;
        vec2 projected=(offset-camera.xy*depth*(travel/camera.z)+vec2(0.,horizon-.5)*w)*cover;
        gl_Position=vec4(projected*vec2(2.,-2.),0.,w);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      in vec2 tex;
      uniform sampler2D hall;
      uniform vec3 light;
      out vec4 pixel;
      void main(){
        vec3 c=texture(hall,tex).rgb;
        // Let light vary on the lamps and their polished floor reflections.
        float amber=smoothstep(.53,.99,c.r)*smoothstep(.28,.75,c.g);
        c*=1.+amber*mix(light.x,light.y,tex.x)+light.z;
        pixel=vec4(c,1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const loc = key => gl.getUniformLocation(program,key);
    const cover=loc('cover'),cam=loc('camera'),light=loc('light'),horizon=loc('horizon');
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    let source,aspect,previousWidth,previousHeight;
    return (x,y,z,t,flash) => {
      const file=narrow.matches?'durbar-phone':'durbar';
      if (source!==file) {
        source=file; aspect=null; previousWidth=null;
        const picture=new Image();
        picture.onload=()=>{
          if(source!==file || gl.isContextLost()) return;
          try {
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,picture);
            aspect=picture.width/picture.height;
          } catch {} // Local file URLs can disallow textures. Keep the CSS image.
        };
        picture.src='assets/'+file+'.webp';
      }
      if(!aspect||gl.isContextLost())return false;
      if(width!==previousWidth||height!==previousHeight){
        const crop = aspect*height/width;
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform2f(cover,max(1,crop),narrow.matches?max(1, .72/crop):max(1,1/crop));
        gl.uniform1f(horizon,narrow.matches ? .72 : .64);
        previousWidth=width; previousHeight=height;
      }
      gl.uniform3f(cam,x*(narrow.matches ? .020 : .022),y*.009,z);
      gl.uniform3f(light,.08*sin(6*t)+.04*sin(13*t),.09*sin(5.7*t)+.04*sin(12*t),flash);
      gl.drawArrays(gl.TRIANGLES,0,grid*grid*6);
      return true;
    };
  }

  let draw, started=false, width=1,height=1,visible=false,frame=0,last=0,t=0;
  let x=0,y=0,targetX=0,targetY=0,push=0,flash=0,opened=false;
  let pageY=0;
  window.addEventListener('scroll',()=>{ if(frame) pageY=window.scrollY },{passive:true});
  const flowers=[...fold.querySelectorAll('.garland')];
  const lamps=[...fold.querySelectorAll('.samai')].map((el,i)=>{
    const side=i?-1:1;
    const lamp={el,flame:el.firstElementChild,side,angle:0,speed:0,flare:0};
    const nudge = power => {
      if(still())return;
      lamp.speed=max(-1,min(1,lamp.speed+power*side)); lamp.flare=1;
    };
    el.onclick=()=>{ if(still()) el.classList.toggle('bright'); else nudge(.72); };
    el.onpointerenter=e=>{ if(e.pointerType==='mouse') nudge(.32); };
    return lamp;
  });
  fold.querySelector('.jaswand').onclick = e=>{
    const box=e.currentTarget.getBoundingClientRect();
    if(still()){ e.currentTarget.classList.toggle('bright'); return; }
    document.dispatchEvent(new CustomEvent('petal-shower',{detail:{x:box.left+box.width/2,y:box.top+box.height/2,sides:true,spread:box.width}}));
    if(window.Motion) Motion.animate(e.currentTarget.firstElementChild,
      {scale:[1,1.17,1],rotate:[0,9,-4,0]}, {duration:.86});
  };
  function aim(e) {
    targetX=max(-1,min(1,e.clientX/width*2-1));
    targetY=max(-1,min(1,e.clientY/height*2-1));
  }
  stage.addEventListener('pointermove',aim,{passive:true});
  stage.addEventListener('pointerdown',aim,{passive:true});
  stage.addEventListener('pointerleave',()=>{targetX=targetY=0});

  function render(now){
    frame=requestAnimationFrame(render);
    if(now-last<(lightDevice?48:31))return;
    const dt=min(.05,(now-last)/1000);
    last=now;t+=dt;
    const unrolled=fold.classList.contains('unfurled');
    if(unrolled&&!opened){flash=.32; for (const l of lamps) l.speed+=l.side*.35;}
    opened=unrolled;
    const pull=Number(fold.style.getPropertyValue('--progress'))||0;
    const ease=1-exp(-4*dt);
    x+=(targetX*.83+.17*sin(t*.51)-x)*ease;
    y+=(targetY*.82+.18*sin(t*.39)-y)*ease;
    push+=((opened?1:pull*.42)-push)*ease;
    flash*=exp(-2.6*dt);
    const z=.071+.021*sin(t*.59)+.135*push+min(.12,pageY/height*.12);
    const gpu=!!draw?.(x,y,z,t,flash);
    if(canvas.hidden===gpu){
      canvas.hidden=!gpu;
      if(gpu) court.style.transform='';
    }
    if(!gpu) court.style.transform='translate3d('+(-x*1.4)+'%,'+(-y)+'%,0) scale('+(1+z)+')';

    // A damped pendulum driven by air movement, pointer impulses and the
    // release of the scroll. Integrate in small steps after missed frames.
    for (const l of lamps){
      const wind=sin(1.55*t+l.side)*.45+.22*sin(t*.8);
      for(let k=0;k<4;k++){
        l.speed+=(wind-18*sin(l.angle)-1.46*l.speed)*dt/4;
        l.angle+=l.speed*dt/4;
      }
      l.flare*=exp(-2*dt);
      const waver=sin(11*t+l.side)+.45*sin(18*t);
      l.el.style.transform='translate3d('+(-x*width*.019-l.side*push*width*.045)+'px,'+(-y*9-push*height*.075)+'px,0) rotate('+l.angle+'rad) scaleX('+l.side+')';
      l.flame.style.transform='rotate('+((l.speed*.5-l.angle)*l.side+waver*.07)+'rad) scaleY('+(1+.13*waver+l.flare*.45)+')';
    }
    flowers.forEach((flower,i)=>{
      flower.style.transform='translate3d('+(-x*width*.027+(i?1:-1)*width*push*.055)+'px,'+(-y*12+push*height*.04)+'px,0) rotate('+(sin(t*.95+i)*1.25+x*.85)+'deg) scale('+(1.065+push*.12)+')';
    });
  }
  canvas.hidden=true;
  canvas.onwebglcontextlost=e=>{e.preventDefault();draw=null};
  canvas.onwebglcontextrestored=()=>{draw=renderer()};
  function sync(){
    if(still()||!visible||document.hidden){
      cancelAnimationFrame(frame);frame=0;
      if(still()){
        canvas.hidden=true;
        for(const el of [court,...flowers,...lamps.flatMap(l=>[l.el,l.flame])])el.style.transform='';
      }
      return;
    }
    if(!started){started=true;try{draw=renderer()}catch{}}
    if(!frame){pageY=window.scrollY;last=performance.now();frame=requestAnimationFrame(render)}
  }
  new ResizeObserver(([{contentRect:r}])=>{
    if(!r.width||!r.height)return;
    width=r.width;height=r.height;
    const scale=min(devicePixelRatio,2,Math.sqrt(budget/(width*height)));
    const w=Math.floor(width*scale), h=Math.floor(height*scale);
    if(canvas.width!==w) canvas.width=w;
    if(canvas.height!==h) canvas.height=h;
  }).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(stage);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
})();
