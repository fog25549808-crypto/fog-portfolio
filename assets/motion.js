(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const stage = $('stage'), print = $('print'), img = $('portrait');
  const canvas = print.querySelector('canvas'), ctx = canvas.getContext('2d');
  const surface = () => document.createElement('canvas').getContext('2d');
  const dust = surface(), cut = surface(), sample = surface();
  const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b,x));
  const cell = 8;
  let width, height, margin, lift, scale, cols, rows, mask, field, px, py, energy;
  let texture, pixels, points, step, ready = false;
  let prev, drag, lastFrame = 0, frame = 0, paused = false;
  let orbit, phase=7.5, sourceWidth, sourceHeight;
  // 24 frames to the front, then 96 to a full profile at 30 fps.
  const period=12800;

  function schedule() {
    if (!frame && ready && !paused && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const box = print.getBoundingClientRect();
    width = Math.round(box.width);
    height = Math.round(box.height);
    if (!width || !height || !img.naturalWidth) return;
    margin = width*.2;
    lift = height*.24;
    scale = Math.min(devicePixelRatio || 1, 2, 1750/width);
    canvas.width = Math.round(width*1.4*scale);
    canvas.height = Math.round(height*1.24*scale);
    ctx.setTransform(scale,0,0,scale,margin*scale,lift*scale);
    ctx.imageSmoothingQuality = 'high';
    // Keep the velocity lattice in portrait space, independent of display density.
    cols = Math.ceil(width/cell)+2;
    rows = Math.ceil(height/cell)+2;
    cut.canvas.width=cols; cut.canvas.height=rows;
    mask = cut.createImageData(cols,rows);
    field = [0,1,2].map(() => new Float32Array(cols*rows));
    [px,py,energy]=field;
    // Each particle is a sample of the poster, never generated on the red paper.
    sourceWidth=Math.min(1060,Math.round(width*scale));
    sourceHeight=Math.round(sourceWidth*.9);
    orbit?.resize(sourceWidth);
    step = Math.max(.72, width/810, 1.12/scale);
    const w = Math.ceil(width/step), h = Math.ceil(height/step);
    let rgba;
    if(!orbit){
      sample.canvas.width=w; sample.canvas.height=h;
      sample.imageSmoothingQuality='high';
      sample.drawImage(img,0,0,w,h);
      rgba=sample.getImageData(0,0,w,h).data;
    }
    const cells = Array.from({length:cols*rows},()=>[]);
    let seed=4372;
    const rand=()=> ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let j=0; j<h; j++) for(let i=0; i<w; i++){
      const x=(i+.5)*step, y=(j+.5)*step;
      if(x>=width || y>=height)continue;
      const c=Math.floor(x/cell), r=Math.floor(y/cell);
      const index=Math.floor(y/height*sourceHeight)*sourceWidth+Math.floor(x/width*sourceWidth);
      cells[r*cols+c].push(x,y, x/cell-c, y/cell-r, orbit?index:rgba[4*(j*w+i)+3], rand()-.5,rand()-.5,rand());
    }
    points=cells.map(arr=>new Float32Array(arr));
    dust.canvas.width=Math.ceil(width*1.4/step);
    dust.canvas.height=Math.ceil(height*1.24/step);
    texture=dust.createImageData(dust.canvas.width,dust.canvas.height);
    pixels=new Uint32Array(texture.data.buffer);
    ready=true;
    prev=null;
    draw(performance.now(),true);
  }

  // Deposit an impulse along the full swept segment, even for sparse pointer events.
  function stroke(x,y,u,v,force,pressed=false) {
    const radius = clamp(width*(pressed?.192:.15),54,200);
    const dx=x-u, dy=y-v, len2=dx*dx+dy*dy;
    const dir=1/Math.sqrt(len2+.001);
    const x0=Math.max(0, Math.floor((Math.min(x,u)-radius)/cell));
    const x1=Math.min(cols-1, Math.ceil((Math.max(x,u)+radius)/cell));
    const y0=Math.max(0, Math.floor((Math.min(y,v)-radius)/cell));
    const y1=Math.min(rows-1, Math.ceil((Math.max(y,v)+radius)/cell));
    for(let j=y0;j<=y1;j++) for(let i=x0;i<=x1;i++){
      const sx=i*cell-u, sy=j*cell-v;
      const t=clamp((sx*dx+sy*dy)/(len2||1));
      const rx=sx-t*dx, ry=sy-t*dy;
      const f=1-(rx*rx+ry*ry)/(radius*radius);
      if(f<=0) continue;
      const k=j*cols+i, weight=f*f, strong=weight*force;
      energy[k]=Math.min(1.15, Math.max(energy[k],strong)+strong*.105);
      const mix=weight*.34;
      px[k]=clamp(px[k]*(1-mix) + strong*(dx*dir*.51+rx/radius*.26),-1,1);
      py[k]=clamp(py[k]*(1-mix) + strong*(dy*dir*.51+ry/radius*.26),-1,1);
    }
    schedule();
  }

  function pointer(e) {
    if(paused || !ready || !e.isPrimary) return;
    const rect=print.getBoundingClientRect();
    const x=e.clientX-rect.left, y=e.clientY-rect.top, now=performance.now();
    const pressed=drag && drag.id===e.pointerId;
    if(prev && now-prev.time<175) {
      const d=Math.hypot(x-prev.x,y-prev.y);
      if(d>.3){
        const speed=d/Math.max(8,now-prev.time);
        stroke(x,y,prev.x,prev.y,clamp(.18+speed*.56+(pressed?.3:0),.18,1.05),pressed);
      }
    } else stroke(x,y,x,y,.3);
    prev={x,y,time:now};
  }
  stage.addEventListener('pointermove',pointer);
  stage.addEventListener('pointerdown',e=>{
    if(paused || !ready || e.target.closest('button,a') || !e.isPrimary || e.button!==0) return;
    const rect=print.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    stage.setPointerCapture(e.pointerId);
    drag={id:e.pointerId};
    stroke(x,y,x,y,.95,true);
    pointer(e);
  });
  function release(){drag=null;prev=null;schedule()}
  stage.addEventListener('pointerleave',()=>{ if(!drag)prev=null });
  stage.addEventListener('lostpointercapture',release);
  window.addEventListener('blur',release);
  // Bilinear interpolation keeps adjacent clumps moving together with no tile seams.
  function read(a,k,x,y){
    const top=a[k]+(a[k+1]-a[k])*x;
    return top+(a[k+cols]+(a[k+cols+1]-a[k+cols])*x-top)*y;
  }
  function scatter(time, target){
    pixels.fill(0);
    const ink=orbit?.ink;
    const stride=dust.canvas.width, size=width*.115;
    for(let k=0;k<points.length;k++){
      const group=points[k];
      if(!group.length || (energy[k]+energy[k+1]+energy[k+cols]+energy[k+cols+1])<.018) continue;
      const wave=Math.sin(k%cols*.24+Math.floor(k/cols)*.36+time*.005);
      for(let i=0;i<group.length;i+=8){
        const alpha=ink?ink[group[i+4]]>>>24:group[i+4];
        if(alpha<20)continue;
        const fx=group[i+2], fy=group[i+3], e=read(energy,k,fx,fy);
        if(e<.012) continue;
        const vx=read(px,k,fx,fy),vy=read(py,k,fx,fy);
        const r=group[i+7], mass=.18+.83*r;
        const spread=e*(.28+r*.95);
        const x=group[i]+size*(vx*mass+spread*(group[i+5]*1.44-wave*.09));
        const y=group[i+1]+size*(vy*mass+spread*(group[i+6]*1.07+wave*.14));
        const ix=Math.floor((x+margin)/step), iy=Math.floor((y+lift)/step);
        if(ix<0||iy<0||ix>=stride||iy>=dust.canvas.height) continue;
        const pos=ix+iy*stride;
        const opacity=alpha*Math.min(1,e*3.1)*(.50+r*.42);
        const merged=Math.min(255,(pixels[pos]>>>24)+opacity);
        pixels[pos]=(merged<<24)|0xc9e7ff;
      }
    }
    dust.putImageData(texture,0,0);
    target.drawImage(dust.canvas,-margin,-lift,dust.canvas.width*step,dust.canvas.height*step);
  }
  function draw(time,immediate=false){
    if(!immediate)frame=0;
    const elapsed=Math.max(0,time-lastFrame);
    const dt=clamp(time-lastFrame,0,50);
    lastFrame=time;
    if(orbit && !paused && !immediate)phase=(phase+elapsed*8/period)%8;
    const keep=Math.exp(-dt/360), glide=Math.exp(-dt/270);
    let active=false;
    for(let k=0;k<energy.length;k++){
      energy[k]*=keep; px[k]*=glide; py[k]*=glide;
      if(energy[k]<.012) energy[k]=px[k]=py[k]=0;
      else active=true;
      mask.data[k*4+3]=255*Math.min(.985,energy[k]*2.05);
    }
    ctx.clearRect(-margin-1,-lift-1,width*1.4+2,height*1.24+2);
    ctx.drawImage(orbit?orbit.paint(phase):img,0,0,width,height);
    if(active){
      cut.putImageData(mask,0,0);
      ctx.globalCompositeOperation='destination-out';
      ctx.drawImage(cut.canvas,-cell/2,-cell/2,cols*cell,rows*cell);
      ctx.globalCompositeOperation='source-over';
      scatter(time,ctx);
    }
    print.classList.add('ready');
    if(orbit || active) schedule();
  }
  function pause(value){
    paused=value;
    const button=$('pause');
    button.title=value?'继续动效':'暂停动效';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(value));
    button.querySelector('path').setAttribute('d',value?'M7 4L19 12 7 20Z':'M8 5v14M16 5v14');
    if(value){
      cancelAnimationFrame(frame);frame=0;
      release();
      if(ready){field.forEach(a=>a.fill(0));draw(performance.now(),true)}
    }else {lastFrame=performance.now();schedule()}
  }
  function replay(){phase=7.5;pause(false);schedule()}
  window.__fogArcade = Object.freeze({ pause, isPaused: () => paused });
  $('pause').onclick=()=>pause(!paused);
  $('replay').onclick=replay;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastFrame=performance.now();schedule()}});
  document.querySelectorAll('[data-panel]').forEach(button=>{
    button.onclick=()=>{button.closest('dialog')?.close();$(button.dataset.panel).showModal()};
  });
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()};
  });
  $('experience').onclick=()=>{$('work').close();replay()};
  async function start(){
    try {orbit=await createOrbit()} catch(error){console.warn('Using still portrait',error)}
    resize();
    new ResizeObserver(()=>{if(Math.abs(print.getBoundingClientRect().width-width)>.6)resize()}).observe(print);
    pause(false);
  }
  if(img.complete && img.naturalWidth)start();
  else img.addEventListener('load',start,{once:true});
})();
