import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { getLenis } from "./useSmoothScroll.js";

if (
  typeof window !== "undefined" &&
  "scrollRestoration" in window.history
) {
  window.history.scrollRestoration = "manual";
}

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) return;

    const toTop = () => {
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };

    toTop();
    const id = requestAnimationFrame(toTop);
    return () => cancelAnimationFrame(id);
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;