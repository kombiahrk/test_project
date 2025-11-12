import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [viewTestimonialId, setViewTestimonialId] = useState(null);

  const [form, setForm] = useState({
    id: null,
    name: "",
    place: "",
    description: "",
    rating: "",
    order_no: "",
    banner_image: null,
    image_preview: null,
  });

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URLS.GET_ALL_TESTIMONIALS, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      if (res.data.status_code === 200 && Array.isArray(res.data.data)) {
        setTestimonials(res.data.data);
      } else {
        setTestimonials([]);
      }
    } catch (err) {
      console.error("Error fetching testimonials:", err);
      Swal.fire("Error!", "Could not fetch testimonials.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Testimonials | Prodigy Academy";
    if (TOKEN) {
      fetchTestimonials();
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "banner_image" && files.length > 0) {
      setForm((prev) => ({
        ...prev,
        banner_image: files[0],
        image_preview: URL.createObjectURL(files[0]),
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const resetForm = () => {
    setForm({
      id: null,
      name: "",
      place: "",
      description: "",
      rating: "",
      order_no: "",
      banner_image: null,
      image_preview: null,
    });
    const fileInput = document.querySelector('input[name="banner_image"]');
    if (fileInput) fileInput.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.rating) {
      return Swal.fire(
        "Validation Error",
        "Name, Testimonial and Rating are required!",
        "warning"
      );
    }

    setIsSubmitting(true);

    const formData = new FormData();
    if (form.id) formData.append("id", form.id);
    formData.append("name", form.name);
    formData.append("description", form.description);
    formData.append("rating", Number(form.rating));
    formData.append("place", form.place || "");
    formData.append("order_no", form.order_no || "");
    if (form.banner_image instanceof File) {
      formData.append("banner_image", form.banner_image);
    }

    try {
      const res = await axios.post(API_URLS.SAVE_TESTIMONIAL, formData, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.status_code === 200) {
        Swal.fire(
          "Success!",
          `Testimonial ${form.id ? "updated" : "added"} successfully!`,
          "success"
        );
        resetForm();
        await fetchTestimonials();
      } else {
        Swal.fire(
          "Error!",
          res.data.message || "Failed to save testimonial.",
          "error"
        );
      }
    } catch (err) {
      console.error("Error saving testimonial:", err);
      Swal.fire("Error!", "An error occurred. Check server logs.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (testimonial) => {
    setForm({
      id: testimonial.id,
      name: testimonial.name,
      place: testimonial.place || "",
      description: testimonial.description,
      rating: testimonial.rating,
      order_no: testimonial.order_no || "",
      banner_image: null,
      image_preview: testimonial.banner_image || null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleView = (testimonialId) => {
    setViewTestimonialId((prevId) =>
      prevId === testimonialId ? null : testimonialId
    );
  };

  return (
    <div className="py-4">
      <div className="row">
        <div className="col-md-3">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">
              {form.id ? "Edit Testimonial" : "Add Testimonial"}
            </h4>

            <div className="mb-2">
              <input
                className="form-control"
                name="name"
                placeholder="Enter name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-2">
              <input
                className="form-control"
                name="place"
                placeholder="Enter place"
                value={form.place}
                onChange={handleChange}
              />
            </div>
            <div className="mb-2">
              <textarea
                className="form-control"
                name="description"
                placeholder="Enter description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                required
              />
            </div>
            <div className="mb-2">
              <select
                className="form-select"
                name="rating"
                value={form.rating}
                onChange={handleChange}
                required
              >
                <option value="">Select</option>
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-2">
              <input
                className="form-control"
                name="order_no"
                placeholder="Enter order no"
                type="number"
                value={form.order_no}
                onChange={handleChange}
              />
            </div>

            {form.image_preview && (
              <div className="mb-2">
                <img
                  src={form.image_preview}
                  alt="Preview"
                  style={{
                    width: "100px",
                    height: "70px",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />
              </div>
            )}

            <div className="mb-3">
              <input
                type="file"
                className="form-control"
                name="banner_image"
                accept="image/*"
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary me-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : form.id ? "Update" : "Submit"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          </form>
        </div>

        <div className="col-md-9">
          <div className="table-responsive">
            <table className="table table-bordered align-middle text-center bg-white">
              <thead className="table-light">
                <tr>
                  <th>Order#</th>
                  <th>Name</th>
                  <th>Place</th>
                  <th style={{ width: "40%" }}>Testimonial</th>
                  <th>Rating</th>
                  <th>Image</th>
                  <th style={{ width: "120px" }}>Options</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">Loading...</td>
                  </tr>
                ) : testimonials.length > 0 ? (
                  testimonials.map((t) => (
                    <React.Fragment key={t.id}>
                      <tr>
                        <td>{t.order_no || "-"}</td>
                        <td>{t.name}</td>
                        <td>{t.place || "-"}</td>
                        <td className="text-start">
                          {t.description.length > 60
                            ? t.description.slice(0, 60) + "..."
                            : t.description}
                        </td>
                        <td>{t.rating}</td>
                        <td>
                          {t.banner_image && (
                            <img
                              src={t.banner_image}
                              alt="testimonial"
                              style={{
                                width: "100px",
                                height: "70px",
                                objectFit: "cover",
                              }}
                            />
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
                              className="btn btn-sm btn-outline-info"
                              onClick={() => handleView(t.id)}
                              title="View"
                            >
                              <i
                                className={
                                  viewTestimonialId === t.id
                                    ? "bi bi-eye-slash"
                                    : "bi bi-eye"
                                }
                              ></i>
                            </button>
                          </div>
                        </td>
                      </tr>

                      {viewTestimonialId === t.id && (
                        <tr style={{ backgroundColor: "#f8f9fa" }}>
                          <td colSpan="6" className="text-start p-3">
                            <h5>Full Details</h5>
                            <p>
                              <strong>Full Testimonial:</strong>
                              <br />
                              {t.description}
                            </p>
                            {t.banner_image && (
                              <div>
                                <strong>Image:</strong>
                                <br />
                                <img
                                  src={t.banner_image}
                                  alt="full view"
                                  className="img-fluid rounded mt-2"
                                  style={{ maxHeight: "200px" }}
                                />
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">No testimonials found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Testimonials;
