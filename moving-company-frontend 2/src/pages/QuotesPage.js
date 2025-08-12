import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function QuotesPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // For customer new quote form
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");
  const [moveDate, setMoveDate] = useState("");
  const [vehicleType, setVehicleType] = useState("small"); // default

  // For admin reply form: track reply per quote ID
  const [replyTexts, setReplyTexts] = useState({});

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setMessage("Please login first");
          setLoading(false);
          return;
        }

        const res = await fetch("http://localhost:3001/api/auth/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          setMessage("Failed to load profile");
          setLoading(false);
          return;
        }

        const data = await res.json();
        setUser(data);
      } catch {
        setMessage("Error fetching profile");
      }
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const fetchQuotes = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      let url = "http://localhost:3001/api/quotes";

      if (user.isAdmin) {
        url += "/admin/all";
      }

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        setMessage("Failed to load quotes");
        setQuotes([]);
        setLoading(false);
        return;
      }

      const data = await res.json();
      setQuotes(data);
    } catch {
      setMessage("Error fetching quotes");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchQuotes();
  }, [user]);

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!pickupAddress || !dropAddress || !moveDate || !vehicleType) {
      setMessage("Please fill all fields.");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:3001/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          pickupAddress,
          dropAddress,
          moveDate,
          vehicleType,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        setMessage(err.message || "Failed to submit quote");
        return;
      }

      setPickupAddress("");
      setDropAddress("");
      setMoveDate("");
      setVehicleType("small");
      setMessage("Quote submitted successfully");
      fetchQuotes();
    } catch {
      setMessage("Error submitting quote");
    }
  };

  const handleReplyChange = (quoteId, value) => {
    setReplyTexts((prev) => ({ ...prev, [quoteId]: value }));
  };

  const handleSendReply = async (quoteId) => {
    const replyText = replyTexts[quoteId];
    if (!replyText || replyText.trim() === "") {
      setMessage("Reply cannot be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:3001/api/quotes/admin/respond/${quoteId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ responseText: replyText }),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        setMessage(err.message || "Failed to send reply");
        return;
      }

      setMessage("Reply sent");
      setReplyTexts((prev) => ({ ...prev, [quoteId]: "" }));
      fetchQuotes();
    } catch {
      setMessage("Error sending reply");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!user) return <p>{message || "No user logged in"}</p>;

  return (
    <div className='full-page-bg'>

    <div className="container">
      <button
        className="btn btn-secondary mb-4"
        onClick={() => navigate("/dashboard")}
      >
        &larr; Back to Dashboard
      </button>

      <div className="container mt-5">
        <h2 className="mb-3">Welcome, {user.name}!</h2>
        <h4 className="mb-4">{user.isAdmin ? "Admin Panel" : "Your Quotes"}</h4>

        {message && <div className="alert alert-warning">{message}</div>}

        {/* Customer quote form */}
        {!user.isAdmin && (
          <form
            onSubmit={handleSubmitQuote}
            className="mb-2 p-4 border rounded  full-form-bg"
          >
            <h5 className="mb-3">Submit a New Quote</h5>
            <div className="mb-3">
              <label htmlFor="pickup" className="form-label">
                Pickup Address
              </label>
              <input
                id="pickup"
                type="text"
                className="form-control"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                required
                placeholder="Enter pickup address"
              />
            </div>
            <div className="mb-3">
              <label htmlFor="drop" className="form-label">
                Drop Address
              </label>
              <input
                id="drop"
                type="text"
                className="form-control"
                value={dropAddress}
                onChange={(e) => setDropAddress(e.target.value)}
                required
                placeholder="Enter drop address"
              />
            </div>
            <div className="mb-3">
              <label htmlFor="moveDate" className="form-label">
                Move Date
              </label>
              <input
                id="moveDate"
                type="date"
                className="form-control"
                value={moveDate}
                onChange={(e) => setMoveDate(e.target.value)}
                required
              />
            </div>
            <div className="mb-4">
              <label htmlFor="vehicleType" className="form-label">
                Vehicle Type
              </label>
              <select
                id="vehicleType"
                className="form-select"
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                required
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary w-100">
              Submit Quote
            </button>
          </form>
        )}

        {/* Quotes list */}
        {quotes.length === 0 ? (
          <p className="text-muted">No quotes found.</p>
        ) : (
          <ul className="list-group ">
            {quotes.map((quote) => (
              <li
                key={quote._id}
                className="list-group-item mb-4 shadow-sm rounded quote-box"
              >
                <div className="d-flex justify-content-between mb-2 ">
                  <div>
                    <p className="mb-1">
                      <strong>Pickup:</strong> {quote.pickupAddress}
                    </p>
                    <p className="mb-1">
                      <strong>Drop:</strong> {quote.dropAddress}
                    </p>
                    <p className="mb-1">
                      <strong>Move Date:</strong>{" "}
                      {new Date(quote.moveDate).toLocaleDateString()}
                    </p>
                    <p className="mb-1">
                      <strong>Vehicle Type:</strong>{" "}
                      {quote.vehicleType.charAt(0).toUpperCase() +
                        quote.vehicleType.slice(1)}
                    </p>
                  </div>
                  {user.isAdmin && (
                    <div className="text-end">
                      <p className="mb-1">
                        <strong>User:</strong> {quote.user.name}
                      </p>
                      <p className="mb-1">
                        <strong>Email:</strong> {quote.user.email}
                      </p>
                    </div>
                  )}
                </div>

                <p className="mb-2">
                  <strong>Admin Response:</strong>{" "}
                  {quote.adminResponse ? (
                    <span className="text-success">{quote.adminResponse}</span>
                  ) : (
                    <span className="text-muted">
                      {user.isAdmin
                        ? "No response yet"
                        : "Waiting for response..."}
                    </span>
                  )}
                </p>

                {/* Admin reply form */}
                {user.isAdmin && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendReply(quote._id);
                    }}
                    className="d-flex flex-column"
                  >
                    <textarea
                      className="form-control mb-2"
                      rows={2}
                      placeholder="Write a reply..."
                      value={replyTexts[quote._id] || ""}
                      onChange={(e) =>
                        handleReplyChange(quote._id, e.target.value)
                      }
                    />
                    <button
                      type="submit"
                      className="btn btn-success align-self-end px-4"
                    >
                      Send Reply
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
    </div>
  );
}

export default QuotesPage;
