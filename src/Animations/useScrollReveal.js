// All ScrollTrigger-driven reveals live here.
//
//   data-reveal              -> single element fades/slides in (title underline grows if it has [data-line])
//   data-delay="0.9"         -> optional extra delay for a data-reveal element
//   data-stagger             -> children of this element reveal in a stagger
//   data-from="left"         -> stagger slides in from the left instead of from below
//   data-image-reveal        -> image inside a staggered child settles from a slight zoom
import { gsap, ScrollTrigger, useGSAP } from "./gsap";

export default function useScrollReveal(scope) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(scope);
        // Decided once (not a matchMedia breakpoint) so resizing never replays animations.
        const mobile = window.innerWidth < 768;
        const dist = mobile ? 24 : 40;
        const clear = "transform,opacity";

        // ---- single reveals -------------------------------------------------
        q("[data-reveal]").forEach((el) => {
          const line = el.querySelector("[data-line]");
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
          tl.from(el, {
            y: dist,
            opacity: 0,
            duration: mobile ? 0.7 : 0.9,
            delay: Number(el.dataset.delay) || 0,
            ease: "power3.out",
            clearProps: clear,
          });
          if (line) {
            tl.from(
              line,
              { scaleX: 0, transformOrigin: "left center", duration: 0.7, ease: "power3.out", clearProps: "transform" },
              0.25
            );
          }
        });

        // ---- staggered groups (cards, tiles, timeline) ------------------------
        q("[data-stagger]").forEach((group) => {
          const items = Array.from(group.children);
          const fromLeft = group.dataset.from === "left";

          // Hide up-front; ScrollTrigger.batch reveals them as they enter the viewport.
          gsap.set(items, { opacity: 0, x: fromLeft ? -dist : 0, y: fromLeft ? 0 : dist });

          ScrollTrigger.batch(items, {
            start: "top 90%",
            once: true,
            interval: 0.1,
            batchMax: 4,
            onEnter: (batch) => {
              gsap.to(batch, {
                opacity: 1,
                x: 0,
                y: 0,
                duration: mobile ? 0.6 : 0.8,
                stagger: mobile ? 0.06 : 0.1,
                ease: "power3.out",
                overwrite: true,
                clearProps: clear,
              });
              // Image reveal rides on the same trigger (no extra ScrollTriggers).
              batch.forEach((item) => {
                const img = item.querySelector("[data-image-reveal]");
                if (img) {
                  gsap.fromTo(
                    img,
                    { scale: 1.25 },
                    { scale: 1, duration: 1.4, ease: "power3.out", clearProps: "transform" }
                  );
                }
              });
            },
          });
        });

        // Images/fonts can shift layout after first paint; re-measure trigger positions.
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);
        document.fonts?.ready.then(refresh);
        return () => window.removeEventListener("load", refresh);
      });

      return () => mm.revert();
    },
    { scope }
  );
}