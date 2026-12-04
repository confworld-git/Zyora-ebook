import { useEffect, useRef } from "react";
import "./Book3D.css";

/**
 * Standalone 3D hardcover book (pure CSS, no libraries).
 * Props:
 *   cover   image URL for the front cover (empty = blue placeholder)
 *   color   main book colour (spine, back)      default #1F06AC
 *   edge    darker colour (cover board edges)   default #030164
 *   ribbon  bookmark ribbon colour              default = same as color
 *   width / height / depth   size in px         default 250 / 375 / 56
 *   spin    slow auto-rotation when idle        default true
 */
export default function Book3D({
  cover = "",
  color = "#1F06AC",
  edge = "#030164",
  ribbon = "",
  width = 250,
  height = 375,
  depth = 56,
  spin = true,
  className = "",
}) {
  const bookRef = useRef(null);
  const s = useRef({ x: -14, y: -32, drag: false, lx: 0, ly: 0 });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    const tick = () => {
      const st = s.current;
      if (!st.drag && spin && !reduce) st.y += 0.25;
      if (bookRef.current)
        bookRef.current.style.transform = `rotateX(${st.x}deg) rotateY(${st.y}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spin]);

  const down = (e) => {
    const st = s.current;
    st.drag = true; st.lx = e.clientX; st.ly = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const st = s.current;
    if (!st.drag) return;
    st.y += (e.clientX - st.lx) * 0.5;
    st.x = Math.max(-60, Math.min(60, st.x - (e.clientY - st.ly) * 0.5));
    st.lx = e.clientX; st.ly = e.clientY;
  };
  const up = () => (s.current.drag = false);

  return (
    <div
      className={`b3d ${className}`}
      style={{ "--w": `${width}px`, "--h": `${height}px`, "--d": `${depth}px`, "--cover": color, "--edge": edge, ...(ribbon && { "--ribbon": ribbon }) }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      role="img" aria-label="3D book. Drag to rotate."
    >
      <div className="b3d-book" ref={bookRef}>
        <div className="b3d-f b3d-front" style={cover ? { backgroundImage: `url(${cover})` } : undefined}>
          {!cover && <div className="b3d-placeholder">Your cover goes here</div>}
        </div>
        <div className="b3d-f b3d-front-in" />
        <div className="b3d-f b3d-back" />
        <div className="b3d-f b3d-back-in" />
        {["fz", "bz"].map((z) => (
          <span key={z} style={{ display: "contents" }}>
            <div className={`b3d-f b3d-er ${z}`} />
            <div className={`b3d-f b3d-et ${z}`} />
            <div className={`b3d-f b3d-eb ${z}`} />
          </span>
        ))}
        <div className="b3d-f b3d-pr" /><div className="b3d-f b3d-pt" /><div className="b3d-f b3d-pb" />
        {[-2, -1, 0, 1, 2].map((n) => (
          <div key={n} className="b3d-f b3d-seg" style={{ "--n": n }} />
        ))}
        <div className="b3d-f b3d-ribbon" />
      </div>
      <div className="b3d-shadow" />
    </div>
  );
}