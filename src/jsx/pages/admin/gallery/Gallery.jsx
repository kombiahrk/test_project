import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "https://darkviolet-sardine-199164.hostingersite.com/api";
const IMG_BASE = "https://darkviolet-sardine-199164.hostingersite.com/gallery/";

const Gallery = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    subtitle: "",
    description: "",
    order: "",
    album: null,
  });

  const [albums, setAlbums] = useState([]);
  const [viewAlbum, setViewAlbum] = useState(null);

  const token = "Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."; // 🔑 your token

  // Fetch albums from API
  const fetchAlbums = async () => {
    try {
      const res = await axios.get(`${API_BASE}/get-all-gallery`, {
        headers: { Authorization: token },
      });
      console.log("Albums API Response:", res.data);
      if (res.data.status_code === 200) {
        setAlbums(res.data.data.data); // albums array inside pagination
      }
    } catch (err) {
      console.error("Error fetching albums:", err);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // Save album (Add / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) return alert("Please enter a title");

    try {
      const formData = new FormData();
      if (form.id) formData.append("id", form.id);
      formData.append("title", form.title);
      formData.append("sub_title", form.subtitle);
      formData.append("description", form.description);
      formData.append("order_no", form.order);

      // Only append file if user selected a new one
      if (form.album instanceof File) {
        formData.append("banner_image", form.album);
      }

      const res = await axios.post(`${API_BASE}/save-gallery`, formData, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Save Album Response:", res.data);

      if (res.data.status_code === 200) {
        alert(form.id ? "Album Updated Successfully ✅" : "Album Added Successfully ✅");
        fetchAlbums(); // refresh list
        setForm({ id: null, title: "", subtitle: "", description: "", order: "", album: null });

        // Reset file input manually
        const fileInput = document.querySelector('input[name="album"]');
        if (fileInput) fileInput.value = null;
      } else {
        alert("Failed to save album. Check console for details.");
      }
    } catch (err) {
      console.error("Error saving album:", err);
      alert("Error saving album. Check console for details.");
    }
  };

  // Edit Album
  const handleEdit = (album) => {
    setForm({
      id: album.id,
      title: album.title,
      subtitle: album.sub_title || "",
      description: album.description || "",
      order: album.order_no || "",
      album: null, // do not prefill file
    });

    // Scroll to form
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Enable / Disable album
  const toggleAlbum = async (album) => {
    try {
      const res = await axios.post(
        `${API_BASE}/enable-disable-gallery`,
        { id: album.id },
        { headers: { Authorization: token } }
      );

      if (res.data.status_code === 200) {
        alert(`Album ${album.is_active ? "Disabled" : "Enabled"} Successfully`);
        fetchAlbums();
      }
    } catch (err) {
      console.error("Error toggling album:", err);
    }
  };

  // View Album
  const handleView = async (album) => {
    if (viewAlbum?.id === album.id) {
      setViewAlbum(null);
      return;
    }
    try {
      const res = await axios.post(
        `${API_BASE}/view-gallery`,
        { id: album.id },
        { headers: { Authorization: token } }
      );
      if (res.data.status_code === 200) {
        setViewAlbum({ ...album, details: res.data.data });
      }
    } catch (err) {
      console.error("Error viewing album:", err);
    }
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Left Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">{form.id ? "Edit Album" : "Add Album"}</h4>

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
              <label className="form-label">Album Image</label>
              <input
                type="file"
                className="form-control"
                name="album"
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-success">
              {form.id ? "Update" : "Submit"}
            </button>
          </form>
        </div>

        {/* Right Table */}
        <div className="col-md-8">
          <div className="table-responsive">
            <table className="table table-bordered align-middle text-center bg-white shadow-sm">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Subtitle</th>
                  <th>Album</th>
                  <th>Status</th>
                  <th>Options</th>
                </tr>
              </thead>
              <tbody>
                {albums.map((a) => (
                  <React.Fragment key={a.id}>
                    <tr>
                      <td>{a.title}</td>
                      <td>{a.sub_title || "-"}</td>
                      <td>
                        {a.banner_image ? (
                          <img
                            src={`${IMG_BASE}${a.banner_image}`}
                            alt="album"
                            style={{
                              width: "100px",
                              height: "70px",
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>
                        {a.is_active ? (
                          <span className="badge bg-success">Active</span>
                        ) : (
                          <span className="badge bg-secondary">Inactive</span>
                        )}
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => handleEdit(a)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleView(a)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => toggleAlbum(a)}
                        >
                          {a.is_active ? (
                            <i className="bi bi-toggle-off"></i>
                          ) : (
                            <i className="bi bi-toggle-on"></i>
                          )}
                        </button>
                      </td>
                    </tr>

                    {/* Expanded row for View */}
                    {viewAlbum?.id === a.id && (
                      <tr>
                        <td colSpan="5" className="bg-light text-start">
                          <p>
                            <strong>Title:</strong> {a.title}
                          </p>
                          <p>
                            <strong>Subtitle:</strong> {a.sub_title || "—"}
                          </p>
                          <p>
                            <strong>Description:</strong> {a.description || "—"}
                          </p>
                          <p>
                            <strong>Order:</strong> {a.order_no || "—"}
                          </p>
                          {a.banner_image && (
                            <img
                              src={`${IMG_BASE}${a.banner_image}`}
                              alt="album"
                              style={{
                                maxWidth: "100%",
                                maxHeight: "200px",
                                objectFit: "cover",
                                borderRadius: "6px",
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
  );
};

export default Gallery;
