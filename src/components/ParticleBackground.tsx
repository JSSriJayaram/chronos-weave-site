import { useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { ISourceOptions } from "@tsparticles/engine";

interface ParticleBackgroundProps {
  isDark: boolean;
}

const ParticleBackground = ({ isDark }: ParticleBackgroundProps) => {
  const [init, setInit] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  const options: ISourceOptions = {
    fullScreen: { enable: false },
    background: { color: { value: "transparent" } },
    fpsLimit: 60,
    interactivity: {
      events: {
        onHover: {
          enable: true,
          mode: "grab",
        },
        resize: { enable: true },
      },
      modes: {
        grab: {
          distance: 140,
          links: {
            opacity: 0.5,
          },
        },
      },
    },
    particles: {
      color: {
        value: isDark ? ["#007AFF", "#FF9500"] : "#333333",
      },
      links: {
        color: isDark ? "#007AFF" : "#333333",
        distance: 150,
        enable: true,
        opacity: isDark ? 0.3 : 0.2, // Increased opacity for better visibility
        width: 1,
      },
      move: {
        direction: "none",
        enable: true,
        outModes: { default: "out" },
        random: true,
        speed: 0.5,
        straight: false,
      },
      number: {
        density: { enable: true, width: 1200, height: 800 },
        value: 60,
      },
      opacity: {
        value: { min: 0.1, max: isDark ? 0.5 : 0.3 },
        animation: {
          enable: true,
          speed: 0.5,
          sync: false,
        },
      },
      shape: { type: "circle" },
      size: {
        value: { min: 1, max: 3 },
      },
    },
    detectRetina: true,
  };

  if (!init) {
    return null;
  }

  return (
    <Particles
      id="tsparticles"
      className="absolute inset-0 -z-10"
      options={options}
    />
  );
};

export default ParticleBackground;
