import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import axios from "axios";

const API_BASE =
  "https://darkviolet-sardine-199164.hostingersite.com/api";
const TOKEN =
  "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczovL2Rhcmt2aW9sZXQtc2FyZGluZS0xOTkxNjQuaG9zdGluZ2Vyc2l0ZS5jb20vYXBpL2xvZ2luIiwiaWF0IjoxNzU5MjAxNzczLCJleHAiOjE3NTkyMDUzNzMsIm5iZiI6MTc1OTIwMTc3MywianRpIjoiUnBZQUZXTWlvbklUTjhzOSIsInN1YiI6IjUyOSIsInBydiI6IjIzYmQ1Yzg5NDlmNjAwYWRiMzllNzAxYzQwMDg3MmRiN2E1OTc2ZjcifQ.36djXTn2b-d_Od-Zk6UyuFm30tJaa3Z_5MOvaHN96ug";

const Courses = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    sub_title: "",
    description: "",
    order_no: "",
    course_image: null,
    preview: null,
    old_course_image: null,
  });

  const [courses, setCourses] = useState([]);
  const [errors, setErrors] = useState({}); // <-- inline validation errors

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get(`${API_BASE}/get-all-courses`, {
        headers: { Authorization: TOKEN },
      });
      if (res.data.status_code === 200) setCourses(res.data.data || []);
    } catch (err) {
      console.error("Fetch courses error:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "course_image" && files.length > 0) {
      setForm((prev) => ({
        ...prev,
        course_image: files[0],
        preview: URL.createObjectURL(files[0]),
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDescriptionChange = (value) => {
    setForm((prev) => ({ ...prev, description: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let tempErrors = {};

    // Inline validation
    if (!form.title.trim()) tempErrors.title = "Title is required";
    if (!form.sub_title.trim()) tempErrors.sub_title = "Subtitle is required";

    
    if (!form.course_image && !form.id)
      tempErrors.course_image = "Course image is required";

    setErrors(tempErrors);
    if (Object.keys(tempErrors).length > 0) return;

    // Submit form
    const formData = new FormData();
    if (form.id) formData.append("id", form.id);
    formData.append("title", form.title);
    formData.append("sub_title", form.sub_title);
    formData.append("description", form.description);
    formData.append("order_no", form.order_no || 0);

    if (form.course_image) formData.append("banner_image", form.course_image);
    else if (form.old_course_image)
      formData.append("old_course_image", form.old_course_image);

    try {
      const res = await axios.post(`${API_BASE}/save-course`, formData, {
        headers: { "Content-Type": "multipart/form-data", Authorization: TOKEN },
      });

      if (res.data.status_code === 200) {
        fetchCourses();
        resetForm();
        setErrors({});
      } else {
        setErrors({ submit: res.data.message || "Save failed" });
      }
    } catch (err) {
      setErrors({ submit: "Server error. Check console for details." });
      console.error(err);
    }
  };

  const resetForm = () => {
    setForm({
      id: null,
      title: "",
      sub_title: "",
      description: "",
      order_no: "",
      course_image: null,
      preview: null,
      old_course_image: null,
    });
    setErrors({});
  };

  const handleEdit = async (id) => {
    try {
      const formData = new FormData();
      formData.append("id", id);
      const res = await axios.post(`${API_BASE}/view-course`, formData, {
        headers: { "Content-Type": "multipart/form-data", Authorization: TOKEN },
      });

      if (res.data.status_code === 200) {
        const c = res.data.data;
        setForm({
          id: c.id,
          title: c.title || "",
          sub_title: c.sub_title || "",
          description: c.description || "",
          order_no: c.order_no || "",
          course_image: null,
          preview: c.course_image ? `${API_BASE}/images/${c.course_image}` : null,
          old_course_image: c.course_image || null,
        });
        setErrors({});
      } else {
        setErrors({ submit: "Failed to load course" });
      }
    } catch (err) {
      console.error("View-course error:", err);
    }
  };

  const handleToggle = async (id) => {
    try {
      const formData = new FormData();
      formData.append("id", id);
      const res = await axios.post(`${API_BASE}/enable-disable-course`, formData, {
        headers: { "Content-Type": "multipart/form-data", Authorization: TOKEN },
      });

      if (res.data.status_code === 200) {
        setCourses((prev) =>
          prev.map((c) =>
            c.id === id ? { ...c, is_active: c.is_active ? 0 : 1 } : c
          )
        );
      } else {
        setErrors({ submit: "Toggle failed" });
      }
    } catch (err) {
      console.error("Enable-disable error:", err);
    }
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4>{form.id ? "Edit Course" : "Add Course"}</h4>

            <div className="mb-3">
              <label>Title</label>
              <input
                type="text"
                className={`form-control ${errors.title ? "is-invalid" : ""}`}
                name="title"
                value={form.title}
                onChange={handleChange}
              />
              {errors.title && (
                <div className="invalid-feedback">{errors.title}</div>
              )}
            </div>

            <div className="mb-3">
  <label>Subtitle</label>
  <input
    type="text"
    className={`form-control ${errors.sub_title ? "is-invalid" : ""}`}
    name="sub_title"
    value={form.sub_title}
    onChange={handleChange}
  />
  {errors.sub_title && (
    <div className="invalid-feedback">{errors.sub_title}</div>
  )}
</div>

            <div className="mb-3">
              <label>Description</label>
              <ReactQuill
                value={form.description}
                onChange={handleDescriptionChange}
                className={errors.description ? "border border-danger" : ""}
              />
              {errors.description && (
                <small className="text-danger">{errors.description}</small>
              )}
            </div>

            <div className="mb-3">
              <label>Order No</label>
              <input
                type="number"
                className="form-control"
                name="order_no"
                value={form.order_no}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label>Course Image</label>
              <input
                type="file"
                className={`form-control ${
                  errors.course_image ? "is-invalid" : ""
                }`}
                name="course_image"
                onChange={handleChange}
              />
              {errors.course_image && (
                <div className="invalid-feedback">{errors.course_image}</div>
              )}
            </div>

            {form.preview && (
              <div className="mb-3">
                <img
                  src={form.preview}
                  alt="preview"
                  style={{ height: "120px", objectFit: "cover" }}
                  className="img-fluid rounded"
                />
              </div>
            )}

            {errors.submit && (
              <div className="text-danger mb-2">{errors.submit}</div>
            )}

            <button type="submit" className="btn btn-primary w-50">
              {form.id ? "Update Course" : "Add Course"}
            </button>
          </form>
        </div>

        {/* Table */}
        <div className="col-md-8">
          <div className="table-responsive">
            <table className="table table-bordered text-center align-middle">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Subtitle</th>
                  <th>Image</th>
                  <th>Status</th>
                  <th>Options</th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? (
                  courses.map((c) => (
                    <tr key={c.id}>
                      <td>{c.title}</td>
                      <td>{c.sub_title || "—"}</td>
                      <td>
                        {c.course_image ? (
                          <img
                            src={`${API_BASE}/images/${c.course_image}`}
                            alt=""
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
                        <span
                          className={`badge ${
                            c.is_active ? "bg-success" : "bg-danger"
                          }`}
                        >
                          {c.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleEdit(c.id)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => handleToggle(c.id)}
                        >
                          <i
                            className={`bi ${
                              c.is_active ? "bi-eye-slash" : "bi-eye"
                            }`}
                          ></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">No courses found</td>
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

export default Courses;
