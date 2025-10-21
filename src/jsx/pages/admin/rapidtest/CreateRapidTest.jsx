// src/pages/admin/rapidtest/CreateRapidTest.jsx
import React, { useState, useRef, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";


const CreateRapidTest = () => {
   document.title = "Create Rapid Test | Prodigy Academy";
  const [rapidTestNo, setRapidTestNo] = useState("Rapid-");
  const [rapidTestName, setRapidTestName] = useState("");
  const [rapidTestFile, setRapidTestFile] = useState(null);
   const [rapid_test_duration, setrapid_test_duration] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Dynamic token from localStorage
  const token = useMemo(() => {
    const userDetails = localStorage.getItem("userDetails");
    if (!userDetails) return null;
    try {
      return JSON.parse(userDetails)?.idToken || null;
    } catch (err) {
      console.error("Error parsing userDetails:", err);
      return null;
    }
  }, []);

  const API_URL =
   API_URLS.CREATE_RAPID_TESTS;

  const handleSubmit = async (e) => {
    e.preventDefault();

   if (!rapidTestFile) {
  Swal.fire("Oops!", "Please select a CSV file.", "warning");
  return;
}

    if (!token) {
  Swal.fire("Unauthorized", "Token not found. Please login.", "error");
  return;
}


    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("rapid_test_name", rapidTestName);
      formData.append("rapid_test_no", rapidTestNo);
      formData.append("rapid_test_lesson", rapidTestFile);
      formData.append("rapid_test_duration", rapid_test_duration);

      const res = await axios.post(API_URL, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      await Swal.fire({
  title: "Success!",
  text: res.data.message || "Rapid Test Created Successfully!",
  icon: "success",
  confirmButtonColor: "#3085d6",
});

      console.log("Server Response:", res.data);

      // Res
      setRapidTestNo("Rapid-");
      setRapidTestName("");
      setRapidTestFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Navigate to rapid test list
      navigate("/get-all-rapid-test-data");
    } catch (err) {
      console.error("Full error:", err);
      Swal.fire(
  "Error",
  err.response?.data?.message ||
  "Something went wrong. Check console for details.",
  "error"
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
            <Link to="/get-all-rapid-test-data">Create Rapid Tests</Link>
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

                  <div className="mb-3">
  <label className="form-label">Timing (in minutes)</label>
  <input
    type="number"
    className="form-control"
    name="rapid_test_duration"     // ✅ important!
    value={rapid_test_duration || ""}
    onChange={(e) => setrapid_test_duration(e.target.value)}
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
              onClick={() => navigate("/get-all-rapid-test-data")}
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
