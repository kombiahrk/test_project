import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";
const IMG_BASE = "https://darkviolet-sardine-199164.hostingersite.com/gallery/";
const TOKEN = "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."; // your token

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [form, setForm] = useState({
    id: null,
    name: "",
    place: "",
    description: "",
    rating: "",
    order_no: "",
    image: null,
  });
  const [viewTestimonial, setViewTestimonial] = useState(null);

  // ✅ Fetch testimonials
  const fetchTestimonials = async () => {
    try {
      const res = await axios.get(`${API_BASE}/get-all-testimonial`, {
        headers: { Authorization: TOKEN },
      });
      if (res.data.status_code === 200) setTestimonials(res.data.data);
    } catch (err) {
      console.error("Error fetching testimonials:", err);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  // ✅ Handle form change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // ✅ Save testimonial (Add / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.rating) {
      return alert("Name, Testimonial and Rating are required!");
    }

    try {
      const formData = new FormData();
      if (form.id) formData.append("id", form.id);
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("rating", Number(form.rating));
      formData.append("place", form.place || "");
      formData.append("order_no", form.order_no || "");
      if (form.image instanceof File) formData.append("banner_image", form.image);

      const res = await axios.post(`${API_BASE}/save-testimonial`, formData, {
        headers: {
          Authorization: TOKEN,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.status_code === 200) {
        
        setForm({ id: null, name: "", place: "", description: "", rating: "", order_no: "", image: null });
        const fileInput = document.querySelector('input[name="image"]');
        if (fileInput) fileInput.value = null;
        fetchTestimonials();
      } else {
        console.error(res.data);
        alert("Failed to save testimonial. See console.");
      }
    } catch (err) {
      console.error("Error saving testimonial:", err);
      alert("Error saving testimonial. See console.");
    }
  };

  // ✅ Edit
  const handleEdit = (t) => {
    setForm({
      id: t.id,
      name: t.name,
      place: t.place,
      description: t.description,
      rating: t.rating,
      order_no: t.order_no,
      image: null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ✅ Enable / Disable toggle
  const handleToggle = async (t) => {
    try {
      const res = await axios.post(
        `${API_BASE}/enabledisable-testimonial`,
        { id: t.id },
        { headers: { Authorization: TOKEN } }
      );

      if (res.data.status_code === 200) {
        // Update state instantly for icon change
        setTestimonials((prev) =>
          prev.map((item) =>
            item.id === t.id ? { ...item, is_active: item.is_active ? 0 : 1 } : item
          )
        );
      }
    } catch (err) {
      console.error("Error toggling testimonial:", err);
    }
  };

  return (
    <div className="py-4">
      <div className="row">
        {/* ✅ Form */}
        <div className="col-md-3">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{form.id ? "Edit Testimonial" : "Add Testimonial"}</h4>
            <input className="form-control mb-2" name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
            <input className="form-control mb-2" name="place" placeholder="Place" value={form.place} onChange={handleChange} />
            <textarea className="form-control mb-2" name="description" placeholder="Testimonial" value={form.description} onChange={handleChange} rows={3} required />
            <select className="form-select mb-2" name="rating" value={form.rating} onChange={handleChange} required>
              <option value="">Rating</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <input className="form-control mb-2" name="order_no" placeholder="Order #" type="number" value={form.order_no} onChange={handleChange} />
            <input type="file" className="form-control mb-2" name="image" onChange={handleChange} />
            <button className="btn btn-success w-100">{form.id ? "Update" : "Submit"}</button>
          </form>
        </div>

        {/* ✅ Table */}
        <div className="col-md-9">
          <table className="table table-bordered align-middle text-center bg-white">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Place</th>
                <th style={{width:"40px"}}>Testimonial</th>
                <th>Rating</th>
                <th>Image</th>
                <th>Status</th>
                <th style={{width:"150"}}>Options</th>
              </tr>
            </thead>
            <tbody>
              {testimonials.map((t) => (
                <React.Fragment key={t.id}>
                  <tr>
                    <td>{t.name}</td>
                    <td>{t.place || "-"}</td>
                    <td className="text-start">{t.description.length > 60 ? t.description.slice(0, 60) + "..." : t.description}</td>
                    <td>{t.rating}</td>
                    <td>
                      {t.banner_image && (
                        <img src={`${IMG_BASE}${t.banner_image}`} alt="testimonial" style={{ width: "100px", height: "70px", objectFit: "cover" }} />
                      )}
                    </td>
                    <td>
                      {t.is_active ? (
                        <span className="badge bg-success">Active</span>
                      ) : (
                        <span className="badge bg-secondary">Inactive</span>
                      )}
                    </td>
                   <td>
  <div className="d-flex gap-1 justify-content-center">
    <button
      className="btn btn-sm btn-outline-primary"
      onClick={() => handleEdit(t)}
      title="Edit"
    >
      <i className="bi bi-pencil"></i>
    </button>
    <button
      className="btn btn-sm btn-outline-warning"
      onClick={() => handleToggle(t)}
      title={t.is_active ? "Disable" : "Enable"}
    >
      <i className={t.is_active ? "bi bi-eye-slash" : "bi bi-eye"}></i>
    </button>
  </div>
</td>

                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Testimonials;
