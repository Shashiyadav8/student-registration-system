// src/App.js
import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import RoleSwitcher from "./components/Login";

import CourseTypes from "./components/CourseTypes";
import Courses from "./components/Courses";
import CourseOfferings from "./components/CourseOfferings";
import Registrations from "./components/Registrations";
import Profile from "./components/Profile";

import AdminDashboard from "./components/AdminDashboard";
import StudentDashboard from "./components/StudentDashboard";

import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/global.css";

function AdminLayout({ activeTab, setActiveTab, onRequestRegister }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const title =
    activeTab === "dashboard" ? "Admin Dashboard" :
    activeTab === "courseTypes" ? "Course Types" :
    activeTab === "courses" ? "Courses" :
    activeTab === "offerings" ? "Course Offerings" :
    activeTab === "registrations" ? "Student Registrations" : "Admin";

  return (
    <div className="app-root">
      <Sidebar
        activeTab={activeTab}
        onChange={setActiveTab}
        role="admin"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div
        className={`mobile-overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden={!sidebarOpen}
      />

      <main className="app-main">
        <div className="container-fluid">
          {/* Topbar: NO RoleSwitcher / user card here */}
          <div className="topbar d-flex align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-sm btn-outline-secondary d-lg-none"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                ☰
              </button>

              <h1 className="h5 m-0">{title}</h1>
            </div>

            <div className="d-flex align-items-center gap-2">
              <input className="form-control form-control-sm search-input" placeholder="Quick search..." />
            </div>
          </div>

          <div className="content-area">
            {activeTab === "dashboard" && <AdminDashboard />}
            {activeTab === "courseTypes" && <CourseTypes />}
            {activeTab === "courses" && <Courses />}
            {activeTab === "offerings" && <CourseOfferings role="admin" onRequestRegister={onRequestRegister} />}
            {activeTab === "registrations" && <Registrations prefillOffering={null} />}
          </div>
        </div>
      </main>
    </div>
  );
}

function StudentLayout({ activeTab, setActiveTab, prefillOffering, onRequestRegister }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const title =
    activeTab === "dashboard" ? "Student Dashboard" :
    activeTab === "offerings" ? "Available Offerings" :
    activeTab === "registrations" ? "My Registrations" :
    activeTab === "profile" ? "My Profile" :
    "Student";

  return (
    <div className="app-root">
      <Sidebar
        activeTab={activeTab}
        onChange={setActiveTab}
        role="student"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div
        className={`mobile-overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden={!sidebarOpen}
      />

      <main className="app-main">
        <div className="container-fluid">
          {/* Topbar: NO RoleSwitcher / user card here */}
          <div className="topbar d-flex align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-sm btn-outline-secondary d-lg-none"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                ☰
              </button>

              <h1 className="h5 m-0">{title}</h1>
            </div>

            <div className="d-flex align-items-center gap-2">
              <input className="form-control form-control-sm search-input" placeholder="Search offerings..." />
            </div>
          </div>

          <div className="content-area">
            {activeTab === "dashboard" && <StudentDashboard />}
            {activeTab === "offerings" && <CourseOfferings role="student" onRequestRegister={onRequestRegister} />}
            {activeTab === "registrations" && <Registrations prefillOffering={prefillOffering} />}
            {activeTab === "profile" && <Profile />}
          </div>
        </div>
      </main>
    </div>
  );
}

function AppContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [prefillOffering, setPrefillOffering] = useState(null);

  const handleRequestRegister = (offeringId) => {
    setPrefillOffering(offeringId);
    setActiveTab("registrations");
  };

  if (!user) {
    // show RoleSwitcher (login UI) on landing page
    return (
      <div>
        <RoleSwitcher />
      </div>
    );
  }

  return user.role === "admin"
    ? <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab} onRequestRegister={handleRequestRegister} />
    : <StudentLayout activeTab={activeTab} setActiveTab={setActiveTab} prefillOffering={prefillOffering} onRequestRegister={handleRequestRegister} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
