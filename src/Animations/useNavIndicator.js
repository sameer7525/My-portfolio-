
import { useCallback, useEffect, useRef } from "react";
import { gsap, useGSAP } from "./gsap";

export default function useNavIndicator({ navRef, indicatorRef, linkRefs, active }) {
  const activeRef = useRef(active);
  const hasPlaced = useRef(false);

  const move = useCallback(
    (animate) => {
      const nav = navRef.current;
      const ind = indicatorRef.current;
      const link = linkRefs.current[activeRef.current];
      if (!nav || !ind || !link) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      gsap.to(ind, {
        x: link.offsetLeft,
        width: link.offsetWidth,
        duration: animate && !reduce ? 0.5 : 0,
        ease: "power3.out",
        overwrite: true,
      });

      // On narrow screens the pill nav scrolls sideways: keep the active link centred.
      if (nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({
          left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2,
          behavior: animate && !reduce ? "smooth" : "auto",
        });
      }
    },
    [navRef, indicatorRef, linkRefs]
  );

  // Runs whenever the active section changes. First placement is instant (no slide from 0).
  useGSAP(
    () => {
      activeRef.current = active;
      move(hasPlaced.current);
      hasPlaced.current = true;
    },
    { dependencies: [active], scope: navRef }
  );

  // Keep the pill aligned if the window resizes or the web font changes link widths.
  useEffect(() => {
    const onResize = () => move(false);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [move]);
}