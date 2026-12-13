// components/SkeletonGrid.jsx
// Grey animated placeholder cards shown while the food list is loading.
function SkeletonGrid({ count = 6 }) {
  return (
    <div className="food-grid">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton skeleton-img"></div>
          <div className="skeleton-body">
            <div className="skeleton skeleton-line short"></div>
            <div className="skeleton skeleton-line mid"></div>
            <div className="skeleton skeleton-line"></div>
            <div className="skeleton skeleton-line btn-line"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default SkeletonGrid;
