// src/jsx/pages/students/RapidTestResults.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const RapidTestResults = () => {
  const [user, setUser] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Your Postman token
  const token =
    "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczovL2Rhcmt2aW9sZXQtc2FyZGluZS0xOTkxNjQuaG9zdGluZ2Vyc2l0ZS5jb20vYXBpL2xvZ2luIiwiaWF0IjoxNzU3NTc4NzkwLCJleHAiOjE3NTc1ODIzOTAsIm5iZiI6MTc1NzU3ODc5MCwianRpIjoiMkVvak5yQUZXMnBldEJ1ZyIsInN1YiI6IjUyOSIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.4R5USD4XHy9mDFTTHdhdqgqwon2u0hbV8qU3zEEUxRo";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-rapid-test-results",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        console.log("API Response:", res.data);

        // ✅ Save user info
        setUser(res.data.data.user);

        // ✅ Save results array
        setResults(res.data.data.results);
      } catch (err) {
        console.error("API error:", err.response?.data || err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="container-fluid mt-3">
      {/* Page Title + Breadcrumb */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Rapid Test Results</h4>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item">
              <a href="/">Home</a>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Rapid Test Results
            </li>
          </ol>
        </nav>
      </div>

      {/* Cards Section */}
      {user && (
        <div className="row">
          <div className="col-md-4 mb-3">
            <div
              className="card text-white"
              style={{ backgroundColor: "#4285f4", height: "100%" }}
            >
              <div className="card-body d-flex align-items-center justify-content-between">
                <i className="bi bi-person-fill fs-1"></i>
                <div className="text-end">
                  <h6 className="text-light mb-0" style={{ fontSize: "20px" }}>
                    {user.name}
                  </h6>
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
                <i className="bi bi-bar-chart-steps fs-1"></i>
                <div className="text-end">
                  <h6 className="text-light mb-0" style={{ fontSize: "20px" }}>
                    {user.level}
                  </h6>
                  <small className="text-light">Present Calibre</small>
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
                <i className="bi bi-geo-alt-fill fs-1"></i>
                <div className="text-end">
                  <h6 className="text-light mb-0" style={{ fontSize: "20px" }}>
                    {user.location}
                  </h6>
                  <small className="text-gray" style={{ fontSize: "10px" }}>
                    Branch
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Section */}
      <div className="card mt-4">
        <div className="card-header d-flex justify-content-between">
          <h5 className="mb-0">Rapid Test Results</h5>
          <button className="btn btn-light btn-sm">Back</button>
        </div>
        <div className="card-body">
          {loading ? (
            <p>Loading...</p>
          ) : results.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-bordered table-striped">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Test Name</th>
                    <th>Rapid Test Date</th>
                    <th>Question Time</th>
                    <th>Total Questions</th>
                    <th>Answered</th>
                    <th>Score</th>
                    <th>Time Taken</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>{item.test_name}</td>
                      <td>{item.rapid_test_date}</td>
                      <td>{item.question_time}</td>
                      <td>{item.total_questions}</td>
                      <td>{item.answered}</td>
                      <td>{item.score}</td>
                      <td>{item.time_taken}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center">No records found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default RapidTestResults;
