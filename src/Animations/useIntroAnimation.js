
import { gsap, useGSAP } from "./gsap";

export default function useIntroAnimation(scope) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(scope);
        const clear = "transform,opacity"; // hand control back to CSS/hover tweens afterwards

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(q('[data-intro="nav"]'), { y: -24, opacity: 0, duration: 0.8, clearProps: clear })
          .from(q('[data-intro="card"]'), { y: 40, opacity: 0, duration: 0.9, clearProps: clear }, 0.1)
          .from(
            q('[data-intro="avatar"]'),
            { scale: 0.7, rotate: -8, opacity: 0, duration: 1, ease: "back.out(1.6)", clearProps: clear },
            0.3
          )
          .from(
            q("[data-intro-item]"),
            { y: 18, opacity: 0, duration: 0.6, stagger: 0.07, clearProps: clear },
            0.5
          )
          .from(
            q("[data-headline-word]"),
            { yPercent: 110, duration: 0.9, stagger: 0.035, clearProps: "transform" },
            0.6
          );

        // Tiny status pulse on the green "available" dot.
        gsap.to(q("[data-pulse]"), {
          scale: 1.7,
          opacity: 0.35,
          duration: 1.2,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });

      return () => mm.revert();
    },
    { scope }
  );
}