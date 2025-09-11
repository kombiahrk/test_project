// src/jsx/pages/students/RapidTestResults.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";

const RapidTestResults = () => {
  const [user, setUser] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Token from localStorage (same method as BookResults)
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
    const fetchData = async () => {
      if (!token) {
        console.error("Authorization token not found. Please log in.");
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-rapid-test-results",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setUser(res.data.data.user);
        setResults(res.data.data.results);
      } catch (err) {
        console.error("API error:", err.response?.data || err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  return (
    
    <div className="container-fluid mt-3">
      {/* Page Title + Breadcrumb */} 
      <div className="d-flex justify-content-between align-items-center mb-3">
         <h4>Rapid Test Results</h4> <nav aria-label="breadcrumb">
           <ol className="breadcrumb mb-0"> 
            <li className="breadcrumb-item"> 
              <a href="/">Home</a> </li> 
              <li className="breadcrumb-item active" aria-current="page"> Rapid Test Results </li>
               </ol> 
               </nav> 
               </div>
      {/* Cards */}
      {user && (
        <div className="row">
          <div className="col-md-4 mb-3">
            <div className="card text-white" style={{ backgroundColor: "#4285f4" }}>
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
            <div className="card text-white" style={{ backgroundColor: "#4285f4" }}>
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
            <div className="card text-white" style={{ backgroundColor: "#4285f4" }}>
              <div className="card-body d-flex align-items-center justify-content-between">
                <i className="bi bi-geo-alt-fill fs-1"></i>
                <div className="text-end">
                  <h6 className="text-light mb-0" style={{ fontSize: "20px" }}>
                    {user.location}
                  </h6>
                  <small className="text-gray" style={{ fontSize: "10px" }}>Branch</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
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
