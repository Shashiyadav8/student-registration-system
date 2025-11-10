import React, { useEffect, useState } from "react";


const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const LOCAL_KEY = "courses_v1";

export default function Courses({ onSelectCourse }) {
 
  const [courses, setCourses] = useState([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState(""); 
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingCode, setEditingCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) setCourses(JSON.parse(raw));
    } catch (e) {
      console.error("Failed to load courses", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(courses));
    } catch (e) {
      console.error("Failed to save courses", e);
    }
  }, [courses]);

  const resetForm = () => {
    setName("");
    setCode("");
    setError("");
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const n = name.trim();
    const c = code.trim();
    if (!n) {
      setError("Course name cannot be empty.");
      return;
    }
   
    if (courses.some(x => x.name.toLowerCase() === n.toLowerCase())) {
      setError("A course with this name already exists.");
      return;
    }
    if (c && courses.some(x => x.code && x.code.toLowerCase() === c.toLowerCase())) {
      setError("A course with this code already exists.");
      return;
    }
    const newCourse = { id: uid(), name: n, code: c || null, createdAt: new Date().toISOString() };
    setCourses(prev => [newCourse, ...prev]);
    resetForm();
  };

  const startEdit = (course) => {
    setEditingId(course.id);
    setEditingName(course.name);
    setEditingCode(course.code || "");
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName("");
    setEditingCode("");
    setError("");
  };

  const saveEdit = (e) => {
    e.preventDefault();
    const n = editingName.trim();
    const c = editingCode.trim();
    if (!n) {
      setError("Course name cannot be empty.");
      return;
    }
    if (courses.some(x => x.name.toLowerCase() === n.toLowerCase() && x.id !== editingId)) {
      setError("Another course with this name already exists.");
      return;
    }
    if (c && courses.some(x => x.code && x.code.toLowerCase() === c.toLowerCase() && x.id !== editingId)) {
      setError("Another course with this code already exists.");
      return;
    }
    setCourses(prev => prev.map(x => x.id === editingId ? {...x, name: n, code: c || null } : x));
    cancelEdit();
  };

  const handleDelete = (id) => {
    const will = window.confirm("Delete this course? This will remove it from course listings.");
    if (!will) return;
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="courses-wrapper card p-3">
      <h3 className="mb-3">Courses</h3>

      {/* Add form */}
      <form className="row g-2 align-items-end" onSubmit={handleAdd}>
        <div className="col-md-6">
          <label className="form-label">Course Name</label>
          <input
            className="form-control"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            placeholder="e.g., Diploma in Drone Ops"
            aria-label="Course name"
          />
        </div>

        <div className="col-md-3">
          <label className="form-label">Course Code (optional)</label>
          <input
            className="form-control"
            value={code}
            onChange={(e) => { setCode(e.target.value); setError(""); }}
            placeholder="ex: DDO-101"
            aria-label="Course code"
          />
        </div>

        <div className="col-md-3 d-grid">
          <button type="submit" className="btn btn-primary">Add Course</button>
        </div>

        {error && <div className="col-12"><div className="text-danger mt-1">{error}</div></div>}
      </form>

      {/* List */}
      <div className="mt-4">
        {courses.length === 0 ? (
          <div className="text-muted">No courses yet. Add a course above.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Code</th>
                  <th>Created</th>
                  <th style={{width: 180}}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map(course => (
                  <tr key={course.id}>
                    <td style={{minWidth: 180}}>
                      {editingId === course.id ? (
                        <input
                          className="form-control form-control-sm"
                          value={editingName}
                          onChange={(e) => { setEditingName(e.target.value); setError(""); }}
                        />
                      ) : (
                        <strong>{course.name}</strong>
                      )}
                    </td>
                    <td>
                      {editingId === course.id ? (
                        <input
                          className="form-control form-control-sm"
                          value={editingCode}
                          onChange={(e) => { setEditingCode(e.target.value); setError(""); }}
                        />
                      ) : (
                        course.code || <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <small className="text-muted">{new Date(course.createdAt).toLocaleString()}</small>
                    </td>
                    <td>
                      {editingId === course.id ? (
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm btn-success" onClick={saveEdit}>Save</button>
                          <button className="btn btn-sm btn-secondary" onClick={cancelEdit}>Cancel</button>
                        </div>
                      ) : (
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => startEdit(course)}>Edit</button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(course.id)}>Delete</button>
                          
                          {typeof onSelectCourse === "function" && (
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => onSelectCourse(course)}>Select</button>
                          )}
                        </div>
                      )}
                      {editingId === course.id && error && <div className="text-danger mt-1">{error}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
