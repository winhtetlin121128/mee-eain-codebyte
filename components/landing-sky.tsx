"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Star = {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  tint: string;
};

type Ember = {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  rgb: string;
};

const lanternSvgVariants = [
  <svg key="classic" viewBox="0 0 12 16" aria-hidden="true" focusable="false">
    <rect x="4" y="0" width="4" height="1" fill="#92400e" />
    <rect x="3" y="1" width="6" height="1" fill="#b45309" />
    <rect x="2" y="2" width="8" height="2" fill="#f59e0b" />
    <rect x="1" y="4" width="10" height="3" fill="#fbbf24" />
    <rect x="3" y="4" width="6" height="3" fill="#fef08a" />
    <rect x="1" y="7" width="10" height="1" fill="#d97706" />
    <rect x="1" y="8" width="10" height="3" fill="#fbbf24" />
    <rect x="4" y="8" width="4" height="3" fill="#fef9c3" />
    <rect x="2" y="11" width="8" height="2" fill="#f59e0b" />
    <rect x="4" y="13" width="4" height="1" fill="#92400e" />
    <rect x="5" y="14" width="2" height="2" fill="#fde047" />
  </svg>,
  <svg key="compact" viewBox="0 0 10 14" aria-hidden="true" focusable="false">
    <rect x="4" y="0" width="2" height="1" fill="#78350f" />
    <rect x="3" y="1" width="4" height="1" fill="#b45309" />
    <rect x="1" y="2" width="8" height="3" fill="#f59e0b" />
    <rect x="3" y="3" width="4" height="2" fill="#fef08a" />
    <rect x="1" y="5" width="8" height="1" fill="#b45309" />
    <rect x="1" y="6" width="8" height="3" fill="#fbbf24" />
    <rect x="3" y="6" width="4" height="3" fill="#fef9c3" />
    <rect x="2" y="9" width="6" height="2" fill="#d97706" />
    <rect x="4" y="11" width="2" height="2" fill="#fde047" />
  </svg>,
];

const floatingLanterns = Array.from({ length: 22 }, (_, index) => {
  const depth = index % 3;
  const width = depth === 0 ? 10 : depth === 1 ? 13 : 16;
  const duration = depth === 0 ? 34 + (index % 6) * 2.5 : depth === 1 ? 26 + (index % 5) * 2 : 20 + (index % 4) * 2;
  const slice = 92 / 22;
  const jitter = ((index * 53) % 100) / 100 * (slice * 0.8);

  return {
    width,
    height: Math.round(width * 1.35),
    left: Math.min(3 + index * slice + jitter, 95),
    scale: depth === 0 ? 0.8 : depth === 1 ? 0.95 : 1.05,
    opacity: depth === 0 ? 0.42 : depth === 1 ? 0.58 : 0.72,
    sway: (index % 2 === 0 ? 1 : -1) * (8 + (index % 5) * 3),
    duration,
    delay: -((index / 22) * duration),
    depth,
  };
});

const moodMessages = [
  { label: "HOPEFUL", text: "ဒီနေ့ စတင်ဖို့ မျှော်လင့်ချက် ရှိနေပါတယ်။" },
  { label: "BRIGHT", text: "Meeting other builders makes learning feel lighter." },
  { label: "GRATEFUL", text: "ကျေးဇူးတင်စရာ အခွင့်အလမ်းလေးတွေ အများကြီး ရှိနေပါတယ်။" },
  { label: "CONFIDENT", text: "I can turn my idea into a first step." },
  { label: "OPEN", text: "အတွေးအမြင်သစ်တွေကို မျှဝေဖို့ အဆင်သင့်ပါပဲ။" },
  { label: "WELCOME", text: "ဒီနေရာမှာ ကိုယ့်အတွက် နေရာတစ်ခု အမြဲရှိနေပါတယ်။" },
  { label: "MOTIVATED", text: "Small progress still counts. I can keep going." },
  { label: "CALM", text: "The next step feels a little less scary." },
  { label: "CURIOUS", text: "အသစ်အဆန်းတွေကို စမ်းသပ်ကြည့်ချင်စိတ် ဖြစ်မိတယ်။" },
  { label: "INSPIRED", text: "I feel less alone about starting something new." },
  { label: "CONNECTED", text: "အတူတူ ကြိုးစားနေကြတဲ့ သူငယ်ချင်းတွေ ရှိနေပါတယ်။" },
];

