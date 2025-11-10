// src/components/Registrations.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const REG_KEY = "registrations_v1";
const OFFERINGS_KEY = "offerings_v1";
const COURSES_KEY = "courses_v1";
const CTYPES_KEY = "courseTypes_v1";

export default function Registrations({ prefillOffering = null }) {
  const { user } = useAuth();

  const [registrations, setRegistrations] = useState([]);
  const [offerings, setOfferings] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseTypes, setCourseTypes] = useState([]);

  // form
  const [offeringId, setOfferingId] = useState(prefillOffering || "");
  const [studentName, setStudentName] = useState(user?.name || "");
  const [studentEmail, setStudentEmail] = useState(user?.email || "");
  const [studentPhone, setStudentPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [filterCourse, setFilterCourse] = useState("");
  const [filterCourseType, setFilterCourseType] = useState("");
  const [filterOffering, setFilterOffering] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    try { setRegistrations(JSON.parse(localStorage.getItem(REG_KEY) || "[]")); } catch(e){}
    try { setOfferings(JSON.parse(localStorage.getItem(OFFERINGS_KEY) || "[]")); } catch(e){}
    try { setCourses(JSON.parse(localStorage.getItem(COURSES_KEY) || "[]")); } catch(e){}
    try { setCourseTypes(JSON.parse(localStorage.getItem(CTYPES_KEY) || "[]")); } catch(e){}
  }, []);

  useEffect(() => {
    setOfferingId(prefillOffering || offeringId);
    // prefill name/email with latest user data
    setStudentName(user?.name || "");
    setStudentEmail(user?.email || "");
    setStudentPhone(user?.phone || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, prefillOffering]);

  useEffect(() => {
    try { localStorage.setItem(REG_KEY, JSON.stringify(registrations)); } catch(e){}
  }, [registrations]);

  const findOffering = id => offerings.find(o => o.id === id) || null;
  const findCourse = id => courses.find(c => c.id === id) || null;
  const findCourseType = id => courseTypes.find(ct => ct.id === id) || null;

  const regsByOffering = useMemo(() => {
    const map = {};
    registrations.forEach(r => { if(!map[r.offeringId]) map[r.offeringId] = 0; map[r.offeringId]++; });
    return map;
  }, [registrations]);

  const remainingSeats = (offering) => {
    if (!offering) return null;
    if (offering.seats === null || offering.seats === undefined) return null;
    const used = regsByOffering[offering.id] || 0;
    return Math.max(0, offering.seats - used);
  };

  const isEmailValid = em => !!em && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
  const isPhoneValid = ph => { const digits = ph.replace(/\D/g,""); return digits.length >= 7 && digits.length <= 15; };

  const resetForm = () => {
    setOfferingId("");
    setStudentName(user?.name || "");
    setStudentEmail(user?.email || "");
    setStudentPhone(user?.phone || "");
    setNotes("");
    setError("");
    setEditingId(null);
  };

  const validate = () => {
    if (!offeringId) return "Please select an offering.";
    const offering = findOffering(offeringId);
    if (!offering) return "Selected offering not found.";
    const remaining = remainingSeats(offering);
    if (remaining !== null && remaining <= 0 && !editingId) return "No seats available for this offering.";
    if (!studentName.trim()) return "Student name is required.";
    if (!isEmailValid(studentEmail.trim())) return "Please enter a valid email address.";
    if (!isPhoneValid(studentPhone.trim())) return "Please enter a valid phone number (7–15 digits).";
    return null;
  };

  const handleAdd = (e) => {
    e?.preventDefault?.();
    const v = validate(); if (v) { setError(v); return; }
    const newR = {
      id: uid(),
      offeringId,
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim(),
      studentPhone: studentPhone.trim(),
      notes: notes.trim() || null,
      userId: user?.id || null,
      createdAt: new Date().toISOString()
    };
    setRegistrations(prev => [newR, ...prev]);
    resetForm();
  };

  const startEdit = (r) => {
    setEditingId(r.id);
    setOfferingId(r.offeringId);
    setStudentName(r.studentName);
    setStudentEmail(r.studentEmail);
    setStudentPhone(r.studentPhone);
    setNotes(r.notes || "");
    setError("");
  };

  const saveEdit = (e) => {
    e?.preventDefault?.();
    const v = validate(); if (v) { setError(v); return; }
    setRegistrations(prev => prev.map(r => r.id === editingId ? {
      ...r,
      offeringId,
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim(),
      studentPhone: studentPhone.trim(),
      notes: notes.trim() || null
    } : r));
    resetForm();
  };

  const handleDelete = id => {
    if (!window.confirm("Delete this registration?")) return;
    setRegistrations(prev => prev.filter(r => r.id !== id));
  };

  // Filters: if student logged in, show only their registrations
  const visibleRegs = registrations.filter(r => {
    if (user?.role === "student") {
      if (r.userId !== user.id) return false;
    }
    // general filters & search
    const off = findOffering(r.offeringId);
    const course = off ? findCourse(off.courseId) : null;
    const ctype = off ? findCourseType(off.courseTypeId) : null;

    if (filterCourse && (!course || course.id !== filterCourse)) return false;
    if (filterCourseType && (!ctype || ctype.id !== filterCourseType)) return false;
    if (filterOffering && r.offeringId !== filterOffering) return false;

    if (search) {
      const q = search.trim().toLowerCase();
      const hay = `${r.studentName} ${r.studentEmail} ${r.studentPhone} ${course?.name || ""} ${ctype?.name || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const fmtDate = d => d ? new Date(d).toLocaleDateString() : "—";

  return (
    <div className="card p-3">
      <h3 className="mb-3">Student Registrations</h3>

      <form onSubmit={editingId ? saveEdit : handleAdd} className="row g-2 align-items-end">
        <div className="col-md-4">
          <label className="form-label">Offering</label>
          <select className="form-select" value={offeringId} onChange={(e)=>{ setOfferingId(e.target.value); setError(""); }}>
            <option value="">-- Select Offering --</option>
            {offerings.map(o => {
              const course = findCourse(o.courseId);
              const ctype = findCourseType(o.courseTypeId);
              const rem = remainingSeats(o);
              return (
                <option key={o.id} value={o.id} disabled={rem !== null && rem <= 0 && !editingId}>
                  {course?.name || "Unknown"} {course?.code ? `(${course.code})` : ""} — {ctype?.name || ""}{rem !== null ? ` — ${rem} seats left` : ""}
                </option>
              );
            })}
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label">Student Name</label>
          <input className="form-control" value={studentName} onChange={(e)=>{ setStudentName(e.target.value); setError(""); }} placeholder="Full name" />
        </div>

        <div className="col-md-3">
          <label className="form-label">Email</label>
          <input className="form-control" value={studentEmail} onChange={(e)=>{ setStudentEmail(e.target.value); setError(""); }} placeholder="email@example.com" />
        </div>

        <div className="col-md-2">
          <label className="form-label">Phone</label>
          <input className="form-control" value={studentPhone} onChange={(e)=>{ setStudentPhone(e.target.value); setError(""); }} placeholder="digits only or +91..." />
        </div>

        <div className="col-12">
          <label className="form-label">Notes (optional)</label>
          <textarea className="form-control" rows="2" value={notes} onChange={(e)=>{ setNotes(e.target.value); setError(""); }} />
        </div>

        <div className="col-md-2 d-grid">
          <button type="submit" className={`btn ${editingId ? "btn-success" : "btn-primary"}`}>{editingId ? "Save" : "Register"}</button>
        </div>
        <div className="col-md-10 d-flex align-items-center">
          {editingId && <button type="button" className="btn btn-outline-secondary me-2" onClick={resetForm}>Cancel Edit</button>}
          <div className="text-muted small">Registrations are kept in localStorage (key: {REG_KEY}).</div>
        </div>

        {error && <div className="col-12"><div className="text-danger mt-1">{error}</div></div>}
      </form>

      {/* Filters & table same as before but using visibleRegs */}
      <div className="row g-2 align-items-center mt-3">
        <div className="col-md-3">
          <select className="form-select" value={filterCourse} onChange={(e)=>{ setFilterCourse(e.target.value); }}>
            <option value="">All Courses</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.name}{c.code ? ` (${c.code})` : ""}</option>)}
          </select>
        </div>

        <div className="col-md-3">
          <select className="form-select" value={filterCourseType} onChange={(e)=>{ setFilterCourseType(e.target.value); }}>
            <option value="">All Course Types</option>
            {courseTypes.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}
          </select>
        </div>

        <div className="col-md-3">
          <select className="form-select" value={filterOffering} onChange={(e)=>{ setFilterOffering(e.target.value); }}>
            <option value="">All Offerings</option>
            {offerings
              .filter(o => {
                if (filterCourse && o.courseId !== filterCourse) return false;
                if (filterCourseType && o.courseTypeId !== filterCourseType) return false;
                return true;
              })
              .map(o => {
                const course = findCourse(o.courseId);
                const ctype = findCourseType(o.courseTypeId);
                return <option key={o.id} value={o.id}>{course?.name || "Unknown"} — {ctype?.name || "Unknown"}</option>;
              })}
          </select>
        </div>

        <div className="col-md-3 d-flex gap-2">
          <input className="form-control" placeholder="Search name / email / phone" value={search} onChange={(e)=>setSearch(e.target.value)} />
          <button className="btn btn-outline-secondary" onClick={()=>{ setFilterCourse(""); setFilterCourseType(""); setFilterOffering(""); setSearch(""); }}>Clear</button>
        </div>
      </div>

      <div className="table-responsive mt-3">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th>Student</th>
              <th>Contact</th>
              <th>Offering</th>
              <th>Course Type</th>
              <th>Registered</th>
              <th style={{width: 140}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleRegs.length === 0 ? (
              <tr><td colSpan="6" className="text-muted">No registrations found.</td></tr>
            ) : visibleRegs.map(r => {
              const off = findOffering(r.offeringId);
              const course = off ? findCourse(off.courseId) : null;
              const ctype = off ? findCourseType(off.courseTypeId) : null;
              const rem = off ? remainingSeats(off) : null;
              return (
                <tr key={r.id}>
                  <td><div><strong>{r.studentName}</strong></div>{r.notes && <div className="small text-muted">{r.notes}</div>}</td>
                  <td><div>{r.studentEmail}</div><div className="small text-muted">{r.studentPhone}</div></td>
                  <td><div>{course?.name || "Unknown Course"}</div>{off && <div className="small text-muted">{fmtDate(off.startDate)} — {fmtDate(off.endDate)}</div>}</td>
                  <td>{ctype?.name || "Unknown Type"}</td>
                  <td><small className="text-muted">{new Date(r.createdAt).toLocaleString()}</small>{rem !== null && <div className="small text-muted">Seats left: {rem}</div>}</td>
                  <td>
                    <div className="d-flex gap-2">
                      {/* Students can edit their own registration; admins can edit any */}
                      { (user?.role === "admin" || r.userId === user?.id) && <button className="btn btn-sm btn-outline-primary" onClick={()=>startEdit(r)}>Edit</button>}
                      { (user?.role === "admin" || r.userId === user?.id) && <button className="btn btn-sm btn-outline-danger" onClick={()=>handleDelete(r.id)}>Delete</button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
