// WebGL 2 terrain. Geographic vertices stay on the device; the camera is a uniform.
// Optional, with the Canvas renderer kept for unsupported browsers/context loss.
(()=>{
'use strict';
const header='#version 300 es\nprecision highp float;\n';
const camera=`
uniform vec3 east,north,front;
uniform vec2 center,scale;
uniform float radius;
vec3 project(vec3 p){
  return vec3(center+radius*vec2(dot(east,p),dot(north,p)),1.-dot(front,p));
}
`;
const fillVS=camera+`
layout(location=0) in vec3 p;
void main(){vec3 u=project(p);gl_Position=vec4(u.xy*scale-1.,u.z,1.);}
`;
const coverVS=`
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
}`;
const plainFS=`
uniform vec4 color;
out vec4 pixel;
void main(){pixel=color;}
`;
const lightFS=`
uniform vec2 center;
uniform float radius,cssPixel;
out vec4 pixel;
void main(){
  vec2 p=(gl_FragCoord.xy*cssPixel-center)/radius;
  float d=length(p);
  if(d>1.){pixel=vec4(.0353,.02745,.01961,1.);return;}
  float t=length(p+vec2(.05,-.055)*(1.-d));
  float a=.05*smoothstep(.3,.71,t)+.23*smoothstep(.65,.94,t)+.36*smoothstep(.91,1.,t);
  pixel=vec4(.027,.016,.01,a);
}`;
// Expand each line segment in screen space. Native GL lines are often limited to one pixel.
const lineVS=camera+`
layout(location=0) in vec3 start;
layout(location=1) in vec3 finish;
layout(location=2) in float corner;
uniform vec2 stroke;
out vec2 uv;
flat out float span;
void main(){
  vec3 a=project(start), b=project(finish);
  vec2 v=b.xy-a.xy;
  span=length(v);
  vec2 dir=v/max(span,.00001);
  float side=(corner==0.||corner==2.)?-1.:1.;
  float pad=stroke.x+stroke.y;
  bool endPoint=corner>=2.;
  uv=vec2(endPoint?span+pad:-pad,side*pad);
  vec2 p=a.xy+dir*uv.x+vec2(-dir.y,dir.x)*uv.y;
  gl_Position=vec4(p*scale-1.,endPoint?b.z:a.z,1.);
}`;
const lineFS=`
uniform vec4 color;
uniform vec2 stroke;
uniform vec2 dash;
in vec2 uv;
flat in float span;
out vec4 pixel;
void main(){
  if(dash.y>0.&&mod(max(0.,uv.x),dash.y)>dash.x)discard;
  float d=length(vec2(uv.x-clamp(uv.x,0.,span),uv.y));
  float coverage=clamp((stroke.x-d)/stroke.y+.5,0.,min(1.,2.*stroke.x/stroke.y));
  pixel=vec4(color.rgb,color.a*coverage);
}`;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const rgb=new Map();
function rgba(key){
 if(!rgb.has(key))rgb.set(key,[1,3,5,7].map(j=>parseInt(key.slice(j,j+2)||'ff',16)/255));
 return rgb.get(key)
}
function create(){
 const surface=document.createElement('canvas');
 const gl=surface.getContext('webgl2',{alpha:false,depth:false,stencil:true,antialias:true});
 if(!gl||!gl.getContextAttributes()?.stencil)return null;
 const program=(vs,fs)=>{
   const p=gl.createProgram();
   for(const [stage,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
     const shader=gl.createShader(stage);
     gl.shaderSource(shader,header+src);gl.compileShader(shader);
     gl.attachShader(p,shader);gl.deleteShader(shader)
   }
   gl.linkProgram(p);
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   const loc={p};
   for(const k of ['east','north','front','scale','radius','center','stroke','dash','color','cssPixel'])loc[k]=gl.getUniformLocation(p,k);
   return loc
 };
 const mask=program(fillVS,plainFS),cover=program(coverVS,plainFS),light=program(coverVS,lightFS),road=program(lineVS,lineFS);
 // One per-vertex attribute for the strip, two per-instance endpoints.
 const corners=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,corners);
 gl.bufferData(gl.ARRAY_BUFFER,16,gl.STATIC_DRAW);
 gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array([0,1,2,3]),0,4);
 gl.vertexAttribPointer(2,1,gl.FLOAT,false,4,0);
 const buffers=new WeakMap(),jobs=[],ready=new WeakSet(),queued=new WeakSet();
 let failed=false,busy=false,listener,eye,pixelSize,fov,right,up,xMin,xMax,yMin,yMax;
 function fail(){failed=true;surface.hidden=true;jobs.length=0;listener?.()}
 surface.addEventListener('webglcontextlost',fail);
 // Pack a bounded amount per task. A balanced triangulation preserves the winding
 // of concave polygons and keeps stencil overdraw local to the coastline.
 function* pack(layers,fills){
   for(let k=0;k<layers.length;k++){
     const groups=layers[k],fill=k<fills;
     if(!groups.length)continue;
     let count=0;
     for(const group of groups)for(const line of group.items)
       count+=fill?Math.max(0,line.length/3-3)*9:(line.length/3-1)*6;
     if(!count)continue;
     const buffer=gl.createBuffer(),ranges=[];
     gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,count*4,gl.STATIC_DRAW);
     let offset=0,n=0;
     const block=new Float32Array(Math.min(count,65536));
     function flush(){
       if(!n)return;
       gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
       gl.bufferSubData(gl.ARRAY_BUFFER,offset*4,block,0,n);
       offset+=n;n=0
     }
     // A large geographic cell still spans thousands of pixels on a deep
     // zoom. Bound contiguous runs of complete triangles or line instances.
     const stride=fill?9*48:6*64;
     let parts,begin,x0,y0,z0,x1,y1,z1;
     function reset(){
       begin=offset+n;x0=y0=z0=2;x1=y1=z1=-2
     }
     function bound(){
       const end=offset+n;
       if(end>begin){
         parts.push({start:begin,end,center:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],
           pad:Math.hypot(x1-x0,y1-y0,z1-z0)/2+.000001});
       }
       reset()
     }
     function vertex(buf,i){
       if(n+3>block.length)flush();
       const x=buf[i],y=buf[i+1],z=buf[i+2];
       block[n++]=x;block[n++]=y;block[n++]=z;
       x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);
       y1=Math.max(y,y1);z0=Math.min(z,z0);z1=Math.max(z,z1);
       if(offset+n-begin===stride)bound()
     }
     function ring(buf,a,b){
       if(b-a<6)return;
       const mid=a+3*Math.floor((b-a)/6);
       vertex(buf,a);vertex(buf,mid);vertex(buf,b);
       ring(buf,a,mid);ring(buf,mid,b)
     }
     let last=0;
     for(const group of groups){
       const start=offset+n;parts=[];reset();
       for(const buf of group.items){
         if(fill)ring(buf,0,buf.length-6);
         else for(let j=3;j<buf.length;j+=3){vertex(buf,j-3);vertex(buf,j)}
       }
       const end=offset+n;
       bound();
       if(end!==start)ranges.push({start,end,parts,center:group.center,pad:group.pad,angle:2*Math.asin(Math.min(1,group.pad/2))});
       if(end-last>16384){last=end;yield}
     }
     flush();
     if(offset!==count)throw Error('Terrain buffer');
     buffers.set(groups,{buffer,ranges});yield
   }
   // A synchronous GL status check per street tile stalls camera input.
   if(fills&&gl.getError()!==gl.NO_ERROR)throw Error('Terrain upload');
   ready.add(layers);listener?.()
 }
 function pump(){
   if(failed)return;
   const until=performance.now()+1.7;
   try{
     while(jobs.length&&performance.now()<until){
       if(jobs[0].next().done)jobs.shift()
     }
     if(jobs.length)setTimeout(pump,0);else busy=false
   }catch(e){fail()}
 }
 function prepare(layers,fills=2){
   if(!layers||failed)return false;
   if(ready.has(layers))return true;
   if(!queued.has(layers)){
     queued.add(layers);jobs.push(pack(layers,fills));
     if(!busy){busy=true;setTimeout(pump,0)}
   }
   return false
 }
 function begin(w,h,cx,cy,r,ratio,east,north,front,angle,sea){
   const width=Math.round(w*ratio),height=Math.round(h*ratio);
   if(surface.width!==width)surface.width=width;
   if(surface.height!==height)surface.height=height;
   gl.viewport(0,0,width,height);
   eye=front;fov=angle+.002;pixelSize=1/ratio;
   right=east;up=north;
   xMin=(-cx-3)/r;xMax=(w-cx+3)/r;yMin=(cy-h-3)/r;yMax=(cy+3)/r;
   gl.clearColor(...rgba(sea));gl.clear(gl.COLOR_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
   for(const u of [mask,road,light]){
     gl.useProgram(u.p);
     gl.uniform2f(u.center,cx,h-cy);gl.uniform1f(u.radius,r);
     if(u!==light){
       gl.uniform2f(u.scale,2/w,2/h);
       gl.uniform3fv(u.east,east);gl.uniform3fv(u.north,north);gl.uniform3fv(u.front,front)
     }else gl.uniform1f(u.cssPixel,pixelSize)
   }
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 }
 function layer(groups,color,width=0,dash=[]){
   const entry=buffers.get(groups);if(!entry)return;
   const {buffer,ranges}=entry;
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.enableVertexAttribArray(0);
   if(width){
     gl.useProgram(road.p);gl.enable(gl.BLEND);
     gl.uniform4fv(road.color,rgba(color));gl.uniform2f(road.stroke,width/2,pixelSize);
     gl.uniform2f(road.dash,dash[0]||0,(dash[0]+dash[1])||0);
     gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
     gl.vertexAttribDivisor(0,1);gl.vertexAttribDivisor(1,1)
   }else{
     gl.useProgram(mask.p);gl.disable(gl.BLEND);
     gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.ALWAYS,0,255);
     gl.stencilOpSeparate(gl.FRONT,gl.KEEP,gl.KEEP,gl.INCR_WRAP);
     gl.stencilOpSeparate(gl.BACK,gl.KEEP,gl.KEEP,gl.DECR_WRAP);
     gl.colorMask(false,false,false,false);
     gl.vertexAttribDivisor(0,0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0)
   }
   // Adjacent visible ranges share one command, even across small gaps.
   let first=-1,last=0;
   function submit(){
     if(first<0)return;
     if(width){
       gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,first*4);
       gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,first*4+12);
       gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,(last-first)/6)
     }else gl.drawArrays(gl.TRIANGLES,first/3,(last-first)/3)
   }
   function outside({center,pad}){
     const x=dot(center,right),y=dot(center,up);
     return x+pad<xMin||x-pad>xMax||y+pad<yMin||y-pad>yMax
   }
   function include({start,end}){
     if(first<0||start-last>(fov<.16?300:3072)){submit();first=start}
     last=end
   }
   for(const group of ranges){
     if(dot(group.center,eye)<Math.cos(Math.min(Math.PI,fov+group.angle))||outside(group))continue;
     if(fov>.16)include(group);
     else for(const part of group.parts)if(!outside(part))include(part)
   }
   submit();gl.disableVertexAttribArray(0);
   if(width){
     gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
     gl.vertexAttribDivisor(0,0);gl.vertexAttribDivisor(1,0)
   }else{
     gl.colorMask(true,true,true,true);
     gl.stencilFunc(gl.NOTEQUAL,0,255);gl.stencilOp(gl.ZERO,gl.ZERO,gl.ZERO);
     gl.useProgram(cover.p);gl.uniform4fv(cover.color,rgba(color));
     gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.STENCIL_TEST)
   }
 }
 function finish(shade){
   if(shade){
     gl.enable(gl.BLEND);gl.useProgram(light.p);
     gl.drawArrays(gl.TRIANGLES,0,3)
   }
   gl.disable(gl.BLEND)
 }
 return {surface,prepare,begin,layer,finish,get failed(){return failed},listen(fn){listener=fn},fail}
}
// Only one flight screen is active. Reuse its buffers when changing destinations.
let shared,claimed=false,expiry;
window.StudoraTerrain={
 acquire(wake){
   if(claimed)return null;
   if(!shared)try{shared=create()}catch{return null}
   if(!shared||shared.failed)return null;
   clearTimeout(expiry);claimed=true;shared.listen(wake);return shared
 },
 release(renderer){
   if(!renderer||renderer!==shared)return;
   renderer.listen(null);renderer.surface.remove();claimed=false;
   expiry=setTimeout(()=>{shared=null},45000)
 }
};
})();
