import React, { useState } from "react";

const SocialMediaLinks = () => {
  const [form, setForm] = useState({
    id: null,
    social: "",
    link: "",
    order: "",
  });

  const [links, setLinks] = useState([
    { id: 1, social: "facebook", link: "https://facebook.com", order: 1 },
    { id: 2, social: "youtube", link: "https://youtube.com", order: 2 },
  ]);

  const [view, setView] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.social || !form.link) return alert("Fill all fields");

    if (form.id) {
      // update
      setLinks((prev) =>
        prev.map((l) =>
          l.id === form.id
            ? { ...l, social: form.social, link: form.link, order: form.order }
            : l
        )
      );
    } else {
      // add
      const newLink = {
        id: links.length + 1,
        social: form.social,
        link: form.link,
        order: form.order,
      };
      setLinks((prev) => [...prev, newLink]);
    }

    // reset
    setForm({ id: null, social: "", link: "", order: "" });
  };

  const handleEdit = (item) => {
    setForm(item);
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Left Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">
              {form.id ? "Edit Social Media" : "Social Media Links"}
            </h4>

            <div className="mb-3">
              <label className="form-label">Social Media</label>
              <select
                className="form-select"
                name="social"
                value={form.social}
                onChange={handleChange}
              >
                <option value="">Select Socialmedia</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="twitter">Twitter</option>
                <option value="linkedin">LinkedIn</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Link</label>
              <input
                type="text"
                className="form-control"
                name="link"
                placeholder="Enter Link"
                value={form.link}
                onChange={handleChange}
              />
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
                    <th>Social Media</th>
                    <th>Link</th>
                    <th>Order#</th>
                    <th>Options</th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((item) => (
                    <React.Fragment key={item.id}>
                      <tr>
                        <td>
                          {item.social === "facebook" && (
                            <i className="bi bi-facebook fs-4"></i>
                          )}
                          {item.social === "instagram" && (
                            <i className="bi bi-instagram fs-4"></i>
                          )}
                          {item.social === "youtube" && (
                            <i className="bi bi-youtube fs-4"></i>
                          )}
                          {item.social === "twitter" && (
                            <i className="bi bi-twitter fs-4"></i>
                          )}
                          {item.social === "linkedin" && (
                            <i className="bi bi-linkedin fs-4"></i>
                          )}
                        </td>
                        <td>
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Click me
                          </a>
                        </td>
                        <td>{item.order}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => handleEdit(item)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() =>
                              setView(view?.id === item.id ? null : item)
                            }
                          >
                            {view?.id === item.id ? (
                              <i className="bi bi-eye-slash"></i>
                            ) : (
                              <i className="bi bi-eye"></i>
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Row */}
                      {view?.id === item.id && (
                        <tr>
                          <td colSpan="4" className="bg-light text-start">
                            <p>
                              <strong>Social Media:</strong> {item.social}
                            </p>
                            <p>
                              <strong>Link:</strong>{" "}
                              <a href={item.link} target="_blank" rel="noreferrer">
                                {item.link}
                              </a>
                            </p>
                            <p>
                              <strong>Order:</strong> {item.order}
                            </p>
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

export default SocialMediaLinks;
