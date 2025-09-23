// src/pages/admin/rapidtest/EditRapidTest.jsx
import React, { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const EditRapidTest = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Get test data passed from AllRapidTest
  const testData = location.state?.test || {};
  const [formData, setFormData] = useState({
    rapid_test_no: testData.rapid_test_no || "",
    name: testData.name || "",
    questions: testData.questions || {},
  });

  const token = (() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails?.idToken || null;
      } catch (e) {
        console.error("Error parsing userDetails", e);
        return null;
      }
    }
    return null;
  })();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Update test
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `https://darkviolet-sardine-199164.hostingersite.com/api/update-rapid-test/${id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Rapid Test updated successfully!");
      navigate("/get-all-test-data");
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update rapid test");
    }
  };

  // Delete test
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this test?")) return;
    try {
      await axios.delete(
        `https://darkviolet-sardine-199164.hostingersite.com/api/delete-rapid-test/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Rapid Test deleted successfully!");
      navigate("/get-all-test-data");
    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to delete rapid test");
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
          <li className="breadcrumb-item active">Edit Rapid Test</li>
        </ol>
      </div>

      {/* Form */}
      <div className="col-lg-12">
        <div className="card shadow-sm">
          <div className="card-body">
            <h5 className="mb-4" style={{ fontSize: "25px" }}>
              Edit Rapid Test
            </h5>

            <form onSubmit={handleSubmit}>
              {/* Rapid Test No */}
              <div className="mb-3">
                <label className="form-label">
                  Rapid Test No <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="rapid_test_no"
                  value={formData.rapid_test_no}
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
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Buttons */}
              <div className="d-flex justify-content-between mt-4">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate("/get-all-test-data")}
                >
                  ← Back
                </button>

                <div>
                  <button
                    type="button"
                    className="btn btn-danger me-2"
                    onClick={handleDelete}
                  >
                    Delete
                  </button>

                  <button type="submit" className="btn btn-info text-white">
                    Update
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditRapidTest;
