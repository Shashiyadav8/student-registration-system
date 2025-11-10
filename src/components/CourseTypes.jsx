import React, { useEffect, useState } from "react";


const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const LOCAL_KEY = "courseTypes_v1";

export default function CourseTypes() {
  const [courseTypes, setCourseTypes] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) setCourseTypes(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load course types", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(courseTypes));
    } catch (e) {
      console.error("Failed to save course types", e);
    }
  }, [courseTypes]);

  const resetForm = () => {
    setName("");
    setError("");
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Course type name cannot be empty.");
      return;
    }
    if (courseTypes.some(ct => ct.name.toLowerCase() === trimmed.toLowerCase())) {
      setError("A course type with this name already exists.");
      return;
    }
    const newCT = { id: uid(), name: trimmed, createdAt: new Date().toISOString() };
    setCourseTypes(prev => [newCT, ...prev]);
    resetForm();
  };

  const startEdit = (ct) => {
    setEditingId(ct.id);
    setEditingName(ct.name);
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName("");
    setError("");
  };

  const saveEdit = (e) => {
    e.preventDefault();
    const trimmed = editingName.trim();
    if (!trimmed) {
      setError("Course type name cannot be empty.");
      return;
    }
    if (courseTypes.some(ct => ct.name.toLowerCase() === trimmed.toLowerCase() && ct.id !== editingId)) {
      setError("Another course type with this name already exists.");
      return;
    }
    setCourseTypes(prev => prev.map(ct => ct.id === editingId ? {...ct, name: trimmed} : ct));
    setEditingId(null);
    setEditingName("");
    setError("");
  };

  const handleDelete = (id) => {
    const will = window.confirm("Delete this course type? This action cannot be undone.");
    if (!will) return;
    setCourseTypes(prev => prev.filter(ct => ct.id !== id));
  };

  return (
    <div className="ct-wrapper">
      <h2 className="ct-title">Course Types</h2>

      <form className="ct-form" onSubmit={handleAdd}>
        <label htmlFor="ct-name" className="ct-label">New course type</label>
        <div className="ct-input-row">
          <input
            id="ct-name"
            className="ct-input"
            placeholder="e.g., Individual, Group, Special"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            aria-label="New course type name"
          />
          <button type="submit" className="ct-btn">Add</button>
        </div>
        {error && !editingId && <div className="ct-error">{error}</div>}
      </form>

      <div className="ct-list">
        {courseTypes.length === 0 ? (
          <p className="ct-muted">No course types yet. Add one above.</p>
        ) : (
          <ul className="ct-ul">
            {courseTypes.map(ct => (
              <li key={ct.id} className="ct-item">
                {editingId === ct.id ? (
                  <form className="ct-edit-form" onSubmit={saveEdit}>
                    <input
                      className="ct-input"
                      value={editingName}
                      onChange={(e) => { setEditingName(e.target.value); setError(""); }}
                      aria-label="Edit course type name"
                    />
                    <div className="ct-item-actions">
                      <button type="submit" className="ct-btn small">Save</button>
                      <button type="button" className="ct-btn ghost small" onClick={cancelEdit}>Cancel</button>
                    </div>
                    {error && <div className="ct-error">{error}</div>}
                  </form>
                ) : (
                  <>
                    <span className="ct-name">{ct.name}</span>
                    <div className="ct-item-actions">
                      <button className="ct-btn ghost small" onClick={() => startEdit(ct)}>Edit</button>
                      <button className="ct-btn danger small" onClick={() => handleDelete(ct.id)}>Delete</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
