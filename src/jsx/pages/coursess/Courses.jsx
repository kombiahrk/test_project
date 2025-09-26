import React, { useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const Courses = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    subtitle: "",
    description: "",
    order: "",
    image: null,
    preview: null,
  });

  const [courses, setCourses] = useState([
    {
      id: 1,
      title: "Abacus",
      subtitle: "",
      description: "",
      order: 1,
      image: "https://via.placeholder.com/120x80?text=Album20",
    },
    {
      id: 2,
      title: "Math Concepts",
      subtitle: "",
      description: "",
      order: 2,
      image: "https://via.placeholder.com/120x80?text=Album20",
    },
    {
      id: 3,
      title: "Khushi Seekh",
      subtitle: "",
      description: "",
      order: 3,
      image: "https://via.placeholder.com/120x80?text=Album20",
    },
    {
      id: 4,
      title: "eGROWS",
      subtitle: "Learn from Experts",
      description: "",
      order: 3,
      image: "https://via.placeholder.com/120x80?text=Album20",
    },
  ]);

  const [viewCourse, setViewCourse] = useState(null);

  // handle change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image" && files.length > 0) {
      setForm((prev) => ({
        ...prev,
        image: files[0],
        preview: URL.createObjectURL(files[0]),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // handle description for Quill
  const handleDescriptionChange = (value) => {
    setForm((prev) => ({
      ...prev,
      description: value,
    }));
  };

  // submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title) return alert("Please enter a title");

    if (form.id) {
      // update
      setCourses((prev) =>
        prev.map((c) =>
          c.id === form.id
            ? {
                ...c,
                title: form.title,
                subtitle: form.subtitle,
                description: form.description,
                order: form.order,
                image: form.image ? form.preview : c.image,
              }
            : c
        )
      );
    } else {
      // add new
      const newCourse = {
        id: courses.length + 1,
        title: form.title,
        subtitle: form.subtitle,
        description: form.description,
        order: form.order,
        image: form.image ? form.preview : "",
      };
      setCourses((prev) => [...prev, newCourse]);
    }

    // reset form
    setForm({
      id: null,
      title: "",
      subtitle: "",
      description: "",
      order: "",
      image: null,
      preview: null,
    });
  };

  // edit
  const handleEdit = (course) => {
    setForm({
      id: course.id,
      title: course.title,
      subtitle: course.subtitle,
      description: course.description || "",
      order: course.order || "",
      image: null,
      preview: course.image || null,
    });
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Left Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">
              {form.id ? "Edit Course" : "Course"}
            </h4>

            {/* Title */}
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-control"
                name="title"
                placeholder="Enter title"
                value={form.title}
                onChange={handleChange}
              />
            </div>

            {/* Subtitle */}
            <div className="mb-3">
              <label className="form-label">Subtitle</label>
              <input
                type="text"
                className="form-control"
                name="subtitle"
                placeholder="Enter subtitle"
                value={form.subtitle}
                onChange={handleChange}
              />
            </div>

            {/* Description (Quill) */}
            <div className="mb-3">
                  <label className="form-label fw-semibold">Description</label>
                  <ReactQuill
                    theme="snow"
                    value={form.description}
                    onChange={handleDescriptionChange}
                    
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Order#</label>
                  <input
                    type="number"
                    name="order"
                    value={form.order}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="Enter order no"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Course Image</label>
                  <input
                    type="file"
                    name="image"
                    onChange={handleChange}
                    className="form-control"
                  />
              </div>
            

            {/* Preview */}
            {form.preview && (
              <div className="mb-3 text-center">
                <img
                  src={form.preview}
                  alt="preview"
                  className="img-fluid rounded"
                  style={{ height: "120px", objectFit: "cover" }}
                />
              </div>
            )}

            {/* Submit */}
            <button type="submit" className="btn btn-primary w-30">
              {form.id ? "Update" : "Submit"}
            </button>
          </form>
        </div>

        {/* Right Table */}
        <div className="col-md-8">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-bordered align-middle text-center mb-0 bg-white">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "25%" }}>Title</th>
                    <th style={{ width: "25%" }}>Subtitle</th>
                    <th style={{ width: "25%" }}>Image</th>
                    <th style={{ width: "25%" }}>Options</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((c) => (
                    <React.Fragment key={c.id}>
                      <tr>
                        <td>{c.title}</td>
                        <td>{c.subtitle || "—"}</td>
                        <td>
                          {c.image ? (
                            <img
                              src={c.image}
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
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => handleEdit(c)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() =>
                              setViewCourse(viewCourse?.id === c.id ? null : c)
                            }
                          >
                            {viewCourse?.id === c.id ? (
                              <i className="bi bi-eye-slash"></i>
                            ) : (
                              <i className="bi bi-eye"></i>
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded row */}
                      {viewCourse?.id === c.id && (
                        <tr>
                          <td colSpan="4" className="bg-light text-start">
                            <p>
                              <strong>Title:</strong> {c.title}
                            </p>
                            <p>
                              <strong>Subtitle:</strong> {c.subtitle || "—"}
                            </p>
                            <p>
                              <strong>Description:</strong>{" "}
                              {c.description || "—"}
                            </p>
                            <p>
                              <strong>Order:</strong> {c.order || "—"}
                            </p>
                            {c.image && (
                              <img
                                src={c.image}
                                alt="course"
                                style={{
                                  maxWidth: "100%",
                                  maxHeight: "200px",
                                  objectFit: "cover",
                                }}
                              />
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Courses;
