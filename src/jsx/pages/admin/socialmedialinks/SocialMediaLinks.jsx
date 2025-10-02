import React, { useState, useEffect } from "react";
import axios from "axios";
import "bootstrap-icons/font/bootstrap-icons.css";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";
const TOKEN = "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczovL2Rhcmt2aW9sZXQtc2FyZGluZS0xOTkxNjQuaG9zdGluZ2Vyc2l0ZS5jb20vYXBpL2xvZ2luIiwiaWF0IjoxNzU5NDA4NDYzLCJleHAiOjE3NTk0MTIwNjMsIm5iZiI6MTc1OTQwODQ2MywianRpIjoid3lqVnh6U2hhNFR3bkp3TSIsInN1YiI6IjUyOSIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.FCnhq7O2AP7j5Bj7dDvP35-T14d9poVZVymti7LmClo"; // keep your token

const SocialMediaLinks = () => {
  const [form, setForm] = useState({ id: null, socialmedia: "", link: "", order_no: "" });
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);

  // support both "instagram" and "fa-instagram" etc.
  const iconMap = {
    "fa-facebook": "bi-facebook", facebook: "bi-facebook",
    "fa-instagram": "bi-instagram", instagram: "bi-instagram",
    "fa-youtube": "bi-youtube", youtube: "bi-youtube",
    "fa-twitter": "bi-twitter", twitter: "bi-twitter",
    "fa-linkedin": "bi-linkedin", linkedin: "bi-linkedin",
  };

  // Normalize whatever response shape your API returns
  const normalizeList = (res) => {
    const payload = res?.data?.data ?? res?.data ?? null;
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.socialmedias)) return payload.socialmedias;
    if (Array.isArray(payload.socialmedia)) return payload.socialmedia;
    if (payload.socialmedia && typeof payload.socialmedia === "object") return [payload.socialmedia];
    // fallback: check if payload itself looks like an item
    if (payload.id && payload.socialmedia) return [payload];
    return [];
  };

  // Fetch list
  const fetchLinks = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/get-socialmedia`, {
        headers: { Authorization: TOKEN },
      });
      const list = normalizeList(res);
      setLinks(list);
      console.debug("fetched links:", list);
    } catch (err) {
      console.error("Error fetching links:", err);
      setLinks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  // Submit for both create and update -> use save-socialmedia (pass id when updating)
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

      // IMPORTANT: many backends expect "save" for both create & update if id present.
      const res = await axios.post(`${API_BASE}/save-socialmedia`, payload, {
        headers: { Authorization: TOKEN },
      });

      if (res?.data?.status) {
       
        setForm({ id: null, socialmedia: "", link: "", order_no: "" });
        fetchLinks();
      } else {
        console.error("Save failed response:", res?.data);
        alert("Failed to save link. Check console/network tab.");
      }
    } catch (err) {
      console.error("Error saving link:", err.response || err);
      alert("Error saving link. See console/network tab.");
    }
  };

  // Populate form for editing - prefer fetching single item from API if available
  const handleEdit = async (item) => {
    try {
      // if item already contains full fields, use it directly
      if (item && item.socialmedia && item.link) {
        setForm({
          id: item.id,
          socialmedia: item.socialmedia,
          link: item.link,
          order_no: item.order_no ?? "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // otherwise fetch from server (your screenshot shows /edit-socialmedia returns the item)
      const res = await axios.post(
        `${API_BASE}/edit-socialmedia`,
        { id: item.id },
        { headers: { Authorization: TOKEN } }
      );

      const single = res?.data?.data?.socialmedia ?? res?.data?.data ?? res?.data;
      if (!single || !single.id) throw new Error("No item returned from edit-socialmedia");

      setForm({
        id: single.id,
        socialmedia: single.socialmedia,
        link: single.link,
        order_no: single.order_no ?? "",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Error loading item for edit:", err.response || err);
      alert("Failed to load item for edit. See console/network tab.");
    }
  };

  // Toggle active (unchanged)
  const handleToggle = async (item) => {
    try {
      const res = await axios.post(
        `${API_BASE}/toggle-socialmedia`,
        { id: item.id },
        { headers: { Authorization: TOKEN } }
      );
      if (res?.data?.status) fetchLinks();
      else alert("Failed to toggle link. See console.");
    } catch (err) {
      console.error("Error toggling link:", err.response || err);
      alert("Error toggling link. See console.");
    }
  };

  const resolveIconClass = (val) => {
    const key = (val || "").toString().toLowerCase();
    return iconMap[val] || iconMap[key] || "bi-link-45deg";
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{form.id ? "Edit Social Media" : "Add Social Media Link"}</h4>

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
                {/* keep the fa- variants if your backend stores them */}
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
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(item)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-warning" onClick={() => handleToggle(item)}>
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
