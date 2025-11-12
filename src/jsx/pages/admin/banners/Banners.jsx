import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";

const Banners = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    sub_title: "",
    description: "",
    order_no: "",
    banner_image: null,
  });
  const [errors, setErrors] = useState({});
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(""); // ✅ added

  const token = useMemo(() => {
    const userDetailsString = localStorage.getItem("userDetails");
    if (!userDetailsString) return null;
    try {
      const userDetails = JSON.parse(userDetailsString);
      return userDetails?.idToken || null;
    } catch (err) {
      console.error("Error parsing userDetails from localStorage", err);
      return null;
    }
  }, []);

  const fetchBanners = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await axios.get(API_URLS.GET_ALL_BANNERS, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.status_code === 200) {
        setBanners(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching banners", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Banners | Prodigy Academy";
    fetchBanners();
  }, [token]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const resetForm = () => {
    setForm({
      id: null,
      title: "",
      sub_title: "",
      description: "",
      order_no: "",
      banner_image: null,
    });
    setErrors({});
  };

  const validate = () => {
    const newErrors = {};
    if (!form.banner_image && !form.id)
      newErrors.banner_image = "Banner image is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;
    if (!validate()) return;

    try {
      const formData = new FormData();
      if (form.id) formData.append("id", form.id);
      formData.append("title", form.title);
      formData.append("sub_title", form.sub_title);
      formData.append("description", form.description);
      formData.append("order_no", form.order_no);
      if (form.banner_image instanceof File)
        formData.append("banner_image", form.banner_image);

      await axios.post(API_URLS.SAVE_BANNER, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      fetchBanners();
      resetForm();

      // ✅ show success message
      setSuccessMessage(
        form.id ? "Banner updated successfully!" : "Banner saved successfully!"
      );
      setTimeout(() => setSuccessMessage(""), 3000); // hide after 3 sec
    } catch (err) {
      console.error("Error saving banner", err);
    }
  };

  const handleEdit = async (id) => {
    if (!token) return;
    try {
      const formData = new FormData();
      formData.append("id", id);

      const res = await axios.post(API_URLS.VIEW_BANNERS, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.status_code === 200) {
        const banner = res.data.data;
        setForm({
          id: banner.id,
          title: banner.title || "",
          sub_title: banner.sub_title || "",
          description: banner.description || "",
          order_no: banner.order_no || "",
          banner_image: null,
        });
        setErrors({});
      }
    } catch (err) {
      console.error("Error loading banner for edit", err);
    }
  };

  const handleToggle = async (id, currentStatus) => {
    if (!token) return;
    try {
      const payload = { id, is_active: currentStatus ? 0 : 1 };
      const res = await axios.post(API_URLS.ENABLE_DISABLE_BANNER, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.data.status_code === 200) {
        setBanners((prev) =>
          prev.map((b) => (b.id === id ? { ...b, is_active: !b.is_active } : b))
        );
      }
    } catch (err) {
      console.error("Error toggling banner status:", err.response || err);
    }
  };

  return (
    <div className="mt-4">
      <div className="row">
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{form.id ? "Edit Banner" : "Add Banner"}</h4>

            {/* ✅ success message */}
            {successMessage && (
              <div className="alert alert-success py-2">{successMessage}</div>
            )}

            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className={`form-control ${errors.title ? "is-invalid" : ""}`}
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter title"
              />
              {errors.title && (
                <div className="invalid-feedback">{errors.title}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Subtitle</label>
              <input
                type="text"
                className={`form-control ${
                  errors.sub_title ? "is-invalid" : ""
                }`}
                name="sub_title"
                value={form.sub_title}
                onChange={handleChange}
                placeholder="Enter subtitle"
              />
              {errors.sub_title && (
                <div className="invalid-feedback">{errors.sub_title}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className={`form-control ${
                  errors.description ? "is-invalid" : ""
                }`}
                name="description"
                rows="2"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter description"
              ></textarea>
              {errors.description && (
                <div className="invalid-feedback">{errors.description}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Order#</label>
              <input
                type="number"
                className={`form-control ${
                  errors.order_no ? "is-invalid" : ""
                }`}
                name="order_no"
                value={form.order_no}
                onChange={handleChange}
                placeholder="Enter order no"
              />
              {errors.order_no && (
                <div className="invalid-feedback">{errors.order_no}</div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Banner Image</label>
              <input
                type="file"
                className={`form-control ${
                  errors.banner_image ? "is-invalid" : ""
                }`}
                name="banner_image"
                onChange={handleChange}
              />
              {errors.banner_image && (
                <div className="invalid-feedback">{errors.banner_image}</div>
              )}
            </div>

            <button type="submit" className="btn btn-primary me-2">
              {form.id ? "Update" : "Submit"}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </form>
        </div>

        {/* Right table unchanged */}
        <div className="col-md-8">
          <div className="card-body">
            {loading ? (
              <p>Loading banners...</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-bordered align-middle text-center mb-0 bg-white">
                  <thead className="table-light">
                    <tr>
                      <th>Order#</th>
                      <th>Title</th>
                      <th>Subtitle</th>
                      <th>Banner</th>
                      <th>Status</th>
                      <th style={{ width: "110px" }}>Options</th>
                    </tr>
                  </thead>
                  <tbody>
                    {banners.map((b) => (
                      <tr key={b.id}>
                        <td>{b.order_no}</td>
                        <td>{b.title}</td>
                        <td>{b.sub_title}</td>
                        <td>
                          {b.banner_image ? (
                            <img
                              src={`${b.banner_image}`}
                              alt="banner"
                              style={{
                                width: "60px",
                                height: "40px",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            "-"
                          )}
                        </td>
                        <td>
                          {b.is_active ? (
                            <span className="badge bg-success">Active</span>
                          ) : (
                            <span className="badge bg-danger">Inactive</span>
                          )}
                        </td>
                        <td>
                          <div className="d-flex justify-content-center align-items-center gap-2">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleEdit(b.id)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => handleToggle(b.id, b.is_active)}
                              title={b.is_active ? "Disable" : "Enable"}
                            >
                              <i
                                className={`bi ${
                                  b.is_active ? "bi-eye-slash" : "bi-eye"
                                }`}
                              ></i>
                            </button>
                          </div>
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
    </div>
  );
};

export default Banners;
