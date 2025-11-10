// src/components/Sidebar.jsx
import React from "react";
import { useAuth } from "../context/AuthContext";

/**
 * Sidebar Component
 * Props:
 *  - activeTab, onChange
 *  - role = "admin" | "student"
 *  - open (boolean) - whether sidebar is open on mobile
 *  - onClose () - called to close sidebar (mobile)
 */
export default function Sidebar({ activeTab, onChange, role = "admin", open = false, onClose = () => {} }) {
  const { user, logout } = useAuth();

  // Nav items per role
  const adminNav = [
    { key: "dashboard", label: "Dashboard"},
    { key: "courseTypes", label: "Course Types" },
    { key: "courses", label: "Courses"},
    { key: "offerings", label: "Offerings" },
    { key: "registrations", label: "Registrations" },
  ];

  const studentNav = [
    { key: "dashboard", label: "Dashboard" },
    { key: "offerings", label: "Available Offerings" },
    { key: "registrations", label: "My Registrations" },
    { key: "profile", label: "Profile" },
  ];

  const navItems = role === "student" ? studentNav : adminNav;

  const handleNav = (key) => {
    onChange(key);
    // close on mobile after click
    if (window.innerWidth < 992) onClose();
  };

  const handleLogout = () => {
    // Close sidebar on mobile and then logout
    try { onClose(); } catch {}
    logout();
  };

  return (
    <aside className={`app-sidebar ${open ? "open" : ""}`} aria-hidden={!open && window.innerWidth < 992}>
      <div className="sidebar-top d-flex align-items-center justify-content-between">
        <div className="brand d-flex align-items-center gap-2">
          <div className="brand-logo">👨‍🎓</div>
          <div>
            <div className="brand-title">STUDENTS REGISTRATIONS</div>
            <div className="brand-sub">{role === "admin" ? "Admin Panel" : "Student Panel"}</div>
            {user && <div className="small text-muted">{user.name}</div>}
          </div>
        </div>

        {/* visible only on mobile: close button */}
        <button
          className="btn btn-sm btn-outline-light d-lg-none"
          onClick={onClose}
          aria-label="Close menu"
        >
          ✖
        </button>
      </div>

      <nav className="sidebar-nav mt-3">
        <ul className="list-unstyled">
          {navItems.map((item) => (
            <li key={item.key} className={`nav-item ${activeTab === item.key ? "active" : ""}`}>
              <button type="button" className="nav-link" onClick={() => handleNav(item.key)}>
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer mt-auto d-flex flex-column gap-2">
        <small className="text-light">Logged in as <strong>{role === "admin" ? "Admin" : "Student"}</strong></small>

        <div className="d-flex gap-2">
          <button
            className="btn btn-sm btn-light w-100"
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
