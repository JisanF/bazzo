import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Full-screen loader: a soft orange "hill" rises from the bottom and fills the
// screen, then settles back, on a loop. Driven by time (no scrolling needed).
const BEFORE = '#fff7f0';
const COLORS: [number, number, number][] = [
  [1.0, 0.969, 0.941], // before
  [1.0, 0.902, 0.824],
  [1.0, 0.627, 0.361],
  [1.0, 0.416, 0.0],
  [0.694, 0.227, 0.031],
  [0.165, 0.051, 0.008], // after
];
const N = COLORS.length;

const VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uP; uniform vec3 uCol[${N}];
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 ramp(float t){
  float seg = t * ${(N - 1).toFixed(1)};
  vec3 c = uCol[0];
  for (int i = 1; i < ${N}; i++) { c = mix(c, uCol[i], clamp(seg - float(i - 1), 0.0, 1.0)); }
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float p = clamp(uP, 0.0, 1.0);
  float g = clamp(p / 0.5, 0.0, 1.0);
  float grow = 1.0 - (1.0 - g) * (1.0 - g);
  float rise = pow(p * p * (3.0 - 2.0 * p), 1.35);
  float aspect = uRes.x / uRes.y;
  float w = 0.25 * clamp(1.6 / aspect, 1.0, 1.9);
  float a = (uv.x - 0.5) / w;
  float edge = rise * (1.0 + 0.38 + 0.02) + 0.6 * grow * exp(-a * a);
  float t = clamp((edge - uv.y) / 0.38, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 col = ramp(t) + (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (4.0 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// 0 -> 1 over UP seconds, hold, 1 -> 0 over DOWN seconds, rest, repeat.
const UP = 3.2, HOLD = 0.7, DOWN = 2.2, REST = 0.3;
function progressAt(sec: number) {
  const t = sec % (UP + HOLD + DOWN + REST);
  if (t < UP) return t / UP;
  if (t < UP + HOLD) return 1;
  if (t < UP + HOLD + DOWN) return 1 - (t - UP - HOLD) / DOWN;
  return 0;
}

export function LoadingReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    let raf = 0;
    const start = performance.now();

    let u: Record<string, WebGLUniformLocation | null> = {};
    if (gl) {
      const mk = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uRes', 'uP', 'uCol'].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));
      gl.uniform3fv(u.uCol, new Float32Array(COLORS.flat()));
    }

    const frame = (now: number) => {
      const p = progressAt((now - start) / 1000);
      if (gl) {
        // The hill is soft, so a small canvas looks the same and is much cheaper.
        const w = Math.max(1, Math.round(canvas.clientWidth * 0.5));
        const h = Math.max(1, Math.round(canvas.clientHeight * 0.5));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        gl.uniform2f(u.uRes, w, h);
        gl.uniform1f(u.uP, p);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      const reveal = clamp01(p);
      const out = smooth(0.12, 0.45, reveal);
      const inn = smooth(0.78, 1.0, reveal);
      if (logoRef.current) {
        logoRef.current.style.opacity = String(1 - out);
        logoRef.current.style.transform = `translateY(${-out * 24}px)`;
      }
      if (textRef.current) {
        textRef.current.style.opacity = String(inn);
        textRef.current.style.transform = `translateY(${(1 - inn) * 24}px)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] overflow-hidden"
      style={{ background: BEFORE, animation: 'ldIn .3s ease-out .12s both' }}
      role="status"
      aria-label="Loading"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div ref={logoRef}>
          <img src="/BAZZO.png" alt="Bazzo" className="h-16 w-52 object-contain" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div ref={textRef} className="text-center" style={{ opacity: 0 }}>
          <p className="m-0 text-4xl font-black tracking-tight text-white">Bazzo</p>
          <p className="m-0 mt-1 text-lg font-semibold text-white/55">Everything, in one place.</p>
        </div>
      </div>
    </div>,
    document.body
  );
}
