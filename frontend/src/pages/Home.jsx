// pages/Home.jsx - the restaurant homepage
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import FoodCard from "../components/FoodCard";
import Loader from "../components/Loader";
import Message from "../components/Message";
import Reveal from "../components/Reveal";
import ReviewCard from "../components/ReviewCard";
import StarRating from "../components/StarRating";
import SkeletonGrid from "../components/SkeletonGrid";
import { RESTAURANT } from "../utils/restaurantInfo";

// Icons for the category cards (the categories themselves come from the database)
const categoryIcons = {
  Burgers: "🍔",
  Pizza: "🍕",
  "Fast Food": "🍟",
  BBQ: "🍢",
  Rice: "🍛",
  Drinks: "🥤",
  Desserts: "🍰",
};

const features = [
  { icon: "🥗", title: "Fresh Ingredients", text: "Bought fresh every morning" },
  { icon: "⚡", title: "Fast Delivery", text: "Hot food in 30–45 minutes" },
  { icon: "💵", title: "Cash on Delivery", text: "Pay when your food arrives" },
  { icon: "📍", title: "Live Tracking", text: "Follow your order step by step" },
];

const steps = [
  { icon: "📱", title: "Choose your food", text: "Browse the menu, search and add your favourite dishes to the cart." },
  { icon: "🧾", title: "Place your order", text: "Enter your address and confirm. Pay with cash when it arrives." },
  { icon: "🛵", title: "Track & enjoy", text: "Watch your order move from the kitchen to your door, then rate it!" },
];

const offers = [
  { tag: "Every day", title: "Free Delivery", text: "On all orders of Rs. 2,000 or more.", icon: "🚚" },
  { tag: "Family", title: "Family Deal", text: "Order 2 large pizzas and enjoy a dessert on us.", icon: "👨‍👩‍👧" },
  { tag: "Fri – Sun", title: "Weekend BBQ Night", text: "Fresh charcoal BBQ platters every weekend.", icon: "🔥" },
];

