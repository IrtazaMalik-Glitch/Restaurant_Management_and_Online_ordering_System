// components/StarRating.jsx - shows a rating as stars, e.g. ★★★★☆ 4.3 (12)
function StarRating({ rating, count, showNumber = true }) {
  const rounded = Math.round(rating); // 4.3 -> 4 filled stars

  return (
    <span className="star-rating" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rounded ? "" : "empty"}>★</span>
      ))}
      {showNumber && <span className="rating-number">{Number(rating).toFixed(1)}</span>}
      {count !== undefined && <span className="rating-count">({count})</span>}
    </span>
  );
}

export default StarRating;
