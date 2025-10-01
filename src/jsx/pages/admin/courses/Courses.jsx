import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import axios from "axios";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";

const Courses = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    sub_title: "",
    description: "",
    order_no: "",
    course_image: null,
    preview: null,
  });

  const [courses, setCourses] = useState([]);

  // ✅ Fetch all courses
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get(`${API_BASE}/get-all-courses`);
      if (res.data.status_code === 200) {
        setCourses(res.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  // ✅ handle input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "course_image" && files.length > 0) {
      setForm((prev) => ({
        ...prev,
        course_image: files[0],
        preview: URL.createObjectURL(files[0]),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // ✅ handle description
  const handleDescriptionChange = (value) => {
    setForm((prev) => ({
      ...prev,
      description: value,
    }));
  };

  // ✅ Submit add/update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) return alert("Please enter a title");

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("sub_title", form.sub_title);
    formData.append("description", form.description);
    formData.append("order_no", form.order_no);

    if (form.course_image) {
      formData.append("course_image", form.course_image);
    }
    if (form.id) {
      formData.append("id", form.id);
    }

    try {
      if (form.id) {
        await axios.post(`${API_BASE}/update-course`, formData);
      } else {
        await axios.post(`${API_BASE}/add-course`, formData);
      }

      fetchCourses();
      resetForm();
    } catch (err) {
      console.error("Error saving course:", err);
    }
  };

  // ✅ Reset form
  const resetForm = () => {
    setForm({
      id: null,
      title: "",
      sub_title: "",
      description: "",
      order_no: "",
      course_image: null,
      preview: null,
    });
  };

  // ✅ Edit (View API)
  const handleEdit = async (id) => {
    try {
      const formData = new FormData();
      formData.append("id", id);
      const res = await axios.post(`${API_BASE}/view-course`, formData);

      if (res.data.status_code === 200) {
        const c = res.data.data;
        setForm({
          id: c.id,
          title: c.title || "",
          sub_title: c.sub_title || "",
          description: c.description || "",
          order_no: c.order_no || "",
          course_image: null,
          preview: c.course_image
            ? `${API_BASE}/images/${c.course_image}`
            : null,
        });
      }
    } catch (err) {
      console.error("Error loading course:", err);
    }
  };

  // ✅ Enable/Disable course
  const handleToggle = async (id) => {
    try {
      const formData = new FormData();
      formData.append("id", id);
      await axios.post(`${API_BASE}/enable-disable-course`, formData);
       console.log("Toggle Response:", res.data);
      fetchCourses();
    } catch (err) {
      console.error("Error toggling course:", err);
    }
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Left Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{form.id ? "Edit Course" : "Add Course"}</h4>

            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-control"
                name="title"
                value={form.title}
                onChange={handleChange}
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
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <ReactQuill
                theme="snow"
                value={form.description}
                onChange={handleDescriptionChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Order No</label>
              <input
                type="number"
                className="form-control"
                name="order_no"
                value={form.order_no}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Course Image</label>
              <input
                type="file"
                className="form-control"
                name="course_image"
                onChange={handleChange}
              />
            </div>

            {form.preview && (
              <div className="mb-3 text-center">
                <img
                  src={form.preview}
                  alt="preview"
                  style={{ height: "120px", objectFit: "cover" }}
                  className="img-fluid rounded"
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary w-30">
              {form.id ? "Update" : "Submit"}
            </button>
          </form>
        </div>

        {/* Right Table */}
        <div className="col-md-8">
          <div className="table-responsive">
            <table className="table table-bordered align-middle text-center mb-0 bg-white">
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
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td>{c.title}</td>
                    <td>{c.sub_title || "—"}</td>
                    <td>
                      {c.course_image ? (
                        <img
                          src={`${API_BASE}/images/${c.course_image}`}
                          alt="course"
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
                        className="btn btn-sm btn-outline-warning me-2"
                        onClick={() => handleToggle(c.id)}
                      >
                        {c.is_active ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
                {courses.length === 0 && (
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