function Home() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviewData, setReviewData] = useState({ reviews: [], averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Load foods, categories and the latest reviews at the same time
    Promise.all([api.get("/foods"), api.get("/categories"), api.get("/reviews?limit=6")])
      .then(([foodsRes, categoriesRes, reviewsRes]) => {
        setFoods(foodsRes.data);
        setCategories(categoriesRes.data);
        setReviewData(reviewsRes.data);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // 8 dishes for the homepage: popular ones first, then the best rated
  const popularFoods = [...foods]
    .filter((food) => food.available)
    .sort((a, b) => Number(b.popular) - Number(a.popular) || b.averageRating - a.averageRating)
    .slice(0, 8);

  return (
    <div>
      {/* ===== Hero ===== */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <span className="hero-tag"><span className="dot"></span> Open now • Delivering hot food</span>
            <h1>
              Delicious food,<br />
              <span className="gradient-text">delivered to your door</span>
            </h1>
            <p>
              Burgers, pizzas, BBQ, biryani and more — cooked fresh by our chefs and
              delivered hot. Order online in just a few clicks.
            </p>
            <div className="hero-buttons">
              <Link to="/menu" className="btn btn-primary btn-lg">Order Now →</Link>
              <Link to="/about" className="btn btn-ghost btn-lg">Our Story</Link>
            </div>
            <div className="hero-stats">
              <div><strong>{foods.length || "20"}+</strong><span>Tasty dishes</span></div>
              <div>
                <strong>{reviewData.totalReviews > 0 ? `${reviewData.averageRating} ★` : "New"}</strong>
                <span>{reviewData.totalReviews} customer reviews</span>
              </div>
              <div><strong>30 min</strong><span>Average delivery</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <img
              className="hero-plate"
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&q=80&auto=format&fit=crop"
              alt="Fresh pizza"
            />
            <div className="float-card one">
              <span className="float-icon">🍔</span>
              <div><strong>Smash Burgers</strong>Juicy & fresh</div>
            </div>
            <div className="float-card two">
              <span className="float-icon">⭐</span>
              <div><strong>{reviewData.totalReviews > 0 ? `${reviewData.averageRating} / 5` : "Top rated"}</strong>Customer rating</div>
            </div>
            <div className="float-card three">
              <span className="float-icon">🛵</span>
              <div><strong>Fast delivery</strong>Live tracking</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Features strip ===== */}
      <div className="container">
        <div className="feature-strip">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 80}>
              <div className="feature-item">
                <span className="feature-icon">{f.icon}</span>
                <div><strong>{f.title}</strong><span>{f.text}</span></div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="container">
        <Message type="error">{error}</Message>
      </div>

      {/* ===== Introduction ===== */}
      <section className="section container intro">
        <Reveal className="intro-image">
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80&auto=format&fit=crop"
            alt="Inside Spice Garden restaurant"
          />
          <div className="intro-badge"><strong>10+</strong>Years of taste</div>
        </Reveal>
        <Reveal delay={120}>
          <span className="section-label" style={{ textAlign: "left" }}>About us</span>
          <h2 className="section-title left">Welcome to {RESTAURANT.name}</h2>
          <p>
            Since 2015, {RESTAURANT.name} has been serving fresh, tasty and affordable food.
            We use quality ingredients, cook every order fresh, and deliver it quickly to
            your home or office.
          </p>
          <ul className="intro-list">
            <li>Fresh ingredients every day</li>
            <li>Experienced chefs and hygienic kitchen</li>
            <li>Cash on Delivery with live order tracking</li>
          </ul>
          <Link to="/menu" className="btn btn-primary">Explore the Menu</Link>
        </Reveal>
      </section>

      {/* ===== Categories ===== */}
      <section className="section section-alt">
        <div className="container">
          <Reveal>
            <span className="section-label">Categories</span>
            <h2 className="section-title">What are you craving?</h2>
          </Reveal>
          {loading ? (
            <Loader />
          ) : (
            <div className="category-grid">
              {categories.map((cat, i) => (
                <Reveal key={cat._id} delay={i * 60}>
                  <Link to={`/menu?category=${cat._id}`} className="category-card">
                    <span className="category-icon">{categoryIcons[cat.name] || "🍽️"}</span>
                    <span>{cat.name}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== Popular dishes ===== */}
      <section className="section container">
        <Reveal>
          <span className="section-label">Customer favourites</span>
          <h2 className="section-title">Popular Dishes</h2>
        </Reveal>
        {loading ? (
          <SkeletonGrid count={3} />
        ) : popularFoods.length === 0 ? (
          <p className="empty-text">No popular dishes yet.</p>
        ) : (
          <div className="food-grid">
            {popularFoods.map((food, i) => (
              <FoodCard key={food._id} food={food} index={i} />
            ))}
          </div>
        )}
        <div className="center">
          <Link to="/menu" className="btn btn-outline">View Full Menu →</Link>
        </div>
      </section>

      {/* ===== How it works ===== */}
      <section className="section section-alt">
        <div className="container">
          <Reveal>
            <span className="section-label">Easy ordering</span>
            <h2 className="section-title">How it works</h2>
          </Reveal>
          <div className="steps-grid">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 120}>
                <div className="step-card">
                  <div className="step-icon">{step.icon}</div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Special offers ===== */}
      <section className="section section-dark">
        <div className="container">
          <Reveal>
            <span className="section-label">Deals</span>
            <h2 className="section-title">Special Offers</h2>
          </Reveal>
          <div className="offer-grid">
            {offers.map((offer, i) => (
              <Reveal key={offer.title} delay={i * 100}>
                <div className="offer-card">
                  <span className="offer-tag">{offer.tag}</span>
                  <div className="offer-icon" style={{ marginTop: 14 }}>{offer.icon}</div>
                  <h3>{offer.title}</h3>
                  <p>{offer.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Customer reviews (from the database) ===== */}
      <section className="section container">
        <Reveal>
          <span className="section-label">Reviews</span>
          <h2 className="section-title">What Our Customers Say</h2>
        </Reveal>
        {reviewData.totalReviews > 0 && (
          <Reveal>
            <div className="rating-summary">
              <span className="big-number">{reviewData.averageRating}</span>
              <StarRating rating={reviewData.averageRating} showNumber={false} />
              <span className="hint" style={{ margin: 0 }}>from {reviewData.totalReviews} verified orders</span>
            </div>
          </Reveal>
        )}
        {loading ? (
          <Loader />
        ) : reviewData.reviews.length === 0 ? (
          <p className="empty-text">No reviews yet. Order now and be the first to rate us!</p>
        ) : (
          <div className="testimonial-grid">
            {reviewData.reviews.map((review, i) => (
              <Reveal key={review._id} delay={(i % 3) * 100}>
                <ReviewCard review={review} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* ===== Contact strip ===== */}
      <section className="contact-strip">
        <div className="container contact-strip-inner">
          <div>
            <h3>Hungry? We're open now!</h3>
            <p>📍 {RESTAURANT.address} &nbsp;|&nbsp; 📞 {RESTAURANT.phone}</p>
          </div>
          <div className="hero-buttons" style={{ marginTop: 0 }}>
            <Link to="/menu" className="btn btn-light">Order Now</Link>
            <a href={RESTAURANT.phoneLink} className="btn btn-ghost">Call Us</a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
