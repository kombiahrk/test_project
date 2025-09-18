import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useNavigate } from "react-router-dom"; // Import useNavigate

const TestResults = () => {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
    const fetchTestResults = async () => {
      if (!token) {
        setError("Authorization token not found. Please log in.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-test-results",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("API Response:", response.data);

        if (response.data && Array.isArray(response.data.answers)) {
          setTestResults(response.data.answers);
        } else {
          setTestResults([]);
          setError("Unexpected data format from the server.");
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching test results:", error);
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
        setLoading(false);
      }
    };

    fetchTestResults();
  }, [token]);

  // Function to handle back button click
  const handleBackClick = () => {
    navigate("/dashboard"); // Navigate to the dashboard route
  };

  return (
    <div className="container-fluid mt-2">
      {/* Test Results Table Section */}
      <div className="card mt-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Test Results</h4>
          <button className="btn btn-primary btn-sm" onClick={handleBackClick}>
            {" "}
            {/* Add onClick handler */}
            Back
          </button>
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading test results...</p>
            </p>
          ) : error ? (
            <div className="alert alert-danger text-center" role="alert">
              <strong>Error:</strong> {error}
            </div>
          ) : testResults.length === 0 ? (
            <div className="alert alert-info text-center" role="alert">
              No test results found.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table custom-table border">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Test Name</th>
                    <th>Test Date</th>
                    <th>Test Time</th>
                    <th>Time Taken</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {testResults.map((result, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{result.test_name}</td>
                      <td>{result.test_start_date || "N/A"}</td>
                      <td>{result.test_start_time || "N/A"}</td>
                      <td>
                        {result.time_taken
                          ? `${result.time_taken} min`
                          : "< 1 min"}
                      </td>
                      <td>
                        {result.score}/{result.total_score}
                      </td>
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

export default TestResults;
