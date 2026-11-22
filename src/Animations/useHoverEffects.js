// Declarative hover micro-interactions, driven by data attributes in the JSX:
//
//   data-hover="card|tile|soft|social|btn|project|link"   preset applied to the element itself
//   [data-hover-img]                                      child: gentle zoom
//   [data-hover-icon]                                     child: small pop
//   [data-hover-arrow="diag|right"]                       child: arrow nudge
//   [data-hover-line]                                     child: underline grows (nav links)
//
// Only transform is animated; colour/border changes stay in Tailwind (transition-colors).
// Only active on devices with a real hover pointer, and not for reduced-motion users.
import { gsap, useGSAP } from "./gsap";

const PRESETS = {
  card: { y: -6 },
  project: { y: -6 },
  tile: { y: -4 },
  soft: { y: -2 },
  social: { y: -3 },
  btn: { y: -2, scale: 1.03 },
  link: {},
};
const ARROWS = { diag: { x: 3, y: -3 }, right: { x: 5 } };

export default function useHoverEffects(scope) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(scope);
        const cleanups = [];

        q("[data-hover]").forEach((el) => {
          const preset = PRESETS[el.dataset.hover];
          if (!preset) return;

          const rest = Object.fromEntries(Object.keys(preset).map((k) => [k, k === "scale" ? 1 : 0]));
          const img = el.querySelector("[data-hover-img]");
          const icons = Array.from(el.querySelectorAll("[data-hover-icon]"));
          const arrow = el.querySelector("[data-hover-arrow]");
          const line = el.querySelector("[data-hover-line]");
          const arrowTo = arrow ? ARROWS[arrow.dataset.hoverArrow] || ARROWS.right : null;

          const enter = () => {
            gsap.to(el, { ...preset, duration: 0.35, ease: "power2.out", overwrite: "auto" });
            if (img) gsap.to(img, { scale: 1.06, duration: 0.7, ease: "power2.out", overwrite: "auto" });
            if (icons.length) gsap.to(icons, { scale: 1.15, duration: 0.4, ease: "back.out(2)", overwrite: "auto" });
            if (arrow) gsap.to(arrow, { ...arrowTo, duration: 0.3, ease: "power2.out", overwrite: "auto" });
            if (line) gsap.to(line, { scaleX: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" });
          };
          const leave = () => {
            gsap.to(el, { ...rest, duration: 0.45, ease: "power3.out", overwrite: "auto" });
            if (img) gsap.to(img, { scale: 1, duration: 0.7, ease: "power2.out", overwrite: "auto" });
            if (icons.length) gsap.to(icons, { scale: 1, duration: 0.4, ease: "power2.out", overwrite: "auto" });
            if (arrow) gsap.to(arrow, { x: 0, y: 0, duration: 0.3, ease: "power2.out", overwrite: "auto" });
            if (line) gsap.to(line, { scaleX: 0, duration: 0.3, ease: "power2.in", overwrite: "auto" });
          };

          el.addEventListener("pointerenter", enter);
          el.addEventListener("pointerleave", leave);

          cleanups.push(() => {
            el.removeEventListener("pointerenter", enter);
            el.removeEventListener("pointerleave", leave);
            gsap.killTweensOf([el, img, arrow, line, ...icons].filter(Boolean));
            gsap.set([el, img, arrow, line, ...icons].filter(Boolean), { clearProps: "transform" });
          });
        });

        return () => cleanups.forEach((fn) => fn());
      });

      return () => mm.revert();
    },
    { scope }
  );
}