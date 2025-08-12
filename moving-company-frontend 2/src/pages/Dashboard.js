import React, { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";

function Dashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [navigate]);

  if (!user) return <p>Loading...</p>;

  return (
    <div className="d-flex vh-100">
      <nav
        className="bg-dark text-white d-flex flex-column p-3"
        style={{ width: "250px" }}
      >
        <h3 className="mb-4 border-bottom pb-2">Dashboard</h3>
        <div className="mb-4">
          <p className="mb-1">Welcome,</p>
          <h5 className="fw-bold">{user.name}</h5>
          <small className="text-light-opacity-75">
            {user.isAdmin ? "Administrator" : "Valued Customer"}
          </small>
        </div>

        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link
              className="nav-link text-dark active"
              to="/quotes"
              style={{ borderRadius: "0.375rem", background: "yellow" }}
            >
              Quotes
            </Link>
          </li>
        </ul>

        <hr className="text-white-50" />
        <div>
          <button
            className="btn btn-outline-light w-100"
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      <main
        className="flex-grow-1 p-5 text-dark"
        style={{ backgroundColor: "#ACBFA4" }}
      >
        {user.isAdmin ? (
          <>
            <h2 className="mb-3">Admin Panel</h2>
            <p style={{ fontWeight: "700" }} className="lead">
              Welcome back,{" "}
              <strong style={{ color: "purple" }}>{user.name}</strong>! Here you
              can review all customer quotes, respond to requests, and manage
              the platform efficiently.
            </p>
          </>
        ) : (
          <>
            <h2 className="mb-3">Customer Dashboard</h2>
            <p style={{ fontWeight: "700" }} className="lead">
              Hello <strong style={{ color: "purple" }}>{user.name}</strong>,
              thank you for choosing us! You can submit a new moving quote,
              track your existing requests, and receive timely responses from
              our admin team.
            </p>
          </>
        )}
        <Outlet />
      </main>
    </div>
  );
}
export default Dashboard;
