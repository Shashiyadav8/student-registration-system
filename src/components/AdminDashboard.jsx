import React, { useEffect, useState } from "react";

function count(key){ try { const a = JSON.parse(localStorage.getItem(key) || "[]"); return a.length; } catch(e){ return 0; } }

export default function AdminDashboard(){
  const [stats, setStats] = useState({ courses:0, types:0, offerings:0, regs:0 });

  useEffect(()=> {
    setStats({
      courses: count("courses_v1"),
      types: count("courseTypes_v1"),
      offerings: count("offerings_v1"),
      regs: count("registrations_v1"),
    });
  }, []);

  return (
    <div>
      <div className="row g-3">
        <div className="col-md-3"><div className="stat-card p-3"><div className="stat-title">Courses</div><div className="stat-value">{stats.courses}</div></div></div>
        <div className="col-md-3"><div className="stat-card p-3"><div className="stat-title">Course Types</div><div className="stat-value">{stats.types}</div></div></div>
        <div className="col-md-3"><div className="stat-card p-3"><div className="stat-title">Offerings</div><div className="stat-value">{stats.offerings}</div></div></div>
        <div className="col-md-3"><div className="stat-card p-3"><div className="stat-title">Registrations</div><div className="stat-value">{stats.regs}</div></div></div>
      </div>
      <div className="mt-3">
        <h5>Quick management</h5>
        <div className="row g-3">
          <div className="col-md-6"><div className="card p-3">Manage content from the left menu.</div></div>
          <div className="col-md-6"><div className="card p-3">Export or manage users.</div></div>
        </div>
      </div>
    </div>
  );
}
