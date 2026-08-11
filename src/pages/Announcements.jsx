import { useState, useMemo } from "react";
import useFetch from "../hooks/useFetch";

const categoryColors = {
  Academics: "#6366f1",
  Placements: "#22c55e",
  General: "#f59e0b",
  Events: "#ec4899",
};

function Announcements() {
  const { data: announcements, loading, error } = useFetch("/data/announcements.json");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    if (!announcements) return ["All"];
    return ["All", ...new Set(announcements.map((a) => a.category))];
  }, [announcements]);

  const filtered = useMemo(() => {
    if (!announcements) return [];
    if (activeCategory === "All") return announcements;
    return announcements.filter((a) => a.category === activeCategory);
  }, [announcements, activeCategory]);

  return (
    <div className="announcements-page">
      <h1>Announcements</h1>

      <div className="chip-row">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`chip ${activeCategory === cat ? "chip-active" : ""}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && <p>Loading announcements...</p>}
      {error && <p className="alert alert-error">Failed to load: {error}</p>}

      <div className="announcement-list">
        {filtered.map((a) => (
          <div className="announcement-item" key={a.id}>
            <span
              className="category-dot"
              style={{ backgroundColor: categoryColors[a.category] || "#94a3b8" }}
            ></span>
            <div>
              <div className="announcement-top">
                <h3>{a.title}</h3>
                <span className="muted">{a.date}</span>
              </div>
              <p>{a.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Announcements;
