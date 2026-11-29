const CATEGORIES = [
  { key: "tops", label: "Tops", note: "Hoodies, crews, tees", photo: "tops-raglan", focus: "50% 45%" },
  { key: "bottoms", label: "Bottoms", note: "Cargos, denim, sweats", photo: "bottoms-carpenter", focus: "50% 55%" },
  { key: "outerwear", label: "Outerwear", note: "Bombers, varsity, coach", photo: "varsity-detail", focus: "50% 40%" },
];

export default function Categories() {
  return (
    <section className="section cat" id="shop">
      <div className="section-head">
        <div className="sec-title">
          <p className="sec-eyebrow">Shop by category</p>
          <h2>Find your basics</h2>
        </div>
      </div>
      <div className="cat-grid">
        {CATEGORIES.map((c, i) => (
          <a key={c.key} href="#new" className="cat-tile">
            <img src={`assets/photos/models/${c.photo}.webp`} alt="" loading="lazy" style={{ objectPosition: c.focus }} />
            <span className="cat-num">0{i + 1}</span>
            <span className="cat-text">
              <b>{c.label}</b>
              <small>{c.note}</small>
            </span>
            <span className="cat-go" aria-hidden="true">Shop →</span>
          </a>
        ))}
      </div>
    </section>
  );
}
