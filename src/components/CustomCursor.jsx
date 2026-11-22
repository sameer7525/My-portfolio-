import { useEffect, useRef } from "react";
import { gsap } from "../Animations/gsap";

const INTERACTIVE = 'a, button, input, textarea, select, label, [role="button"], [data-cursor]';

const STATES = {
  default: {
    ring: { scale: 1, backgroundColor: "rgba(196,181, 253, 0)", borderColor: "rgba(230, 241, 68, 0.55)" },
    dot: { scale: 1 },
  },
  link: {
    ring: { scale: 1.7, backgroundColor: "rgba(252,211,77,0.12)", borderColor: "rgba(252,211,77,0.8)" },
    dot: { scale: 0.6 },
  },
  project: {
    ring: { scale: 2.6, backgroundColor: "rgba(167,139,250,0.14)", borderColor: "rgba(167,139,250,0.7)" },
    dot: { scale: 0.5 },
  },
  text: {
    ring: { scale: 0.55, backgroundColor: "rgba(196,181,253,0)", borderColor: "rgba(196,181,253,0.35)" },
    dot: { scale: 1.2 },
  },
};

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const root = document.documentElement;

    let shown = false;
    let state = "default";

    const ctx = gsap.context(() => {
      gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });

      const dotX = gsap.quickTo(dot, "x", { duration: reduce ? 0 : 0.12, ease: "power3.out" });
      const dotY = gsap.quickTo(dot, "y", { duration: reduce ? 0 : 0.12, ease: "power3.out" });
      const ringX = gsap.quickTo(ring, "x", { duration: reduce ? 0 : 0.45, ease: "power3.out" });
      const ringY = gsap.quickTo(ring, "y", { duration: reduce ? 0 : 0.45, ease: "power3.out" });

      const apply = (name, scaleMul = 1) => {
        state = name;
        const s = STATES[name];
        gsap.to(ring, {
          ...s.ring,
          scale: s.ring.scale * scaleMul,
          duration: reduce ? 0 : 0.3,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(dot, { ...s.dot, duration: reduce ? 0 : 0.3, ease: "power3.out", overwrite: "auto" });
      };

      const onMove = (e) => {
        if (e.pointerType && e.pointerType !== "mouse") return;
        if (!shown) {
          gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
          gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
          shown = true;
        }
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
      };

      const onOver = (e) => {
        const target = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
        if (!target) return apply("default");
        if (target.matches("input, textarea")) return apply("text");
        if (target.dataset.cursor === "project") return apply("project");
        apply("link");
      };

      const onDown = () => apply(state, 0.8);
      const onUp = () => apply(state);
      const onLeaveWindow = () => gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
      const onEnterWindow = () => shown && gsap.to([dot, ring], { opacity: 1, duration: 0.2 });

      root.classList.add("has-custom-cursor");
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("mouseover", onOver, { passive: true });
      window.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      root.addEventListener("mouseleave", onLeaveWindow);
      root.addEventListener("mouseenter", onEnterWindow);

      return () => {
        root.classList.remove("has-custom-cursor");
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("mouseover", onOver);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
        root.removeEventListener("mouseleave", onLeaveWindow);
        root.removeEventListener("mouseenter", onEnterWindow);
      };
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}