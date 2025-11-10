// src/components/Profile.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    setPhone(user?.phone || "");
  }, [user]);

  const handleSave = (e) => {
    e?.preventDefault?.();
    if (!name.trim()) { setMessage("Name is required."); return; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMessage("Enter a valid email."); return; }
    updateUser({ name: name.trim(), email: email.trim(), phone: phone.trim() });
    setMessage("Profile saved.");
    setTimeout(()=>setMessage(""), 2500);
  };

  if (!user) return <div className="card p-3">Please login to view profile.</div>;

  return (
    <div className="card p-3">
      <h4>My Profile</h4>
      <form onSubmit={handleSave} className="row g-2">
        <div className="col-md-6">
          <label className="form-label">Name</label>
          <input className="form-control" value={name} onChange={(e)=>setName(e.target.value)} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Email</label>
          <input className="form-control" value={email} onChange={(e)=>setEmail(e.target.value)} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Phone</label>
          <input className="form-control" value={phone} onChange={(e)=>setPhone(e.target.value)} />
        </div>

        <div className="col-12 d-flex gap-2 mt-2">
          <button type="submit" className="btn btn-primary">Save Profile</button>
          <button type="button" className="btn btn-outline-secondary" onClick={()=>{
            setName(user?.name||""); setEmail(user?.email||""); setPhone(user?.phone||"");
          }}>Reset</button>
        </div>

        {message && <div className="col-12 mt-2"><div className="text-success">{message}</div></div>}
      </form>
    </div>
  );
}
