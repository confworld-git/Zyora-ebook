import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

let instance = null;
export const getLenis = () => instance;

export default function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.065,          // was 0.1, lower = smoother, longer glide
      wheelMultiplier: 0.85, // less distance per wheel notch, so steps blend together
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
