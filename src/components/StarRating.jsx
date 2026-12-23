export default function StarRating({ value = 0, onChange }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((star) => {
        const className = star <= Math.round(value) ? "star filled" : "star";
        return onChange ? (
          <button key={star} type="button" className={className} aria-label={`${star} stars`} onClick={() => onChange(star)}>
            ★
          </button>
        ) : (
          <span key={star} className={className}>★</span>
        );
      })}
    </span>
  );
}