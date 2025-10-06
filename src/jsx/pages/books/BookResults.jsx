import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { useParams } from "react-router-dom";

const BookResults = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const { userId } = useParams(); // Get userId from route

  const navigate = useNavigate(); // Initialize useNavigate

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails from localStorage", e);
        return null;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    const fetchBooks = async () => {
      if (!token) {
        setError("Authorization token not found. Please log in.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // ✅ Fixed API call: token goes in headers, body is empty
        const response = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-book-results",
          { user_id: userId }, // Empty body
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.data.user) {
          setUser(response.data.user);
        }

        if (Array.isArray(response.data.book_answers)) {
          setBooks(response.data.book_answers);
        } else {
          console.error(
            "API did not return an array for book_answers:",
            response.data
          );
          setBooks([]);
          setError("Unexpected data format from the server.");
        }
      } catch (error) {
        console.error("Error fetching book results:", error);
        if (error.response) {
          setError(
            `Failed to fetch data: ${error.response.status} - ${
              error.response.data.message || "Server error"
            }`
          );
        } else if (error.request) {
          setError(
            "Failed to fetch data: No response from server. Check your network or API endpoint."
          );
        } else {
          setError("Failed to fetch data: An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [token]);

  // Function to handle back navigation
  const handleBackToDashboard = () => {
    navigate("/dashboard"); // Navigate to the dashboard path
  };

  return (
    <div className="container-fluid mt-4">
      <div className="row">
        {/* User Info Cards */}
        <div className="col-md-4 mb-3">
          <div
            className="card text-white"
            style={{ backgroundColor: "#4285f4", height: "100%" }}
          >
            <div className="card-body d-flex align-items-center justify-content-between">
              <i className="bi bi-person-circle fs-3 me-3"></i>
              <div className="text-end">
                <h4 className="text-white mb-0">
                  {user ? user.name : "Loading..."}
                </h4>
                <small className="text-light">Student Name</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div
            className="card text-white"
            style={{ backgroundColor: "#4285f4", height: "100%" }}
          >
            <div className="card-body d-flex align-items-center justify-content-between">
              <i className="bi bi-bar-chart-steps fs-3 me-3"></i>
              <div className="text-end">
                <h4 className="text-white mb-0">{user?.class || "Prodigy"}</h4>
                <small className="text-light">Present Callisto</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div
            className="card text-white"
            style={{ backgroundColor: "#4285f4", height: "100%" }}
          >
            <div className="card-body d-flex align-items-center justify-content-between">
              <i className="bi bi-geo-alt fs-3 me-3"></i>
              <div className="text-end">
                <h4 className="text-white mb-0">
                  {user?.branch || "Madambakkam"}
                </h4>
                <small className="text-light">Branch</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Book Results Table Section */}
      <div className="card mt-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Book Results</h5>
          <button
            className="btn btn-success btn-sm"
            onClick={handleBackToDashboard}
          >
            Back
          </button>
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading book results...</p>
            </p>
          ) : error ? (
            <div className="alert alert-danger text-center" role="alert">
              <strong>Error:</strong> {error}
            </div>
          ) : books.length === 0 ? (
            <div className="alert alert-info text-center" role="alert">
              No book results found.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table custom-table border">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Book Date</th>
                    <th>Score</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book, index) => (
                    <tr key={book.id || index}>
                      <td>{index + 1}</td>
                      <td>{book.book_name}</td>
                      <td>
                        {book.created_at
                          ? new Date(book.created_at).toLocaleDateString()
                          : "N/A"}
                      </td>
                      <td>{book.score}</td>
                      <td>{book.status_label || "No Status"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookResults;
