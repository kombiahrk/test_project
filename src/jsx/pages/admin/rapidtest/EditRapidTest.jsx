// src/pages/admin/rapidtest/EditRapidTest.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const EditRapidTest = () => {
  const [formData, setFormData] = useState({
    rapidTestNo: "Rapid-1",
    rapidTestName: "Rapid 1D 15R",
    rapidTestQuestions: null,
  });

  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.rapidTestQuestions) {
      alert("Please upload the Rapid Test Questions file.");
      return;
    }

    const data = new FormData();
    data.append("rapidTestNo", formData.rapidTestNo);
    data.append("rapidTestName", formData.rapidTestName);
    data.append("rapidTestQuestions", formData.rapidTestQuestions);

    try {
      setLoading(true);
      // Replace :id with the actual test ID
      const response = await axios.put(`/api/rapid-tests/1`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Rapid Test updated successfully!");
      console.log(response.data);
    } catch (error) {
      console.error("Error updating rapid test:", error);
      alert("Failed to update rapid test.");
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
          <li className="breadcrumb-item">
            <Link to="/get-all-test-data">Rapid Tests</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/edit-rapid-test">Edit Rapid Test</Link></li>
        </ol>
      </div>

      {/* Form */}
      <div className="col-lg-12">
        <div className="card shadow-sm">
          <div className="card-body">
            <h5 className="mb-4" style={{fontSize: "25px"}}>Edit Rapid Test</h5>

            <form onSubmit={handleSubmit}>
              {/* Rapid Test No */}
              <div className="mb-3">
                <label className="form-label">
                  Rapid Test No <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="rapidTestNo"
                  value={formData.rapidTestNo}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Rapid Test Name */}
              <div className="mb-3">
                <label className="form-label">
                  Rapid Test Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="rapidTestName"
                  value={formData.rapidTestName}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Rapid Test Questions */}
              <div className="mb-3">
                <label className="form-label">
                  Rapid Test Questions <span className="text-danger">*</span>
                </label>
                <input
                  type="file"
                  className="form-control"
                  name="rapidTestQuestions"
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Buttons */}
              <div className="d-flex justify-content-between mt-4">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => window.history.back()}
                >
                  ← Rapid Tests
                </button>
                <button
                  type="submit"
                  className="btn btn-info text-white"
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditRapidTest;
