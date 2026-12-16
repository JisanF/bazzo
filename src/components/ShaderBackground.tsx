import { ShaderArt } from './ShaderArt';

// Site-wide flowing background in Bazzo orange. Put <ShaderBackground /> once at the top of the layout.
export function ShaderBackground() {
  return (
    <ShaderArt
      className="pointer-events-none fixed inset-0 -z-10"
      colors={{ base: '#fffcf8', accent: '#ff7a1a', ink: '#7a2e00' }}
      intensity={0.6}
      speed={0.8}
      scale={1.1}
      interactive={false}
    />
  );
}
