// Soft flowing "liquid" background. Put <LiquidBackground /> once, at the top of the app layout.
// Only transform animations (GPU), pauses itself when the tab is hidden, respects reduced motion.
export function LiquidBackground() {
  return (
    <div className="lq" aria-hidden="true">
      <style>{CSS}</style>
      <span className="lq-b lq-1" />
      <span className="lq-b lq-2" />
      <span className="lq-b lq-3" />
      <span className="lq-b lq-4" />
      <span className="lq-b lq-5" />
    </div>
  );
}

const CSS = `
.lq{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:linear-gradient(180deg,#fffaf5 0%,#fff3e8 100%)}
.lq-b{position:absolute;border-radius:50%;filter:blur(64px);opacity:.75;will-change:transform;backface-visibility:hidden}
.lq-1{width:70vmax;height:46vmax;left:-20vmax;top:-14vmax;background:radial-gradient(closest-side,#ffb27a,rgba(255,178,122,0));animation:lqA 26s ease-in-out infinite alternate}
.lq-2{width:60vmax;height:40vmax;right:-22vmax;top:8vh;background:radial-gradient(closest-side,#ffd978,rgba(255,217,120,0));animation:lqB 32s ease-in-out infinite alternate}
.lq-3{width:76vmax;height:44vmax;left:-10vmax;bottom:-24vmax;background:radial-gradient(closest-side,#ff9a5c,rgba(255,154,92,0));animation:lqC 30s ease-in-out infinite alternate}
.lq-4{width:44vmax;height:34vmax;right:-8vmax;bottom:-10vmax;background:radial-gradient(closest-side,#ffc9a3,rgba(255,201,163,0));animation:lqD 24s ease-in-out infinite alternate}
.lq-5{width:38vmax;height:26vmax;left:30vw;top:30vh;background:radial-gradient(closest-side,#fff0b8,rgba(255,240,184,0));animation:lqE 36s ease-in-out infinite alternate;opacity:.6}
@keyframes lqA{0%{transform:translate3d(0,0,0) rotate(0) scale(1)}50%{transform:translate3d(22vw,10vh,0) rotate(18deg) scale(1.2)}100%{transform:translate3d(8vw,26vh,0) rotate(-10deg) scale(.95)}}
@keyframes lqB{0%{transform:translate3d(0,0,0) rotate(0) scale(1)}50%{transform:translate3d(-26vw,14vh,0) rotate(-20deg) scale(1.15)}100%{transform:translate3d(-8vw,-6vh,0) rotate(12deg) scale(.9)}}
@keyframes lqC{0%{transform:translate3d(0,0,0) rotate(0) scale(1)}50%{transform:translate3d(30vw,-14vh,0) rotate(14deg) scale(1.15)}100%{transform:translate3d(12vw,-4vh,0) rotate(-16deg) scale(1.05)}}
@keyframes lqD{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-24vw,-16vh,0) rotate(24deg) scale(1.25)}}
@keyframes lqE{0%{transform:translate3d(-14vw,-8vh,0) scale(1)}100%{transform:translate3d(18vw,12vh,0) rotate(-30deg) scale(1.3)}}
@media (prefers-reduced-motion:reduce){.lq-b{animation:none}}
`;
