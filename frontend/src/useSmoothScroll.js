import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

let instance = null;
export const getLenis = () => instance;

export default function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.09, // responsive, still soft
      wheelMultiplier: 2.2, // fast: each notch travels about twice as far
      smoothWheel: true,
      autoRaf: true,
    });
    instance = lenis;

    return () => {
      lenis.destroy();
      instance = null;
    };
  }, []);
}
