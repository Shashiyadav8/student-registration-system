// src/components/CourseOfferings.jsx
import React, { useEffect, useState } from "react";

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const LOCAL_KEY = "offerings_v1";
const COURSES_KEY = "courses_v1";
const CTYPES_KEY = "courseTypes_v1";

/**
 * Props:
 *  - role: "admin" | "student" (default "admin")
 *  - onRequestRegister(offeringId) : optional callback invoked when student clicks Register
 */
export default function CourseOfferings({ role = "admin", onRequestRegister }) {
  const [offerings, setOfferings] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseTypes, setCourseTypes] = useState([]);

  // form fields (admin only)
  const [courseId, setCourseId] = useState("");
  const [courseTypeId, setCourseTypeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [fee, setFee] = useState("");
  const [seats, setSeats] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  // filters
  const [filterCourseType, setFilterCourseType] = useState("");
  const [search, setSearch] = useState("");

  // load initial data
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) setOfferings(JSON.parse(raw));
    } catch (e) { console.error("load offerings", e); }

    try {
      const cr = localStorage.getItem(COURSES_KEY);
      if (cr) setCourses(JSON.parse(cr));
    } catch (e) { console.error("load courses", e); }

    try {
      const ct = localStorage.getItem(CTYPES_KEY);
      if (ct) setCourseTypes(JSON.parse(ct));
    } catch (e) { console.error("load courseTypes", e); }
  }, []);

  // persist offerings only when this instance is admin (prevents students from accidentally writing)
  useEffect(() => {
    if (role === "admin") {
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(offerings));
      } catch (e) { console.error("save offerings", e); }
    }
  }, [offerings, role]);

  const getCourse = (id) => courses.find(c => c.id === id) || null;
  const getCourseType = (id) => courseTypes.find(ct => ct.id === id) || null;

  const resetForm = () => {
    setCourseId("");
    setCourseTypeId("");
    setStartDate("");
    setEndDate("");
    setFee("");
    setSeats("");
    setError("");
    setEditingId(null);
  };

  const validate = () => {
    if (!courseId) return "Select a course.";
    if (!courseTypeId) return "Select a course type.";
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) return "Start date cannot be after end date.";
    if (fee && isNaN(Number(fee))) return "Fee must be a number.";
    if (seats && (isNaN(Number(seats)) || Number(seats) < 0)) return "Seats must be non-negative.";
    return null;
  };

  const handleAdd = (e) => {
    e?.preventDefault?.();
    const err = validate();
    if (err) return setError(err);
    const newO = {
      id: uid(),
      courseId,
      courseTypeId,
      startDate: startDate || null,
      endDate: endDate || null,
      fee: fee ? Number(fee) : null,
      seats: seats ? Number(seats) : null,
      createdAt: new Date().toISOString(),
    };
    setOfferings(prev => [newO, ...prev]);
    resetForm();
  };

  const startEdit = (o) => {
    setEditingId(o.id);
    setCourseId(o.courseId);
    setCourseTypeId(o.courseTypeId);
    setStartDate(o.startDate || "");
    setEndDate(o.endDate || "");
    setFee(o.fee !== null && o.fee !== undefined ? String(o.fee) : "");
    setSeats(o.seats !== null && o.seats !== undefined ? String(o.seats) : "");
    setError("");
  };

  const saveEdit = (e) => {
    e?.preventDefault?.();
    const err = validate();
    if (err) return setError(err);
    setOfferings(prev => prev.map(o => o.id === editingId ? {
      ...o,
      courseId,
      courseTypeId,
      startDate: startDate || null,
      endDate: endDate || null,
      fee: fee ? Number(fee) : null,
      seats: seats ? Number(seats) : null,
    } : o));
    resetForm();
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this offering?")) return;
    setOfferings(prev => prev.filter(o => o.id !== id));
  };

  const filtered = offerings.filter(o => {
    const ct = getCourseType(o.courseTypeId);
    const cr = getCourse(o.courseId);
    if (filterCourseType && o.courseTypeId !== filterCourseType) return false;
    if (search) {
      const hay = `${cr?.name || ""} ${cr?.code || ""} ${ct?.name || ""}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  });

  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : "—");

  return (
    <div className="card p-3">
      <h3 className="mb-3">Course Offerings</h3>

      {/* Admin-only form */}
      {role === "admin" && (
        <form onSubmit={editingId ? saveEdit : handleAdd} className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label">Course</label>
            <select className="form-select" value={courseId} onChange={(e)=>setCourseId(e.target.value)}>
              <option value="">-- Select Course --</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Course Type</label>
            <select className="form-select" value={courseTypeId} onChange={(e)=>setCourseTypeId(e.target.value)}>
              <option value="">-- Select Type --</option>
              {courseTypes.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label">Start Date</label>
            <input className="form-control" type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} />
          </div>

          <div className="col-md-2">
            <label className="form-label">End Date</label>
            <input className="form-control" type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} />
          </div>

          <div className="col-md-1">
            <label className="form-label">Fee</label>
            <input className="form-control" type="number" value={fee} onChange={(e)=>setFee(e.target.value)} />
          </div>

          <div className="col-md-1">
            <label className="form-label">Seats</label>
            <input className="form-control" type="number" value={seats} onChange={(e)=>setSeats(e.target.value)} />
          </div>

          <div className="col-12 mt-2 d-flex gap-2">
            <button type="submit" className="btn btn-primary">{editingId ? "Save" : "Add Offering"}</button>
            {editingId && <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>}
          </div>

          {error && <div className="text-danger mt-1">{error}</div>}
        </form>
      )}

      {/* Filters */}
      <div className="row g-2 align-items-center mt-3">
        <div className="col-md-4">
          <select className="form-select" value={filterCourseType} onChange={(e)=>setFilterCourseType(e.target.value)}>
            <option value="">All Course Types</option>
            {courseTypes.map(ct => <option value={ct.id} key={ct.id}>{ct.name}</option>)}
          </select>
        </div>

        <div className="col-md-6">
          <input className="form-control" placeholder="Search by course/type/code..." value={search} onChange={(e)=>setSearch(e.target.value)} />
        </div>

        <div className="col-md-2">
          <button className="btn btn-outline-secondary w-100" onClick={()=>{ setSearch(""); setFilterCourseType(""); }}>Clear</button>
        </div>
      </div>

      {/* Offerings list */}
      <div className="table-responsive mt-3">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th>Course</th>
              <th>Type</th>
              <th>Dates</th>
              <th>Fee</th>
              <th>Seats</th>
              {role === "admin" ? <th>Actions</th> : <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={role === "admin" ? 6 : 6} className="text-muted">No offerings found.</td></tr>
            )}

            {filtered.map(o => {
              const c = getCourse(o.courseId);
              const t = getCourseType(o.courseTypeId);
              return (
                <tr key={o.id}>
                  <td><strong>{c?.name || "Unknown"}</strong>{c?.code ? <div className="small text-muted">{c.code}</div> : null}</td>
                  <td>{t?.name || "Unknown"}</td>
                  <td>{fmtDate(o.startDate)} — {fmtDate(o.endDate)}</td>
                  <td>{o.fee !== null && o.fee !== undefined ? `₹${o.fee}` : "—"}</td>
                  <td>{o.seats !== null && o.seats !== undefined ? o.seats : "—"}</td>

                  {role === "admin" ? (
                    <td>
                      <div className="d-flex gap-2">
                        <button className="btn btn-sm btn-outline-primary" onClick={()=>startEdit(o)}>Edit</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={()=>handleDelete(o.id)}>Delete</button>
                      </div>
                    </td>
                  ) : (
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            if (typeof onRequestRegister === "function") {
                              onRequestRegister(o.id);
                            } else {
                              // fallback: store prefill and navigate to registrations tab (best-effort)
                              localStorage.setItem("prefill_offering", o.id);
                              window.location.href = window.location.pathname + window.location.search + "#registrations";
                            }
                          }}
                        >
                          Register
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