const floatingMessages = Array.from({ length: 16 }, (_, index) => {
  const depth = index % 3;
  const duration = depth === 0 ? 38 + (index % 5) * 2 : depth === 1 ? 30 + (index % 5) * 2 : 24 + (index % 4) * 2;
  const lane = index % 5;
  const laneWidth = 86 / 5;
  const jitter = ((index * 37) % 100) / 100 * (laneWidth * 0.45);

  return {
    ...moodMessages[index % moodMessages.length],
    left: Math.min(3 + lane * laneWidth + jitter, 80),
    depth,
    duration,
    delay: -((index / 16) * duration),
    drift: (index % 2 === 0 ? 1 : -1) * (8 + (index % 4) * 3),
    opacity: depth === 0 ? 0.6 : depth === 1 ? 0.76 : 0.9,
  };
});

export function LandingSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !container || !context) return;
    const activeCanvas: HTMLCanvasElement = canvas;
    const activeContainer: HTMLElement = container;
    const interactionTarget: HTMLElement | null = activeContainer.parentElement;
    const drawingContext: CanvasRenderingContext2D = context;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let embers: Ember[] = [];
    let frameId = 0;
    let inView = false;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionPreference.matches;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduceMotion) return;
      const rect = interactionTarget?.getBoundingClientRect();
      if (!rect) return;
      const x = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const y = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      activeContainer.style.setProperty("--sky-parallax-x", `${(-x * 12).toFixed(1)}px`);
      activeContainer.style.setProperty("--sky-parallax-y", `${(-y * 8).toFixed(1)}px`);
    };
    const onPointerLeave = () => {
      activeContainer.style.setProperty("--sky-parallax-x", "0px");
      activeContainer.style.setProperty("--sky-parallax-y", "0px");
    };

    function spawnEmber(randomY = false): Ember {
      const isWarmGold = Math.random() > 0.25;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height - 20 + Math.random() * 30,
        size: 1.5 + Math.random() * 1.5,
        speedY: 0.22 + Math.random() * 0.4,
        swayAmp: 0.25 + Math.random() * 0.45,
        swayFreq: 0.01 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.22 + Math.random() * 0.35,
        rgb: isWarmGold ? "251, 191, 36" : "249, 115, 22",
      };
    }

    function resizeCanvas() {
      const rect = activeContainer.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      activeContainer.style.setProperty("--sky-rise-distance", `${-(height + 280)}px`);
      activeContainer.style.setProperty("--sky-half-rise-distance", `${-Math.round((height + 280) / 2)}px`);
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      activeCanvas.width = Math.round(width * pixelRatio);
      activeCanvas.height = Math.round(height * pixelRatio);
      drawingContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const starCount = Math.min(125, Math.floor((width * height) / 12000));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.floor(Math.random() * width),
        y: Math.floor(Math.random() * height),
        size: Math.random() > 0.78 ? 2 : 1.5,
        baseAlpha: 0.2 + Math.random() * 0.55,
        twinkleSpeed: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.7 ? "186, 230, 253" : "248, 250, 252",
      }));
      const emberCount = Math.min(36, Math.floor((width * height) / 36000));
      embers = Array.from({ length: emberCount }, () => spawnEmber(true));
      if (reduceMotion && inView) draw(false);
    }

    function draw(animate: boolean) {
      drawingContext.clearRect(0, 0, width, height);

      for (const star of stars) {
        if (animate) star.phase += star.twinkleSpeed;
        const alpha = animate
          ? Math.max(0.08, Math.min(0.9, star.baseAlpha + Math.sin(star.phase) * 0.22))
          : star.baseAlpha;
        drawingContext.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
        drawingContext.fillRect(star.x, star.y, star.size, star.size);
      }

      for (let index = 0; index < embers.length; index++) {
        const ember = embers[index];
        if (!ember) continue;
        if (animate) {
          ember.y -= ember.speedY;
          ember.phase += ember.swayFreq;
          ember.x += Math.sin(ember.phase) * ember.swayAmp;
        }
        const fade = ember.y < height * 0.18 ? Math.max(0, ember.y / (height * 0.18)) : 1;
        const alpha = ember.alpha * fade;

        drawingContext.beginPath();
        drawingContext.arc(ember.x, ember.y, ember.size * 3, 0, Math.PI * 2);
        drawingContext.fillStyle = `rgba(${ember.rgb}, ${(alpha * 0.2).toFixed(3)})`;
        drawingContext.fill();
        drawingContext.fillStyle = `rgba(${ember.rgb}, ${alpha.toFixed(3)})`;
        drawingContext.fillRect(Math.round(ember.x), Math.round(ember.y), Math.ceil(ember.size), Math.ceil(ember.size));

        if (animate && ember.y < -15) embers[index] = spawnEmber();
      }
    }

    function renderLoop() {
      frameId = 0;
      if (!inView || document.hidden || reduceMotion) return;
      draw(true);
      frameId = window.requestAnimationFrame(renderLoop);
    }

    function startAnimation() {
      if (!inView || document.hidden) return;
      if (reduceMotion) {
        draw(false);
        return;
      }
      if (!frameId) frameId = window.requestAnimationFrame(renderLoop);
    }

    function stopAnimation() {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
    }

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(activeContainer);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      if (inView) startAnimation();
      else stopAnimation();
    });
    intersectionObserver.observe(activeContainer);

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      stopAnimation();
      startAnimation();
    };
    const onVisibilityChange = () => {
      if (document.hidden) stopAnimation();
      else startAnimation();
    };
    motionPreference.addEventListener("change", onMotionPreferenceChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    interactionTarget?.addEventListener("pointermove", onPointerMove, { passive: true });
    interactionTarget?.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      stopAnimation();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      interactionTarget?.removeEventListener("pointermove", onPointerMove);
      interactionTarget?.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div className="landing-sky" aria-hidden="true">
      <div className="landing-sky-text-lanterns">
        {floatingMessages.map((message, index) => (
          <div
            className={`landing-text-lantern${index >= 10 ? " landing-text-lantern-mobile-hidden" : ""}`}
            key={`${message.label}-${index}`}
            style={{
              left: `${message.left}%`,
              zIndex: message.depth + 2,
              animationDuration: `${message.duration}s`,
              animationDelay: `${message.delay}s`,
              "--card-scale": message.depth === 0 ? 0.82 : message.depth === 1 ? 0.94 : 1.02,
              "--card-opacity": message.opacity,
              "--drift-x": `${message.drift}px`,
              "--card-static-bottom": `${10 + ((index * 29) % 65)}%`,
            } as CSSProperties}
          >
            <span className="landing-text-lantern-aura" />
            <span className="landing-text-lantern-loop" />
            <span className="landing-text-lantern-crown" />
            <span className="landing-text-lantern-body">
              <span className="landing-text-lantern-ribs" />
              <span className="landing-text-lantern-label">{message.label}</span>
              <span className="landing-text-lantern-copy">{message.text}</span>
            </span>
            <span className="landing-text-lantern-base"><span /></span>
            <span className="landing-text-lantern-tassel" />
          </div>
        ))}
      </div>
      <div className="landing-sky-lamps">
        {floatingLanterns.map((lantern, index) => (
          <span
            className={`landing-sky-lamp${index >= 12 ? " landing-sky-lamp-mobile-hidden" : ""}`}
            key={index}
            style={{
              left: `${lantern.left}%`,
              width: `${lantern.width}px`,
              height: `${lantern.height}px`,
              bottom: "-90px",
              zIndex: lantern.depth === 2 ? 2 : 0,
              animationDuration: `${lantern.duration}s`,
              animationDelay: `${lantern.delay}s`,
              "--lamp-scale": lantern.scale,
              "--lamp-static-bottom": `${12 + ((index * 37) % 72)}%`,
              "--lamp-opacity": lantern.opacity,
              "--lamp-sway": `${lantern.sway}px`,
            } as CSSProperties}
          >
            <span className="landing-sky-lamp-aura" />
            {lanternSvgVariants[index % lanternSvgVariants.length]}
          </span>
        ))}
      </div>
      <canvas className="landing-sky-canvas" ref={canvasRef} />
      <div className="landing-sky-vignette" />
    </div>
  );
}
