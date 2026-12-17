// Orthographic depth pass, with perspective-independent, paper-locked screening.
function rasterize(f,x,y,z,l,w,h,depth,light){
 depth.fill(-1000);
 for(let k=0;k<f.length;k+=3){
   let a=f[k],b=f[k+1],c=f[k+2],t;
   if(y[a]>y[b]){t=a;a=b;b=t}
   if(y[b]>y[c]){t=b;b=c;c=t}
   if(y[a]>y[b]){t=a;a=b;b=t}
   const top=Math.max(0,Math.ceil(y[a])),bottom=Math.min(h,Math.ceil(y[c]));
   if(top>=bottom)continue;
   const dy=y[c]-y[a],dx=(x[c]-x[a])/dy,dz=(z[c]-z[a])/dy,dl=(l[c]-l[a])/dy;
   const m=y[b]-y[a],span=x[b]-x[a]-dx*m;
   if(Math.abs(span)<.00001)continue;
   const zx=(z[b]-z[a]-dz*m)/span,lx=(l[b]-l[a]-dl*m)/span;
   for(let j=0;j<2;j++){
     const p=j?b:a,q=j?c:b,i0=j?Math.max(top,Math.ceil(y[b])):top,i1=j?bottom:Math.min(bottom,Math.ceil(y[b]));
     if(i1<=i0)continue;
     const slope=(x[q]-x[p])/(y[q]-y[p]);
     for(let i=i0;i<i1;i++){
       const v=i-y[a],u=x[a]+v*dx,r=x[p]+(i-y[p])*slope;
       const start=Math.max(0,Math.ceil(Math.min(u,r))),end=Math.min(w,Math.ceil(Math.max(u,r)));
       let Z=z[a]+v*dz+(start-u)*zx,L=l[a]+v*dl+(start-u)*lx;
       for(let g=i*w+start,stop=i*w+end;g<stop;g++,Z+=zx,L+=lx){
         if(Z>depth[g]){depth[g]=Z;light[g]=L}
       }
     }
   }
 }
}
async function createOrbit(){
 const {P,N,C,F,M}=sculpt(),count=C.length;
 const pos=Float32Array.from(P),norm=Float32Array.from(N),tone=Float32Array.from(C),f=Uint32Array.from(F);
 const [x,y,z,l]=Array.from({length:4},()=>new Float32Array(count));
 const ao=typeof baked==='string'?Uint8Array.from(atob(baked),c=>c.charCodeAt(0)):new Uint8Array(count).fill(255);
 // Flatten the skin and lashes into two inks; reserve directional modelling for the hair.
 const strength=Float32Array.from(M,m=>m===2?.87:m===1?.09:.47);
 for(let i=0;i<count;i++){
   const a=ao[i]/255;
   tone[i]*=M[i]===2?Math.max(.22,1.17*a-.17):M[i]===1?.98:.13+.87*a;
 }
 if(typeof WebGL2RenderingContext!=='undefined'){
   try{return gpuTurn(pos,norm,tone,f,strength)}catch(err){console.warn('Software rendering',err)}
 }
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 let w,h,depth,light,screen,img,ink;
 function resize(width){
   w=canvas.width=width;h=canvas.height=Math.round(.9*w);
   depth=new Float32Array(w*h);light=new Float32Array(w*h);screen=new Float32Array(w*h);
   img=ctx.createImageData(w,h);ink=new Uint32Array(img.data.buffer);
   const freq=2*Math.PI/Math.max(4.35,w/134);
   let seed=319;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const noise=(seed=Math.imul(16807,seed)>>>0)/4294967296;
     screen[j*w+i]=.5+.22*(Math.cos((i+j)*freq)+Math.cos((i-j)*freq))+.22*(noise-.5);
   }
   for(let i=0;i<count;i++)y[i]=pos[3*i+1]*w/820;
 }
 function paint(phase){
   const c=Math.cos(phase*Math.PI/4),s=Math.sin(phase*Math.PI/4);
   for(let i=0,j=0;i<count;i++,j+=3){
     x[i]=(410+pos[j]*c+pos[j+2]*s)*w/820;
     z[i]=pos[j+2]*c-pos[j]*s;
     const nx=norm[j]*c+norm[j+2]*s,ny=norm[j+1],nz=norm[j+2]*c-norm[j]*s;
     const diffuse=nx*-.37-ny*.69+nz*.62;
     l[i]=tone[i]*(1+strength[i]*(-.31+.36*diffuse+.09*Math.max(0,nz)));
   }
   rasterize(f,x,y,z,l,w,h,depth,light);
   ink.fill(0);
   for(let i=w;i<w*(h-1);i++){
     const d=depth[i]; if(d===-1000)continue;
     const edge=Math.max(depth[i+1],depth[i-1],depth[i+w],depth[i-w])-d;
     let value=light[i];
     if(edge>4)value*=Math.max(.12,1-(edge-4)*.12);
     value=Math.min(.846,Math.max(.047,.5+(value-.53)*1.37));
     const alpha=Math.min(1,Math.max(0,(value-screen[i])*4.4+.5));
     ink[i]=((255*(alpha*.84+.16*value))<<24)|0xc9e7ff;
   }
   ctx.putImageData(img,0,0);
   return canvas;
 }
 return {resize,paint,get ink(){return ink}};
}
function gpuTurn(pos,norm,tone,faces,strength){
 const canvas=document.createElement('canvas');
 const g=canvas.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});
 if(!g)throw Error('WebGL2 unavailable');
 function program(vertex,fragment){
   const p=g.createProgram();
   for(const [type,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
     const s=g.createShader(type);g.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);g.compileShader(s);
     if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
     g.attachShader(p,s);g.deleteShader(s);
   }
   g.linkProgram(p);
   if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
   return p;
 }
 const surface=program(`
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 normal;
 layout(location=2) in float ink;
 layout(location=3) in float strength;
 uniform vec2 rot;
 out float light;
 out float depth;
 void main(){
   mat2 yaw=mat2(rot.x,-rot.y,rot.y,rot.x);
   vec2 p=yaw*point.xz;
   vec2 n=yaw*normal.xz;
   gl_Position=vec4(p.x/410.,1.-point.y/369.,-p.y/450.,1.);
   light=ink*(1.+strength*(-.31+.36*dot(vec3(n.x,normal.y,n.y),vec3(-.37,-.69,.62))+.09*max(0.,n.y)));
   depth=p.y+450.;
 }`,`
 in float light;
 in float depth;
 out vec4 result;
 void main(){
   result=vec4(light,floor(depth/4.)/255.,fract(depth/4.),1.);
 }`);
 const post=program(`
 void main(){
   gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
 }`,`
 uniform sampler2D image;
 uniform vec2 size;
 out vec4 result;
 float depth(vec4 p){return 1020.*p.g+4.*p.b;}
 float getZ(ivec2 p){return depth(texelFetch(image,p,0));}
 void main(){
   ivec2 p=ivec2(gl_FragCoord.xy);
   vec4 v=texelFetch(image,p,0);
   if(v.a<.5){result=vec4(0.);return;}
   float edge=max(max(getZ(p+ivec2(1,0)),getZ(p-ivec2(1,0))),
                  max(getZ(p+ivec2(0,1)),getZ(p-ivec2(0,1))))-depth(v);
   float val=v.r*clamp(1.-(edge-4.)*.12,.12,1.);
   float freq=6.2831853/max(4.35,size.x/134.);
   vec2 uv=vec2(p.x,int(size.y)-1-p.y);
   float noise=fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));
   float screenValue=.5+.22*(cos((uv.x+uv.y)*freq)+cos((uv.x-uv.y)*freq))+.22*(noise-.5);
   val=clamp(.5+(val-.53)*1.37,.047,.846);
   float alpha=.84*clamp((val-screenValue)*4.4+.5,0.,1.)+.16*val;
   result=alpha*vec4(1.,.906,.788,1.);
 }`);
 const vao=g.createVertexArray();g.bindVertexArray(vao);
 for(const [slot,data,n] of [[0,pos,3],[1,norm,3],[2,tone,1],[3,strength,1]]){
   g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
   g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);
   g.vertexAttribPointer(slot,n,g.FLOAT,false,0,0);g.enableVertexAttribArray(slot);
 }
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());
 g.bufferData(g.ELEMENT_ARRAY_BUFFER,faces,g.STATIC_DRAW);
 const fb=g.createFramebuffer(),tex=g.createTexture(),rb=g.createRenderbuffer();
 const rot=g.getUniformLocation(surface,'rot'),size=g.getUniformLocation(post,'size');
 let w,h,ink,rgba,valid=false;
 function resize(width){
   w=canvas.width=width;h=canvas.height=Math.round(w*.9);
   g.bindTexture(g.TEXTURE_2D,tex);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
   g.bindFramebuffer(g.FRAMEBUFFER,fb);
   g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);
   g.bindRenderbuffer(g.RENDERBUFFER,rb);
   g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h);
   g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rb);
   g.viewport(0,0,w,h);
   ink=new Uint32Array(w*h);rgba=new Uint8Array(w*h*4);
 }
 function paint(phase){
   g.bindFramebuffer(g.FRAMEBUFFER,fb);g.enable(g.DEPTH_TEST);
   g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(surface);
   g.uniform2f(rot,Math.cos(phase*Math.PI/4),Math.sin(phase*Math.PI/4));
   g.bindVertexArray(vao);g.drawElements(g.TRIANGLES,faces.length,g.UNSIGNED_INT,0);
   g.bindFramebuffer(g.FRAMEBUFFER,null);g.disable(g.DEPTH_TEST);
   g.bindVertexArray(null);g.useProgram(post);g.uniform2f(size,w,h);
   g.drawArrays(g.TRIANGLES,0,3);valid=false;
   return canvas;
 }
 return {resize,paint,get ink(){
   if(!valid){
     g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,rgba);
     const a=new Uint32Array(rgba.buffer);
     for(let j=0;j<h;j++)ink.set(a.subarray(j*w,(j+1)*w),(h-j-1)*w);
     valid=true;
   }
   return ink;
 }};
}
