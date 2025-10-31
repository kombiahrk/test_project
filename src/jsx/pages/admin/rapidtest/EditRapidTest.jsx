import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { DOMAIN_URL } from "../../../constant/Constants";

// 🔹 Centralized Axios instance
const api = axios.create({
  baseURL: DOMAIN_URL,
});

api.interceptors.request.use((config) => {
  const tokenDetails = JSON.parse(localStorage.getItem("userDetails") || "{}");
  const token = tokenDetails?.idToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const EditRapidTest = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const testData = location.state?.test || null;

  const [formData, setFormData] = useState({
    rapid_test_no: "",
    rapid_test_name: "",
    duration: "",
    questions: null, // new file
    questions_url: "", // existing file url
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔹 Fetch existing test data
  const fetchTest = async () => {
    try {
      const res = await api.get("/get-all-rapid-test");
      const test = res.data.data.data.find((t) => t.id === Number(id));
      if (test) {
        setFormData({ ...test, questions: null });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (testData) {
      setFormData({
        ...testData,
        questions: null, // keep file null until new upload
      });
    } else {
      fetchTest();
    }
  }, [id, testData]);

  // 🔹 Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Handle file change
  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, questions: e.target.files[0] }));
  };

  // 🔹 Handle update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = new FormData();
      payload.append("id", id);
      payload.append("rapid_test_no", formData.rapid_test_no);
      payload.append("rapid_test_name", formData.name);
       payload.append("rapid_test_duration", formData.duration);

      if (formData.questions) {
        payload.append("rapid_test_lesson", formData.questions);
      }

      const res = await api.post("/api/update-rapid-test", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.status === true || res.data.status === "success") {
       await Swal.fire({
  title: "Success!",
  text: "Rapid Test updated successfully!",
  icon: "success",
  confirmButtonColor: "#3085d6",
});

        // ✅ navigate after alert
        setTimeout(() => {
          navigate("/get-all-rapid-test-data", { replace: true });
        }, 100);
      } else {
        setError(res.data.message || "Update failed");
      }
    } catch (err) {
      console.error(err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to update rapid test");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Handle delete
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this test?")) return;
    setLoading(true);
    try {
      const res = await api.delete(`/delete-rapid-test/${id}`);
      if (res.data.status) {
        alert("Rapid Test deleted successfully!");
        // ✅ navigate after alert
        setTimeout(() => {
          navigate("/get-all-rapid-test-data", { replace: true });
        }, 100);
      } else {
        setError(res.data.message || "Delete failed");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to delete rapid test");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/get-all-rapid-test-data">Rapid Tests</Link>
          </li>
          <li className="breadcrumb-item active">Edit Rapid Test</li>
        </ol>
      </div>
      

      <div className="col-lg-12">
        <div className="card shadow-sm">
          <div className="card-body">
            <h5 style={{ fontSize: "25px" }}>Edit Rapid Test</h5>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label>Rapid Test No *</label>
                <input
                  type="text"
                  className="form-control"
                  name="rapid_test_no"
                  value={formData.rapid_test_no}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label>Rapid Test Name *</label>
                <input
                  type="text"
                  className="form-control"
                  name="rapid_test_name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
          <div className="mb-3">
  <label className="form-label">Timing (in minutes)</label>
  <input
    type="number"
    className="form-control"
    name="duration"
    value={formData.duration || ""}
    onChange={handleChange}
    required
  />
</div>



              {/* ✅ File Upload (Optional in Edit mode) */}
              <div className="mb-3">
                <label>Rapid Test Questions</label>
                <input
                  type="file"
                  className="form-control"
                  name="questions"
                  onChange={handleFileChange}
                />
                {formData.questions_url && (
                  <p className="mt-2">
                    Current File:{" "}
                    <a
                      href={formData.questions_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View
                    </a>
                  </p>
                )}
              </div>

              <div className="d-flex justify-content-between mt-4">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    navigate(
                      location.state?.redirectTo || "/get-all-rapid-test-data"
                    )
                  }
                  disabled={loading}
                >
                  ← Back
                </button>
                <div>
                  <Link to="/get-all-rapid-test-data" className="btn btn-light border">
                                    Rapid Tests
                  </Link>
                  <button
                    type="submit"
                    className="btn btn-info text-white"
                    disabled={loading}
                  >
                    {loading ? "Processing..." : "Submit"}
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
