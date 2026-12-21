import { scatter } from './scatter.js';
import { sample } from './points.js';

const vertex = `
attribute vec2 position;
attribute vec3 ink, drift;
uniform float progress, light, scale;
varying float opacity;
float hash(vec2 p) { return fract(sin(dot(p, vec2(45.6, 89.1))) * 32654.37); }
void main() {
  float grain = hash(position);
  float angle = (position.x + position.y * .33) * 6.283185 + progress * 2.8;
  float radius = .235 + .065*cos(angle*3.) + .045*(grain-.5);
  vec2 loop = vec2(cos(2.*angle)*radius, sin(2.*angle)*radius*.78+.096*sin(angle*3.));
  float z = sin(3.*angle)*.32;
  loop = mat2(.92,.39,-.39,.92)*loop / (1.0-.55*z);
  float t = smoothstep(.09+.24*grain,.82+.18*grain,progress);
  float value = mix(ink.x, ink.y, light);
  vec2 local = position-.5;
  vec2 target = local + drift.xy;
  float depth = clamp(drift.z * 8., -.26, .26) * t;
  vec2 p = mix(loop,target,t)+sin(t*3.14159)*.088*vec2(sin(angle*5.+grain*7.),cos(angle+grain*13.));
  gl_Position = vec4(2.*p.x,-2.*p.y,0.,1.);
  opacity = mix(.34+.21*z, min(value,1.), t) * (1.+depth);
  gl_PointSize = max(1.,ink.z*scale*(1.+depth)*mix(.68,.72+.58*value,t));
}`;
const fragment = `
precision highp float;
uniform float light;
varying float opacity;
void main() {
  float radius = length(gl_PointCoord-.5);
  gl_FragColor = vec4(vec3(1.-light),opacity*(1.-smoothstep(.32,.5,radius)));
}`;

function makeRenderer(canvas, field) {
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, powerPreference:'low-power'});
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return;
    }
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,field,gl.STATIC_DRAW);
  for (const [key,count,offset] of [['position',2,0],['ink',3,8]]) {
    const location = gl.getAttribLocation(program,key);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location,count,gl.FLOAT,false,20,offset);
  }
  const motion=scatter(field);
  let settling=false;
  const dynamic=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
  gl.bufferData(gl.ARRAY_BUFFER,motion.offset,gl.DYNAMIC_DRAW);
  const drift=gl.getAttribLocation(program,'drift');
  gl.enableVertexAttribArray(drift);
  gl.vertexAttribPointer(drift,3,gl.FLOAT,false,0,0);
  const uniforms = {};
  for (const key of ['scale','light','progress']) {
    uniforms[key] = gl.getUniformLocation(program,key);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  return {
    draw(progress, size, pointer, light, dt) {
      const base = light ? 250/255 : 9/255;
      if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
      gl.viewport(0,0,size,size);
      gl.clearColor(base,base,base,1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniforms.light,Number(light));
      gl.uniform1f(uniforms.scale,size/600);
      gl.uniform1f(uniforms.progress,progress);
      const moving=motion.advance(pointer,dt);
      // Upload a final zero field when the last spring comes to rest.
      if (pointer.down || settling) gl.bufferSubData(gl.ARRAY_BUFFER,0,motion.offset);
      settling=moving || pointer.down;
      gl.drawArrays(gl.POINTS,0,field.length/5);
      return moving;
    },
    dispose() { gl.deleteBuffer(dynamic); gl.deleteBuffer(buffer); gl.deleteProgram(program); }
  };
}


let renderer;
self.onmessage = async ({data})=>{
  if (data.canvas) {
    try {
      const source=await createImageBitmap(await (await fetch('/media/tone.webp')).blob());
      const ctx=new OffscreenCanvas(580,600).getContext('2d');
      ctx.drawImage(source,0,0);
      source.close();
      const field=sample(ctx.getImageData(0,0,580,600).data,data.coarse?2.21:1.85);
      renderer=makeRenderer(data.canvas,field);
      if (!renderer) throw Error('No graphics context');
      data.canvas.addEventListener('webglcontextlost',()=>postMessage('fallback'));
      postMessage('ready');
    } catch { postMessage('fallback'); }
  } else if (renderer) {
    const moving=renderer.draw(data.progress,data.size,data.pointer,data.light,data.dt);
    postMessage(moving?'moving':'painted');
  }
};
