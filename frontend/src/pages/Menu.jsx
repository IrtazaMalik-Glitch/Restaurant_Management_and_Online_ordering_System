// pages/Menu.jsx - all food items with search and category filter
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import FoodCard from "../components/FoodCard";
import SkeletonGrid from "../components/SkeletonGrid";
import PageHeader from "../components/PageHeader";
import Message from "../components/Message";

function Menu() {
  // The selected category is kept in the URL (e.g. /menu?category=123),
  // so the category links on the homepage open the menu already filtered.
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";
  const [search, setSearch] = useState(""); // text typed in the search box

  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load categories once
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  // Load foods every time the search text or category changes
  useEffect(() => {
    // When the user types fast, an old request could finish after a newer one.
    // "ignore" makes sure we only show the result of the LATEST request.
    let ignore = false;
    setLoading(true);
    api
      .get("/foods", { params: { search, category: selectedCategory } })
      .then((res) => {
        if (ignore) return;
        setFoods(res.data);
        setError("");
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    // React runs this cleanup before the next request starts
    return () => {
      ignore = true;
    };
  }, [search, selectedCategory]);

  // Changes the selected category in the URL ("" means all categories)
  const selectCategory = (categoryId) => {
    setSearchParams(categoryId ? { category: categoryId } : {});
  };

  return (
    <div>
      <PageHeader label="Order online" title="Our Menu" subtitle="Choose from our delicious range of freshly prepared food." />
      <div className="container page">

      <div className="menu-toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search food by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="filter-buttons">
        <button
          className={selectedCategory === "" ? "filter-btn active" : "filter-btn"}
          onClick={() => selectCategory("")}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            className={selectedCategory === cat._id ? "filter-btn active" : "filter-btn"}
            onClick={() => selectCategory(cat._id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <Message type="error">{error}</Message>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : foods.length === 0 ? (
        <p className="empty-text">🔍 No food items found. Try another search or category.</p>
      ) : (
        <>
          <p className="result-count">Showing {foods.length} dish{foods.length === 1 ? "" : "es"}</p>
          <div className="food-grid">
            {foods.map((food, index) => (
              <FoodCard key={food._id} food={food} index={index} />
            ))}
          </div>
        </>
      )}
      </div>
    </div>
  );
}

export default Menu;
