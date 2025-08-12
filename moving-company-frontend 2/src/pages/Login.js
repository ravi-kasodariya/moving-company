import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer"); // default role
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:3001/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          isAdmin: role === "admin",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("Login successful!");
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data));

        // Redirect to dashboard after login
        navigate("/dashboard");
      } else {
        setMessage(data.message || "Login failed");
      }
    } catch (error) {
      setMessage("Error connecting to server");
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Login</h2>
      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleLogin} className="p-4 border rounded">
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {/* Role selection */}
          <div className="mb-3 mt-2 d-flex gap-5">
            <button
              type="button"
              className={`btn ${
                role === "customer" ? "btn-primary" : "btn-outline-primary"
              }`}
              onClick={() => setRole("customer")}
            >
              Customer
            </button>
            <button
              type="button"
              className={`btn px-4 ${
                role === "admin" ? "btn-danger" : "btn-outline-danger"
              }`}
              onClick={() => setRole("admin")}
            >
              Admin
            </button>
          </div>
        </div>
        <div className="d-flex  align-items-center gap-5">
          <button type="submit" className="btn btn-success px-4">
            Login
          </button>
          <p className="mt-3">
            Don't have an account?{" "}
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => navigate("/signup")}
            >
              Sign up
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}

export default Login;
