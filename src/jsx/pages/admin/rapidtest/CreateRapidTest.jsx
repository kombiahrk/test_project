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

  const token = localStorage.getItem("token"); // ✅ Get token

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rapidTestFile) {
      alert("Please select a file.");
      return;
    }

    const formData = new FormData();
    formData.append("rapidTestNo", rapidTestNo);
    formData.append("rapidTestName", rapidTestName);
    formData.append("rapidTestFile", rapidTestFile);

    try {
      setLoading(true);
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/create-rapid-test",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`, // ✅ Auth
          },
        }
      );

      alert("Rapid Test Created Successfully!");
      console.log(response.data);

      // Reset form
      setRapidTestNo("Rapid-");
      setRapidTestName("");
      setRapidTestFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      navigate("/get-all-test-data"); // ✅ Redirect back to list
    } catch (error) {
      console.error("Error submitting rapid test:", error);
      alert("Failed to submit rapid test.");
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
      <div className=" col-lg-12">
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
              name="rapidTestNo"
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
              name="rapidTestName"
              placeholder="Rapid Test Name"
              value={rapidTestName}
              onChange={(e) => setRapidTestName(e.target.value)}
              required
            />
          </div>

          {/* Rapid Test Lessons (File Upload) */}
          <div className="mb-3">
            <label className="form-label">Rapid Test Lessons *</label>
            <input
              type="file"
              className="form-control"
              name="rapidTestFile"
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
