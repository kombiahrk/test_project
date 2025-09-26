import React, { useState } from "react";

const Gallery = () => {
  const [form, setForm] = useState({
    id: null,
    title: "",
    subtitle: "",
    description: "",
    order: "",
    album: null,
  });

  const [albums, setAlbums] = useState([
    {
      id: 1,
      title: "Prodigies over the years",
      subtitle: "",
      album: "https://via.placeholder.com/120x80?text=Album1",
      description: "A journey through time",
      order: 1,
    },
    {
      id: 2,
      title: "Our Little Buds",
      subtitle: "",
      album: "https://via.placeholder.com/120x80?text=Album2",
      description: "Cute moments",
      order: 2,
    },
    {
      id: 3,
      title: "Awards 2025",
      subtitle: "",
      album: "https://via.placeholder.com/120x80?text=Album3",
      description: "Celebrating success",
      order: 3,
    },
    { id: 4, title: "Our Mentors", album: "https://via.placeholder.com/120x80?text=Album4", }, 
    { id: 5, title: "Happy Moments", album: "https://via.placeholder.com/120x80?text=Album5", }, 
    { id: 6, title: "Our Rockstars", album: "https://via.placeholder.com/120x80?text=Album6", }, 
    { id: 7, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album7", }, 
    { id: 8, title: "Procession 2025", album: "https://via.placeholder.com/120x80?text=Album8", }, 
    { id: 9, title: "Mentor Speech", album: "https://via.placeholder.com/120x80?text=Album9", }, 
    { id: 10, title: "Imminent Pr with Prodigies", album: "https://via.placeholder.com/120x80?text=Album10", },
    { id: 11, title: "Parent's Feedback", album: "https://via.placeholder.com/120x80?text=Album11", },
    { id: 12, title: "Pr 2025 @Rajakilpakkam", album: "https://via.placeholder.com/120x80?text=Album12", },
    { id: 13, title: "Our Team", album: "https://via.placeholder.com/120x80?text=Album13", },
    { id: 14, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album14", },
    { id: 15, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album15", },
    { id: 16, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album16", },
    { id: 17, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album17", },
    { id: 18, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album18", },
    { id: 19, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album19", },
    { id: 20, title: "Parent’s Feedback", album: "https://via.placeholder.com/120x80?text=Album20", },
  ]);

  const [viewAlbum, setViewAlbum] = useState(null);

  // ✅ Handle form input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // ✅ Handle submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title) return alert("Please enter a title");

    if (form.id) {
      // Update
      setAlbums((prev) =>
        prev.map((a) =>
          a.id === form.id
            ? {
                ...a,
                title: form.title,
                subtitle: form.subtitle,
                description: form.description,
                order: form.order,
                album: form.album ? URL.createObjectURL(form.album) : a.album,
              }
            : a
        )
      );
    } else {
      // Add new
      const newAlbum = {
        id: albums.length + 1,
        title: form.title,
        subtitle: form.subtitle,
        description: form.description,
        order: form.order,
        album: form.album ? URL.createObjectURL(form.album) : "",
      };
      setAlbums((prev) => [...prev, newAlbum]);
    }

    // Reset
    setForm({
      id: null,
      title: "",
      subtitle: "",
      description: "",
      order: "",
      album: null,
    });
  };

  // ✅ Edit Album
  const handleEdit = (album) => {
    setForm({
      id: album.id,
      title: album.title,
      subtitle: album.subtitle || "",
      description: album.description || "",
      order: album.order || "",
      album: null,
    });
  };

  // ✅ View Album
  const handleView = (album) => {
    setViewAlbum(viewAlbum?.id === album.id ? null : album);
  };

  // ✅ Add Images (for now just alert, can be expanded later)
  const handleAddImages = (album) => {
    alert(`Add images to album: ${album.title}`);
  };

  return (
    <div className=" mt-4">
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
              <label className="form-label">Album</label>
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
                  <th style={{ width: "25%" }}>Title</th>
                  <th style={{ width: "25%" }}>Subtitle</th>
                  <th style={{ width: "20%" }}>Album</th>
                  <th style={{ width: "30%" }}>Options</th>
                </tr>
              </thead>
              <tbody>
                {albums.map((a) => (
                  <React.Fragment key={a.id}>
                    <tr>
                      <td>{a.title}</td>
                      <td>{a.subtitle}</td>
                      <td>
                        {a.album ? (
                          <img
                            src={a.album}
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
                        <button
                          className="btn btn-sm btn-outline-success me-2"
                          onClick={() => handleEdit(a)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleAddImages(a)}
                        >
                          <i className="bi bi-image"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => handleView(a)}
                        >
                          {viewAlbum?.id === a.id ? (
                            <i className="bi bi-eye-slash"></i>
                          ) : (
                            <i className="bi bi-eye"></i>
                          )}
                        </button>
                      </td>
                    </tr>

                    {/* Expanded row for View */}
                    {viewAlbum?.id === a.id && (
                      <tr>
                        <td colSpan="4" className="bg-light text-start">
                          <p>
                            <strong>Title:</strong> {a.title}
                          </p>
                          <p>
                            <strong>Subtitle:</strong> {a.subtitle || "—"}
                          </p>
                          <p>
                            <strong>Description:</strong> {a.description || "—"}
                          </p>
                          <p>
                            <strong>Order:</strong> {a.order || "—"}
                          </p>
                          {a.album && (
                            <img
                              src={a.album}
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
