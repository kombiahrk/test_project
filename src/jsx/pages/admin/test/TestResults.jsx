import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useNavigate, useParams } from "react-router-dom";
import { API_URLS } from "../../../constant/Constants";

const TestResults = () => {
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { userId } = useParams(); // ✅ get userId from route
  const navigate = useNavigate();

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
        // ✅ Pass userId in POST body and headers separately
        const response = await axios.post(
          API_URLS.TEST_RESULTS,
          { user_id: userId },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.data && Array.isArray(response.data.merged_answers)) {
          setTestResults(response.data.merged_answers);
        } else {
          setTestResults([]);
          setError("No test results found for this user.");
        }
      } catch (err) {
        console.error("Error fetching test results:", err);
        if (err.response) {
          setError(
            `Failed to fetch data: ${err.response.status} - ${
              err.response.data.message || "Server error"
            }`
          );
        } else if (err.request) {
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

    fetchTestResults();
  }, [token, userId]);
  
  const parseDate = (dateString) => {
    // Convert DD/MM/YYYY format to YYYY-MM-DD for proper comparison
    const [day, month, year] = dateString.split("/");
    return new Date(`${year}-${month}-${day}`);
  };

  const sortedResults = [...testResults].sort((a, b) => {
    const dateA = parseDate(a.test_start_date);
    const dateB = parseDate(b.test_start_date);
      return dateB - dateA;
  });

  const handleBackClick = () => {
    navigate("/dashboard");
  };

  return (
    <div className="container-fluid mt-2">
      <div className="card mt-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Test Results</h4>
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="mt-2">Loading test results...</p>
            </div>
          ) : error ? (
            <div className="alert alert-danger text-center">{error}</div>
          ) : testResults.length === 0 ? (
            <div className="alert alert-info text-center">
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
                  {
                  sortedResults.map((result, index) => {
                    console.log("Test Name:", result.test_name);
                    console.log("Test Start Date:", result.test_start_date);
                    console.log("Test Start Time:", result.test_start_time);
                    console.log("Time Taken:", result.time_taken);
                    const answeredCount = Array.isArray(result.answers) ? result.answers.filter((ans) => ans !== null && ans !== "").length : 0;
                          const correctCount = result.score || 0;
                          const displayScore = answeredCount > 0 ? `${correctCount} / ${answeredCount}` : "0 / 0";
                    return (
                      <tr key={result.id || index}>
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
                          {displayScore}
                        </td>
                      </tr>
                    )
                  })}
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
