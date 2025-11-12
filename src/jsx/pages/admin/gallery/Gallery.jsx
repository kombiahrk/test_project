import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import { DOMAIN_URL } from "../../../constant/Constants";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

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
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const token = useMemo(() => {
    const userDetails = localStorage.getItem("userDetails");
    if (!userDetails) return null;
    try {
      return `Bearer ${JSON.parse(userDetails)?.idToken || ""}`;
    } catch {
      return null;
    }
  }, []);

  // ✅ Helper to detect video files
  const isVideoFile = (url) => {
    if (!url) return false;
    const ext = url.split(".").pop().toLowerCase();
    return ["mp4", "mov", "avi", "mkv", "webm"].includes(ext);
  };

  // Fetch albums
  const fetchAlbums = async () => {
    if (!token) return;
    try {
      const res = await axios.get(API_URLS.GET_ALL, {
        headers: { Authorization: token },
      });
      if (res.data?.status_code === 200) {
        setAlbums(res.data?.data || []);
      }
    } catch (err) {
      console.error("Error fetching albums:", err);
    }
  };

  useEffect(() => {
    document.title = "Gallery | Prodigy Academy";
    fetchAlbums();
  }, [token]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const resetForm = () => {
    setForm({
      id: null,
      title: "",
      subtitle: "",
      description: "",
      order: "",
      album: null,
    });
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");

    if (!form.title.trim()) {
      setError("⚠️ Please enter a title");
      return;
    }

    try {
      const formData = new FormData();
      if (form.id) formData.append("id", form.id);
      formData.append("title", form.title);
      formData.append("sub_title", form.subtitle);
      formData.append("description", form.description);
      formData.append("order_no", form.order);
      if (form.album instanceof File)
        formData.append("banner_image", form.album);

      const res = await axios.post(API_URLS.SAVE, formData, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data?.status_code === 200) {
        setSuccess(
          form.id
            ? "✅ Album updated successfully!"
            : "✅ Album added successfully!"
        );
        fetchAlbums();
        resetForm();
        setTimeout(() => setSuccess(""), 3000); // auto-hide
      } else {
        setError("❌ Failed to save album. Try again.");
      }
    } catch (err) {
      console.error("Error saving album:", err);
      setError("❌ Error saving album. Check console.");
    }
  };

  const handleEdit = (album) => {
    setForm({
      id: album.id,
      title: album.title,
      subtitle: album.sub_title || "",
      description: album.description || "",
      order: album.order_no || "",
      album: null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleAlbum = async (album) => {
    if (!token) return;
    setAlbums((prev) =>
      prev.map((a) =>
        a.id === album.id ? { ...a, is_active: !a.is_active } : a
      )
    );
    try {
      await axios.post(
        API_URLS.TOGGLE,
        { id: album.id },
        { headers: { Authorization: token } }
      );
    } catch (err) {
      console.error("Error toggling album:", err);
      fetchAlbums();
    }
  };

  const handleView = async (album) => {
    if (viewAlbum?.id === album.id) return setViewAlbum(null);
    try {
      const res = await axios.post(
        API_URLS.VIEW,
        { id: album.id },
        { headers: { Authorization: token } }
      );
      if (res.data?.status_code === 200)
        setViewAlbum({ ...album, details: res.data.data });
    } catch (err) {
      console.error("Error viewing album:", err);
    }
  };

  return (
    <div className="mt-4 row">
      {/* Form */}
      <div className="col-md-4">
        <form onSubmit={handleSubmit}>
          <h4 className="mb-3">{form.id ? "Edit Album" : "Add Album"}</h4>

          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          {["title", "subtitle", "description", "order"].map((f) => (
            <div className="mb-3" key={f}>
              <label className="form-label">
                {f.replace("_", " ").toUpperCase()}
              </label>
              {f === "description" ? (
                <textarea
                  className="form-control"
                  name={f}
                  value={form[f]}
                  onChange={handleChange}
                  rows="2"
                />
              ) : (
                <input
                  className="form-control"
                  type={f === "order" ? "number" : "text"}
                  name={f}
                  value={form[f]}
                  onChange={handleChange}
                />
              )}
            </div>
          ))}

          <div className="mb-3">
            <label className="form-label">Album Image / Video</label>
            <input
              type="file"
              className="form-control"
              name="album"
              ref={fileInputRef}
              onChange={handleChange}
              accept="image/*,video/*"
            />
          </div>

          <button type="submit" className="btn btn-success">
            {form.id ? "Update" : "Submit"}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="col-md-8">
        <div className="table-responsive">
          <table className="table table-bordered align-middle text-center bg-white shadow-sm">
            <thead className="table-light">
              <tr>
                <th>Order#</th>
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
                    <td>{a.order_no || "-"}</td>
                    <td>{a.title}</td>
                    <td>{a.sub_title || "-"}</td>
                    <td>
                      {a.banner_image ? (
                        isVideoFile(a.banner_image) ? (
                          <video
                            src={a.banner_image}
                            width="100"
                            height="70"
                            controls
                            style={{ borderRadius: 4, objectFit: "cover" }}
                          />
                        ) : (
                          <img
                            src={`${a.banner_image}`}
                            alt="album"
                            style={{
                              width: 100,
                              height: 70,
                              objectFit: "cover",
                              borderRadius: 4,
                            }}
                          />
                        )
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          a.is_active ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {a.is_active ? "Active" : "Inactive"}
                      </span>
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

                  {viewAlbum?.id === a.id && (
                    <tr>
                      <td colSpan={5} className="bg-light text-start">
                        <p>
                          <strong>Title:</strong>{" "}
                          {viewAlbum.details?.title || "—"}
                        </p>
                        <p>
                          <strong>Subtitle:</strong>{" "}
                          {viewAlbum.details?.sub_title || "—"}
                        </p>
                        <p>
                          <strong>Description:</strong>{" "}
                          {viewAlbum.details?.description || "—"}
                        </p>
                        <p>
                          <strong>Order:</strong>{" "}
                          {viewAlbum.details?.order_no || "—"}
                        </p>

                        {viewAlbum.details?.banner_image &&
                          (isVideoFile(viewAlbum.details.banner_image) ? (
                            <video
                              src={viewAlbum.details.banner_image}
                              controls
                              style={{
                                maxWidth: "100%",
                                maxHeight: 300,
                                borderRadius: 6,
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <img
                              src={`${viewAlbum.details.banner_image}`}
                              alt="album"
                              style={{
                                maxWidth: "100%",
                                maxHeight: 300,
                                objectFit: "cover",
                                borderRadius: 6,
                              }}
                            />
                          ))}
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
  );
};

export default Gallery;
