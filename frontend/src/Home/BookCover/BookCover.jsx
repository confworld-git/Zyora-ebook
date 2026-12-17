import "./BookCover.css";

const PAGE_BLOCKS = [
  { title: 45, lines: [92, 100, 96, 100, 74] },
  { title: 38, lines: [100, 90, 100, 96, 68] },
  { title: 50, lines: [96, 100, 88, 100, 100, 62] },
  { title: 42, lines: [100, 94, 100, 80] },
  { title: 46, lines: [90, 100, 96, 100, 70] },
  { title: 40, lines: [100, 92, 100, 100, 76] },
];

export default function BookCover({
  src,
  alt = "Book cover",
  placeholder = "linear-gradient(160deg,#2a2a35,#111)",
  width = 150,
  aspect = 1.49,
  rotate = 4,
  variant = "swing", // "swing" | "peek"
  openAngle, // defaults: swing 40, peek 16
  className = "",
  style,
}) {
  const angle = openAngle ?? (variant === "peek" ? 16 : 40);

  return (
    <div className={`book-stage book-stage--${variant} ${className}`.trim()}>
      <div
        className="book"
        style={{
          "--book-w": `${width}px`,
          "--book-h": `${Math.round(width * aspect)}px`,
          "--book-rotate": `${rotate}deg`,
          "--book-open": `${angle}deg`,
          ...style,
        }}
      >
        <div className="book-shadow" aria-hidden="true" />

        <div className="book-pages" aria-hidden="true">
          {PAGE_BLOCKS.map((block, i) => (
            <div className="book-pages__block" key={i}>
              <b style={{ width: `${block.title}%` }} />
              {block.lines.map((w, j) => (
                <i key={j} style={{ width: `${w}%` }} />
              ))}
            </div>
          ))}
        </div>

        <div
          className="book-cover"
          style={src ? undefined : { background: placeholder }}
        >
          {src && <img src={src} alt={alt} decoding="async" fetchPriority="high" loading="lazy" />}
        </div>
      </div>
    </div>
  );
}
