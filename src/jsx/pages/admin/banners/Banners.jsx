import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";
const TOKEN =
  "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."; // 🔹 Use your real token

const Banners = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    sub_title: "",
    description: "",
    order_no: "",
    banner_image: null,
  });

  const [banners, setBanners] = useState([]);
  const [viewBanner, setViewBanner] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Fetch All Banners
  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/get-all-banners`, {
        headers: { token: TOKEN },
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
    fetchBanners();
  }, []);

  // 🔹 Handle Input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // 🔹 Add / Update Banner
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) return alert("Please enter a title");

    try {
      const formData = new FormData();
      if (form.id) formData.append("id", form.id); // update case
      formData.append("title", form.title);
      formData.append("sub_title", form.sub_title);
      formData.append("description", form.description);
      formData.append("order_no", form.order_no);
      if (form.banner_image instanceof File) {
        formData.append("banner_image", form.banner_image);
      }

      await axios.post(`${API_BASE}/save-banners`, formData, {
        headers: {
          token: TOKEN,
          "Content-Type": "multipart/form-data",
        },
      });

      fetchBanners();
      resetForm();
    } catch (err) {
      console.error("Error saving banner", err);
    }
  };

  // 🔹 Reset Form
  const resetForm = () => {
    setForm({
      id: null,
      title: "",
      sub_title: "",
      description: "",
      order_no: "",
      banner_image: null,
    });
  };

  // 🔹 Edit Banner
  const handleEdit = async (id) => {
    try {
      const formData = new FormData();
      formData.append("id", id);

      const res = await axios.post(`${API_BASE}/view-banners`, formData, {
        headers: { token: TOKEN },
      });

      if (res.data.status_code === 200) {
        const banner = res.data.data;
        setForm({
          id: banner.id,
          title: banner.title || "",
          sub_title: banner.sub_title || "",
          description: banner.description || "",
          order_no: banner.order_no || "",
          banner_image: null, // we don't prefill file input
        });
      }
    } catch (err) {
      console.error("Error loading banner for edit", err);
    }
  };

  // 🔹 Enable / Disable
  const handleToggle = async (id) => {
    try {
      const formData = new FormData();
      formData.append("id", id);

      await axios.post(`${API_BASE}/enable-disable`, formData, {
        headers: { token: TOKEN },
      });

      fetchBanners();
    } catch (err) {
      console.error("Error enabling/disabling banner", err);
    }
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Left Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{form.id ? "Edit Banner" : "Add Banner"}</h4>

            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-control"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter title"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Subtitle</label>
              <input
                type="text"
                className="form-control"
                name="sub_title"
                value={form.sub_title}
                onChange={handleChange}
                placeholder="Enter subtitle"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                name="description"
                rows="2"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter description"
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="form-label">Order#</label>
              <input
                type="number"
                className="form-control"
                name="order_no"
                value={form.order_no}
                onChange={handleChange}
                placeholder="Enter order no"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Banner Image</label>
              <input
                type="file"
                className="form-control"
                name="banner_image"
                onChange={handleChange}
              />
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

        {/* Right Table */}
        <div className="col-md-8">
          <div className="card-body">
            {loading ? (
              <p>Loading banners...</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-bordered align-middle text-center mb-0 bg-white">
                  <thead className="table-light">
                    <tr>
                      <th>Title</th>
                      <th>Subtitle</th>
                      <th>Banner</th>
                      <th>Status</th>
                      <th style={{width:"110"}}>Options</th>
                    </tr>
                  </thead>
                  <tbody>
                    {banners.map((b) => (
                      <React.Fragment key={b.id}>
                        <tr>
                          <td>{b.title}</td>
                          <td>{b.sub_title}</td>
                          <td>
                            {b.banner_image ? (
                              <img
                                src={`${API_BASE.replace(
                                  "/api",
                                  ""
                                )}/uploads/banners/${b.banner_image}`}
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
      onClick={() => handleToggle(b.id)}
      title={b.is_active ? "Enable" : "Disable" }
    >
      <i className={`bi ${b.is_active ? "bi-eye-slash" : "bi-eye"}`}></i>
    </button>
  </div>
</td>

                        </tr>

                        {viewBanner?.id === b.id && (
                          <tr>
                            <td colSpan="5" className="bg-light text-start">
                              <p>
                                <strong>Title:</strong> {b.title}
                              </p>
                              <p>
                                <strong>Subtitle:</strong> {b.sub_title || "—"}
                              </p>
                              <p>
                                <strong>Description:</strong>{" "}
                                {b.description || "—"}
                              </p>
                              <p>
                                <strong>Order:</strong> {b.order_no || "—"}
                              </p>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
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
