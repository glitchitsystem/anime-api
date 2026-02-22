import { useState, useEffect } from "react";
import "./App.css";

const API = "/anime";

const STATUSES = ["watching", "completed", "plan-to-watch", "dropped"];

const STATUS_LABEL = {
  watching: "Watching",
  completed: "Completed",
  "plan-to-watch": "Plan to Watch",
  dropped: "Dropped",
};

const STATUS_COLOR = {
  watching: "#3b82f6",
  completed: "#22c55e",
  "plan-to-watch": "#a855f7",
  dropped: "#ef4444",
};

const defaultForm = {
  title: "",
  genre: "",
  rating: "",
  status: "plan-to-watch",
  notes: "",
};

export default function App() {
  const [animeList, setAnimeList] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    fetchAnime();
  }, []);

  async function fetchAnime() {
    try {
      const res = await fetch(API);
      const data = await res.json();
      setAnimeList(data);
    } catch {
      setError(
        "Could not connect to the API. Make sure the server is running on port 3001.",
      );
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }
    setLoading(true);
    try {
      const method = editId ? "PUT" : "POST";
      const url = editId ? `${API}/${editId}` : API;
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          rating: form.rating === "" ? null : Number(form.rating),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      await fetchAnime();
      setForm(defaultForm);
      setEditId(null);
    } catch {
      setError("Request failed. Is the API running?");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(entry) {
    setEditId(entry.id);
    setForm({
      title: entry.title,
      genre: entry.genre,
      rating: entry.rating ?? "",
      status: entry.status,
      notes: entry.notes,
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditId(null);
    setForm(defaultForm);
    setError("");
  }

  async function handleDelete(id) {
    if (!confirm("Delete this anime?")) return;
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      setAnimeList((prev) => prev.filter((a) => a.id !== id));
      if (editId === id) cancelEdit();
    } catch {
      setError("Failed to delete.");
    }
  }

  const filtered =
    filterStatus === "all"
      ? animeList
      : animeList.filter((a) => a.status === filterStatus);

  return (
    <div className="app">
      <header>
        <h1>My Anime List</h1>
        <p className="subtitle">
          Track what you're watching, completed, and planning.
        </p>
      </header>

      <section className="form-section">
        <h2>{editId ? "Edit Anime" : "Add Anime"}</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit} className="anime-form">
          <div className="form-row">
            <label>
              Title <span className="required">*</span>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Naruto"
                required
              />
            </label>
            <label>
              Genre
              <input
                name="genre"
                value={form.genre}
                onChange={handleChange}
                placeholder="e.g. Action, Shonen"
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Rating (1–10)
              <input
                name="rating"
                type="number"
                min="1"
                max="10"
                value={form.rating}
                onChange={handleChange}
                placeholder="1–10"
              />
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Notes
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Optional notes..."
              rows={2}
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Saving..." : editId ? "Update" : "Add Anime"}
            </button>
            {editId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="list-section">
        <div className="list-header">
          <h2>
            Anime List <span className="count">({filtered.length})</span>
          </h2>
          <div className="filter-bar">
            <span>Filter:</span>
            <button
              className={
                filterStatus === "all" ? "filter-btn active" : "filter-btn"
              }
              onClick={() => setFilterStatus("all")}
            >
              All
            </button>
            {STATUSES.map((s) => (
              <button
                key={s}
                className={
                  filterStatus === s ? "filter-btn active" : "filter-btn"
                }
                style={
                  filterStatus === s ? { backgroundColor: STATUS_COLOR[s] } : {}
                }
                onClick={() => setFilterStatus(s)}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="empty">No anime found. Add one above!</p>
        ) : (
          <div className="anime-grid">
            {filtered.map((a) => (
              <div
                key={a.id}
                className={`anime-card ${editId === a.id ? "editing" : ""}`}
              >
                <div className="card-header">
                  <h3 className="anime-title">{a.title}</h3>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: STATUS_COLOR[a.status] }}
                  >
                    {STATUS_LABEL[a.status]}
                  </span>
                </div>
                {a.genre && <p className="anime-genre">{a.genre}</p>}
                {a.rating && (
                  <p className="anime-rating">
                    {"★".repeat(Math.round(a.rating / 2))}
                    {"☆".repeat(5 - Math.round(a.rating / 2))}
                    <span className="rating-number"> {a.rating}/10</span>
                  </p>
                )}
                {a.notes && <p className="anime-notes">{a.notes}</p>}
                <div className="card-actions">
                  <button className="btn-edit" onClick={() => startEdit(a)}>
                    Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(a.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
