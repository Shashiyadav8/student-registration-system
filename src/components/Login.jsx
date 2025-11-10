import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function RoleSwitcher() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (role) => {
    if (!email.trim() || !password.trim()) {
      alert("Please enter both email and password.");
      return;
    }
    login(role, email.split("@")[0], email);
    setEmail("");
    setPassword("");
  };

  return (
   
    <div
  style={{
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #e6f0ff 0%, #f2f7fe 100%)",
     }}
    >
      <div 
        className="card p-4 shadow-lg "
        style={{
          width: "100%",
          maxWidth: "450px",
          border: "none",
          borderRadius: "16px",
          background: "#ffffff",
        
        }}
      >
        {user ? (
          <div className="text-center">
            <h5 className="fw-semibold">{user.name}</h5>
            
          
          </div>
        ) : (
          <>
            <div className="mb-3">
              <label className="form-label text-secondary fw-semibold">
                Email / Username
              </label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter your email or username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  borderRadius: "8px",
                  borderColor: "#ced4da",
                }}
              />
            </div>

            <div className="mb-4">
              <label className="form-label text-secondary fw-semibold">
                Password
              </label>
              <input
                type="password"
                className="form-control form-control-lg"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  borderRadius: "8px",
                  borderColor: "#ced4da",
                }}
              />
            </div>

            <div className="d-flex gap-3">
              <button
                className="btn btn-primary w-50 py-2 fw-semibold"
                style={{
                  borderRadius: "8px",
                  boxShadow: "0 4px 10px rgba(0, 123, 255, 0.2)",
                }}
                onClick={() => handleLogin("admin")}
              >
                 Admin Login
              </button>

              <button
                className="btn btn-dark w-50 py-2 fw-semibold"
                style={{
                  borderRadius: "8px",
                  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
                }}
                onClick={() => handleLogin("student")}
              >
                 Student Login
              </button>
            </div>

            <div className="text-center mt-4">
              <small className="text-muted">
                For testing, you can use any username/password.
              </small>
            </div>
          </>
        )}
      </div>
      </div>
    
  );
}
