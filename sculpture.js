// A corrugated tube swept along a (2, 3) torus knot. Geometry is static;
// rotation, sectioning and brushed copper lighting are handled on the GPU.

const vertexSource = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat3 uRotation;
uniform vec2 uScale;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec3 p = uRotation * aPosition;
  vNormal = uRotation * aNormal;
  vWorld = p;
  float perspective = 5.8 / (5.8 - p.z);
  gl_Position = vec4(p.xy * uScale * perspective + vec2(0.0,-0.025), -p.z * 0.37, 1.);
}`;
const fragmentSource = `
precision mediump float;
varying vec3 vWorld;
varying vec3 vNormal;
uniform float uCut;
void main() {
  float limit = 1.6 - uCut * 2.45;
  if (vWorld.z > limit) discard;
  vec3 n = normalize(vNormal);
  if (n.z < 0.0) n = -n;
  vec3 light = normalize(vec3(-0.6, 0.82, 1.1));
  float diffuse = max(dot(n, light), 0.0);
  float shine = pow(max(dot(n, normalize(light + vec3(0.,0.,1.))), 0.), 18.);
  float edge = pow(1.0 - abs(n.z), 2.);
  vec3 dark = vec3(0.145, 0.055, 0.029);
  vec3 copper = vec3(0.96, 0.48, 0.245);
  vec3 col = mix(dark, copper, pow(diffuse, 1.35));
  col += shine * vec3(0.6, 0.54, 0.41) + edge * vec3(0.16, 0.06, 0.024);
  col *= 0.70 + 0.30 * smoothstep(-0.8, 0.9, vWorld.z);
  if (uCut > 0.01 && vWorld.z > limit - 0.018) col = vec3(1.,0.79,0.52);
  gl_FragColor = vec4(col, 1.);
}`;

function programFor(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}


function knotGeometry(sides) {
  // A periodic grid has no seam vertices. Sample the centreline and its
  // tangent once per ring, then reuse the baked normals on every frame.
  const rings = 720, tau = 2 * Math.PI;
  const data = new Float32Array(rings * sides * 6);
  const indices = new Uint16Array(rings * sides * 6);
  const section = Array.from({length:sides}, (_, j) => [Math.cos(tau*j/sides), Math.sin(tau*j/sides)]);
  const indexAt = (i, j) => ((i+rings)%rings) * sides + (j+sides)%sides;
  for (let i = 0; i < rings; i++) {
    const t = i*tau/rings, cos = Math.cos(2*t), sin = Math.sin(2*t);
    const radius = 0.9 + 0.37*Math.cos(3*t);
    const dr = -1.11*Math.sin(3*t);
    const tangent = [dr*cos-2*radius*sin, dr*sin+2*radius*cos, 1.98*Math.cos(3*t)];
    const tangentLength = Math.hypot(...tangent);
    const [tx,ty,tz] = tangent.map(value => value/tangentLength);
    const xy = Math.hypot(tx,ty), sx = ty/xy, sy = -tx/xy;
    const flute = 0.82 + 0.18*Math.cos(120*t);
    const z = 0.66*Math.sin(3*t);
    section.forEach(([ac,as],j) => {
      const across = 0.295*flute*ac, up = 0.36*flute*as;
      const offset = indexAt(i,j)*6;
      data[offset] = radius*cos + across*sx + up*sy*tz;
      data[offset+1] = radius*sin + across*sy - up*sx*tz;
      data[offset+2] = z + up*xy;
    });
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const v = indexAt(i,j), forward = indexAt(i+1,j), right = indexAt(i,j+1);
      const a = forward*6, b = indexAt(i-1,j)*6;
      const c = right*6, d = indexAt(i,j-1)*6;
      const dx=data[a]-data[b], dy=data[a+1]-data[b+1], dz=data[a+2]-data[b+2];
      const ex=data[c]-data[d], ey=data[c+1]-data[d+1], ez=data[c+2]-data[d+2];
      const nx=dy*ez-dz*ey, ny=dz*ex-dx*ez, nz=dx*ey-dy*ex;
      const norm=Math.hypot(nx,ny,nz);
      data.set([nx/norm,ny/norm,nz/norm],v*6+3);
      indices.set([v,forward,right,right,forward,indexAt(i+1,j+1)],v*6);
    }
  }
  return {data,indices};
}

function rotation(yaw, pitch) {
  const cy=Math.cos(yaw), sy=Math.sin(yaw), cx=Math.cos(pitch), sx=Math.sin(pitch);
  const cz=Math.cos(-0.26), sz=Math.sin(-0.26);
  return [
    cz*cy-sz*sx*sy, sz*cy+cz*sx*sy, -cx*sy,
    -sz*cx, cz*cx, sx,
    cz*sy+sz*sx*cy, sz*sy-cz*sx*cy, cx*cy
  ];
}
export function createSculpture(canvas, coarse) {
  const gl = canvas.getContext('webgl', { alpha:true, antialias:!coarse, powerPreference:'low-power' });
  if (!gl) return null;
  const program = programFor(gl);
  if (!program) return null;
  gl.useProgram(program);
  const mesh = knotGeometry(coarse ? 16 : 24);
  const vertices = gl.createBuffer(), elements = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  for (const [name, offset] of [['aPosition',0],['aNormal',12]]) {
    const attribute = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, 3, gl.FLOAT, false, 24, offset);
  }
  const pose = gl.getUniformLocation(program, 'uRotation');
  const scale = gl.getUniformLocation(program, 'uScale');
  const cut = gl.getUniformLocation(program, 'uCut');
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  return {
    draw(width,height,yaw,pitch,section) {
      const ratio = Math.min(devicePixelRatio || 1, coarse ? 1.35 : 1.65);
      const w = Math.max(1, Math.round(width*ratio)), h = Math.max(1, Math.round(height*ratio));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(pose,false,rotation(yaw,pitch));
      const fit = Math.min(0.55,0.56*w/h);
      gl.uniform2f(scale,fit*h/w,fit);
      gl.uniform1f(cut,section);
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
    },
    dispose() { gl.deleteBuffer(vertices); gl.deleteBuffer(elements); gl.deleteProgram(program); },
  };
}
