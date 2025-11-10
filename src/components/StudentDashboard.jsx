import React, { useEffect, useState } from "react";


export default function StudentDashboard(){
  const [offerings, setOfferings] = useState([]);
  const [regs, setRegs] = useState([]);

  useEffect(()=> {
    try { setOfferings(JSON.parse(localStorage.getItem('offerings_v1') || '[]')); } catch(e){}
    try { setRegs(JSON.parse(localStorage.getItem('registrations_v1') || '[]')); } catch(e){}
  }, []);

  const myRegs = regs; // later filter by user.id if you implement per-user registrations

  return (
    <div>
      <h4>Available Offerings</h4>
      <div className="row g-3">
        {offerings.length === 0 && <div className="text-muted">No offerings available.</div>}
        {offerings.map(o => <div key={o.id} className="col-md-4"><div className="card p-3"><strong>{o.courseId}</strong><div>{o.startDate} — {o.endDate}</div></div></div>)}
      </div>

      <h4 className="mt-4">My Registrations</h4>
      <div className="card p-3">You have {myRegs.length} registrations.</div>
    </div>
  );
}
