import "./EmptyCart.css";

export default function EmptyCart(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="190 90 330 350"
      role="img"
      aria-label="Sad empty shopping cart"
      {...props}
    >
      {/* shadow */}
      <ellipse className="ec-shadow ec-box" cx="370" cy="430" rx="82" ry="11" fill="#000" fillOpacity=".08" />

      {/* sparkles */}
      <g fill="none" stroke="#999" strokeWidth="3">
        <circle className="ec-twinkle ec-box ec-d1" cx="325" cy="105" r="6" />
        <circle className="ec-twinkle ec-box ec-d3" cx="453" cy="164" r="6" stroke="#bbb" />
        <circle className="ec-twinkle ec-box ec-d2" cx="231" cy="191" r="5" />
      </g>
      <g stroke="#ccc" strokeWidth="3" strokeLinecap="round">
        <path className="ec-twinkle ec-box ec-d4" d="M422 111v10M417 116h10" />
        <path className="ec-twinkle ec-box ec-d5" d="M296 153v9M291.5 157.5h9" />
        <path className="ec-twinkle ec-box ec-d2" d="M493 198v13M486.5 204.5h13" strokeWidth="4" />
      </g>

      {/* cart */}
      <g className="ec-float">
        {/* handle */}
        <path className="ec-outline" d="M268 218 L236 150 L206 150" fill="none" />

        {/* wheel stems */}
        <path className="ec-outline" d="M330 345v8M412 345v8" fill="none" />

        {/* wheels */}
        <circle className="ec-outline" cx="330" cy="364" r="12" fill="#1c1c1c" />
        <circle className="ec-outline" cx="412" cy="364" r="12" fill="#1c1c1c" />
        <path className="ec-spin ec-spin-left" d="M330 357v14" stroke="#f7f7f7" strokeWidth="3" strokeLinecap="round" />
        <path className="ec-spin ec-spin-right" d="M412 357v14" stroke="#f7f7f7" strokeWidth="3" strokeLinecap="round" />

        {/* basket body */}
        <path className="ec-outline" d="M276 239 H462 L443 330 Q440 345 425 345 H313 Q298 345 295 330 Z" fill="#f7f7f7" />
        <path d="M279 243 H300 L309 338 Q300 340 297 330 Z" fill="#e6e8e7" />

        {/* rim */}
        <rect className="ec-outline" x="258" y="205" width="224" height="36" rx="10" fill="#e74c3c" />
        <rect x="262" y="209" width="12" height="28" rx="6" fill="#c0392b" />

        {/* rivets */}
        <circle cx="278" cy="224" r="7" fill="#1c1c1c" />
        <circle cx="458" cy="224" r="7" fill="#1c1c1c" />

        {/* face */}
        <circle className="ec-eye ec-box" cx="327" cy="285" r="8" fill="#1c1c1c" />
        <circle className="ec-eye ec-box" cx="408" cy="285" r="8" fill="#1c1c1c" />
        <path d="M352 321 Q368 311 385 321" fill="none" stroke="#1c1c1c" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}