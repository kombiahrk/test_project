import React, { useState } from "react";

const Banners = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    subtitle: "",
    description: "",
    order: "",
    banner: null,
  });

  const [banners, setBanners] = useState([
    {
      id: 1,
      title: "Providing uniquely Mentored Mental Arithmetic Courses",
      subtitle: "",
      banner: "",
    },
    {
      id: 2,
      title: "Prodigy Academy",
      subtitle: "",
      banner: "",
    },
    {
      id: 3,
      title: "Making Students Stronger, more Confident",
      subtitle: "Control Their Life by Making them Prodigies",
      banner: "",
    },
    { id: 4, title: "Prodigies", subtitle: "", banner: "" },
    { id: 5, title: "test 1", subtitle: "test 2", banner: "" },
    { id: 6, title: "test", subtitle: "test 3", banner: "" },
    { id: 7, title: "testing", subtitle: "test", banner: "" },
    { id: 8, title: "test 123", subtitle: "test 3", banner: "" },
    { id: 9, title: "Demo", subtitle: "demo", banner: "" },
  ]);

  const [viewBanner, setViewBanner] = useState(null);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title) return alert("Please enter a title");

    if (form.id) {
      // Update
      setBanners((prev) =>
        prev.map((b) =>
          b.id === form.id
            ? {
                ...b,
                title: form.title,
                subtitle: form.subtitle,
                description: form.description,
                order: form.order,
                banner: form.banner
                  ? URL.createObjectURL(form.banner)
                  : b.banner,
              }
            : b
        )
      );
    } else {
      // Add new
      const newBanner = {
        id: banners.length + 1,
        title: form.title,
        subtitle: form.subtitle,
        description: form.description,
        order: form.order,
        banner: form.banner ? URL.createObjectURL(form.banner) : "",
      };
      setBanners((prev) => [...prev, newBanner]);
    }

    // Reset
    setForm({
      id: null,
      title: "",
      subtitle: "",
      description: "",
      order: "",
      banner: null,
    });
  };

  const handleEdit = (banner) => {
    setForm({
      id: banner.id,
      title: banner.title,
      subtitle: banner.subtitle,
      description: banner.description || "",
      order: banner.order || "",
      banner: null,
    });
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Left Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">
              {form.id ? "Edit Banner" : "Add Banner"}
            </h4>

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

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                name="description"
                rows="2"
                placeholder="Enter description"
                value={form.description}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="form-label">Order#</label>
              <input
                type="number"
                className="form-control"
                name="order"
                placeholder="Enter order no"
                value={form.order}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Banner</label>
              <input
                type="file"
                className="form-control"
                name="banner"
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary">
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
                    <th style={{ width: "30%" }}>Title</th>
                    <th style={{ width: "30%" }}>Subtitle</th>
                    <th style={{ width: "20%" }}>Banner</th>
                    <th style={{ width: "20%" }}>Options</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.map((b) => (
                    <React.Fragment key={b.id}>
                      <tr>
                        <td>{b.title}</td>
                        <td>{b.subtitle}</td>
                        <td>
                          {b.banner ? (
                            <img
                              src={b.banner}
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
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => handleEdit(b)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() =>
                              setViewBanner(viewBanner?.id === b.id ? null : b)
                            }
                          >
                            {viewBanner?.id === b.id ? (
                              <i className="bi bi-eye-slash"></i>
                            ) : (
                              <i className="bi bi-eye"></i>
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Row */}
                      {viewBanner?.id === b.id && (
                        <tr>
                          <td colSpan="4" className="bg-light text-start">
                            <p>
                              <strong>Title:</strong> {b.title}
                            </p>
                            <p>
                              <strong>Subtitle:</strong> {b.subtitle || "—"}
                            </p>
                            <p>
                              <strong>Description:</strong>{" "}
                              {b.description || "—"}
                            </p>
                            <p>
                              <strong>Order:</strong> {b.order || "—"}
                            </p>
                            {b.banner && (
                              <img
                                src={b.banner}
                                alt="banner"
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

export default Banners;
