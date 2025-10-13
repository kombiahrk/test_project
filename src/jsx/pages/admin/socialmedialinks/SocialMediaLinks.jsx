import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import "bootstrap-icons/font/bootstrap-icons.css";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";

const SocialMediaLinks = () => {
  // ---------------- State ----------------
  const [form, setForm] = useState({
    id: null,
    socialmedia: "",
    link: "",
    order_no: "",
  });
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(""); // ✅ Success message

  // ---------------- Token ----------------
  const TOKEN = useMemo(() => {
    const userDetailsString = localStorage.getItem("userDetails");
    if (!userDetailsString) return "";
    try {
      const userDetails = JSON.parse(userDetailsString);
      return userDetails?.idToken ? `Bearer ${userDetails.idToken}` : "";
    } catch (err) {
      console.error("Error parsing userDetails:", err);
      return "";
    }
  }, []);

  // ---------------- Icon Map ----------------
  const iconMap = {
    "fa-facebook": "bi-facebook",
    facebook: "bi-facebook",
    "fa-instagram": "bi-instagram",
    instagram: "bi-instagram",
    "fa-youtube": "bi-youtube",
    youtube: "bi-youtube",
    "fa-twitter": "bi-twitter",
    twitter: "bi-twitter",
    "fa-linkedin": "bi-linkedin",
    linkedin: "bi-linkedin",
  };

  const resolveIconClass = (val) => {
    const key = (val || "").toLowerCase();
    return iconMap[val] || iconMap[key] || "bi-link-45deg";
  };

  // ---------------- Fetch Links ----------------
  const fetchLinks = async () => {
    if (!TOKEN) {
      console.error("No token found. Please login.");
      setLinks([]);
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/get-socialmedia`, {
        headers: { Authorization: TOKEN },
      });
      if (res.data.status && Array.isArray(res.data.data)) {
        setLinks(res.data.data);
      } else {
        setLinks([]);
      }
    } catch (err) {
      console.error("Error fetching links:", err);
      setLinks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Social links | Prodigy Academy";
    fetchLinks();
  }, [TOKEN]);

  // ---------------- Form Handlers ----------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.socialmedia || !form.link) return alert("Fill all fields");
    try {
      const payload = {
        ...(form.id ? { id: form.id } : {}),
        socialmedia: form.socialmedia,
        link: form.link,
        order_no: Number(form.order_no) || 0,
      };
      const res = await axios.post(`${API_BASE}/save-socialmedia`, payload, {
        headers: { Authorization: TOKEN },
      });
      if (res.data.status) {
        setForm({ id: null, socialmedia: "", link: "", order_no: "" });
        fetchLinks();

        // ✅ Show success message
        setSuccessMessage(form.id ? "Link updated successfully!" : "Link added successfully!");
        setTimeout(() => setSuccessMessage(""), 3000); // disappear after 3s
      } else {
        console.error("Save failed response:", res.data);
        alert("Failed to save link. Check console/network tab.");
      }
    } catch (err) {
      console.error("Error saving link:", err.response || err);
      alert("Error saving link. See console/network tab.");
    }
  };

  const handleEdit = (item) => {
    if (!item) return;
    setForm({
      id: item.id,
      socialmedia: item.socialmedia,
      link: item.link,
      order_no: item.order_no ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggle = async (item) => {
    try {
      const res = await axios.post(
        `${API_BASE}/toggle-socialmedia`,
        { id: item.id },
        { headers: { Authorization: TOKEN } }
      );
      if (res.data.status) fetchLinks();
      else alert("Failed to toggle link. See console.");
    } catch (err) {
      console.error("Error toggling link:", err.response || err);
      alert("Error toggling link. See console.");
    }
  };

  // ---------------- Render ----------------
  return (
    <div className="mt-4">
      <div className="row">
        {/* Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{form.id ? "Edit Social Media" : "Add Social Media Link"}</h4>

            {/* ✅ Success message */}
            {successMessage && <div className="alert alert-success">{successMessage}</div>}

            <div className="mb-3">
              <label className="form-label">Social Media</label>
              <select
                className="form-select"
                name="socialmedia"
                value={form.socialmedia}
                onChange={handleChange}
                required
              >
                <option value="">Select Social Media</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="twitter">Twitter</option>
                <option value="linkedin">LinkedIn</option>
                <option value="fa-facebook">fa-facebook</option>
                <option value="fa-instagram">fa-instagram</option>
                <option value="fa-youtube">fa-youtube</option>
                <option value="fa-twitter">fa-twitter</option>
                <option value="fa-linkedin">fa-linkedin</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Link</label>
              <input
                type="text"
                className="form-control"
                name="link"
                value={form.link}
                onChange={handleChange}
                placeholder="Enter link"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Order#</label>
              <input
                type="number"
                className="form-control"
                name="order_no"
                value={form.order_no}
                onChange={handleChange}
                placeholder="Enter order number"
              />
            </div>

            <button type="submit" className="btn btn-primary w-50">
              {form.id ? "Update" : "Add"}
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="col-md-8">
          <div className="table-responsive">
            <table className="table table-bordered align-middle text-center mb-0 bg-white">
              <thead className="table-light">
                <tr>
                  <th>Social Media</th>
                  <th>Link</th>
                  <th>Order#</th>
                  <th>Status</th>
                  <th>Options</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan="5">Loading...</td>
                  </tr>
                )}
                {!loading && links.length === 0 && (
                  <tr>
                    <td colSpan="5">No links found</td>
                  </tr>
                )}
                {!loading &&
                  links.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <i className={`bi ${resolveIconClass(item.socialmedia)} fs-4`}></i>
                      </td>
                      <td>
                        <a href={item.link || "#"} target="_blank" rel="noreferrer">
                          {item.link ? "Open" : "-"}
                        </a>
                      </td>
                      <td>{item.order_no ?? "-"}</td>
                      <td>{item.is_active ? "Active" : "Inactive"}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleEdit(item)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => handleToggle(item)}
                        >
                          <i className={item.is_active ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialMediaLinks;
