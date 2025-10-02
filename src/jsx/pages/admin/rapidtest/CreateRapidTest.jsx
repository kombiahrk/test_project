// src/pages/admin/rapidtest/CreateRapidTest.jsx
import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const CreateRapidTest = () => {
  const [rapidTestNo, setRapidTestNo] = useState("Rapid-");
  const [rapidTestName, setRapidTestName] = useState("");
  const [rapidTestFile, setRapidTestFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Use your provided token here
  const token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczovL2Rhcmt2aW9sZXQtc2FyZGluZS0xOTkxNjQuaG9zdGluZ2Vyc2l0ZS5jb20vYXBpL2xvZ2luIiwiaWF0IjoxNzU5MzkzMjc3LCJleHAiOjE3NTkzOTY4NzcsIm5iZiI6MTc1OTM5MzI3NywianRpIjoiblBJM0FrSFRTc2NXU1N2eiIsInN1YiI6IjUyOSIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.czX821yqxkzVSTorZxeIf3GwgiDAgARTWHl0rzTEgV0";

  const API_URL =
    "https://darkviolet-sardine-199164.hostingersite.com/api/create-rapid-test";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rapidTestFile) {
      alert("Please select a CSV file.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("rapid_test_name", rapidTestName);
      formData.append("rapid_test_no", rapidTestNo);
      formData.append("rapid_test_lesson", rapidTestFile);

      const response = await axios.post(API_URL, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert(response.data.message || "Rapid Test Created Successfully!");
      console.log("Server Response:", response.data);

      // Reset form
      setRapidTestNo("Rapid-");
      setRapidTestName("");
      setRapidTestFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Redirect to list
      navigate("/get-all-test-data");
    } catch (error) {
      console.error("Full error:", error);
      console.error("Server response:", error.response?.data);
      alert(
        error.response?.data?.message ||
          "Something went wrong. Check console for details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Breadcrumb */}
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/get-all-test-data">Create Rapid Tests</Link>
          </li>
        </ol>
      </div>

      {/* Form */}
      <div className="col-lg-12">
        <h3>Create Rapid Test</h3>
        <form
          onSubmit={handleSubmit}
          className="mt-3 p-4 border rounded shadow-sm"
        >
          {/* Rapid Test No */}
          <div className="mb-3">
            <label className="form-label">Rapid Test No *</label>
            <input
              type="text"
              className="form-control"
              value={rapidTestNo}
              onChange={(e) => setRapidTestNo(e.target.value)}
              required
            />
          </div>

          {/* Rapid Test Name */}
          <div className="mb-3">
            <label className="form-label">Rapid Test Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="Rapid Test Name"
              value={rapidTestName}
              onChange={(e) => setRapidTestName(e.target.value)}
              required
            />
          </div>

          {/* CSV Upload */}
          <div className="mb-3">
            <label className="form-label">Rapid Test Lessons (CSV) *</label>
            <input
              type="file"
              accept=".csv"
              className="form-control"
              ref={fileInputRef}
              onChange={(e) => setRapidTestFile(e.target.files[0])}
              required
            />
            {rapidTestFile && (
              <small className="text-muted mt-1 d-block">
                Selected file: {rapidTestFile.name}
              </small>
            )}
          </div>

          {/* Buttons */}
          <div className="d-flex justify-content-between mt-4">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/get-all-test-data")}
            >
              ← Rapid Tests
            </button>
            <button
              type="submit"
              className="btn btn-info text-white"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default CreateRapidTest;
