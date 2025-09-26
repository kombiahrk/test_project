import React, { useState } from "react";

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([
    {
      id: 1,
      name: "Parthasarathy Muthukumaran",
      place: "Cuddalore",
      testimonial:
        "Prodigy had been developed with a true passion, sincere dedication and the concept which triggers the special power of human logic system, memory and intelligence.",
      rating: 5,
      order: 1,
      image: "https://via.placeholder.com/100x70.png?text=User1",
    },
    {
      id: 2,
      name: "Suresh Kaliyaperumal",
      place: "",
      testimonial:
        "High level dedication passion.. I am sure this venture will go places. Dear Parents ur kids are in safe hands.",
      rating: 5,
      order: 2,
      image: "https://via.placeholder.com/100x70.png?text=User2",
    },
    {
      id: 3,
      name: "Rawat.RK",
      place: "",
      testimonial:
        "It speaks volume if the child keeps waiting the days of his class and feels happy after coming back from class after getting stars and smiles. I personally observed positive improvement in my kid. My hearty congratulations to you for your achievements in getting new milestone.",
      rating: 5,
      order: 3,
      image: "https://via.placeholder.com/100x70.png?text=User3",
    },
    { id: 4,
      name: "Bhuvaneswari Balakrish", 
      place: "",
       testimonial: "I owe you a debt of gratitude for all that you have done for my son. Thank you sir & Madam.",
        rating: 5, 
        image: "https://via.placeholder.com/100x70.png?text=User3", }, 
        { id: 5,
          name: "Sethu Murugan. V", 
          place: "Chennai ",
           testimonial: "Good morning sir. Sanjay Venkat has got 49 / 50 in Abacus in the midterm exam in School. Oral also he is the first person to give the answer immediately. They conveyed it yesterday in PTM. Thank you so much sir & madam for your efforts and encouragement in training him. ", rating: 5, image: "https://via.placeholder.com/100x70.png?text=User3", },

  ]);

  const [form, setForm] = useState({
    id: null,
    name: "",
    place: "",
    testimonial: "",
    rating: "",
    order: "",
    image: null,
  });

  const [viewTestimonial, setViewTestimonial] = useState(null);

  // ✅ handle input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm({
      ...form,
      [name]: files ? files[0] : value,
    });
  };

  // ✅ submit new or updated testimonial
  const handleSubmit = (e) => {
    e.preventDefault();

    if (form.id) {
      // Update existing
      setTestimonials((prev) =>
        prev.map((t) =>
          t.id === form.id
            ? {
                ...t,
                name: form.name,
                place: form.place,
                testimonial: form.testimonial,
                rating: form.rating,
                order: form.order,
                image: form.image ? URL.createObjectURL(form.image) : t.image,
              }
            : t
        )
      );
    } else {
      // Add new
      const newTestimonial = {
        id: testimonials.length + 1,
        name: form.name,
        place: form.place,
        testimonial: form.testimonial,
        rating: form.rating,
        order: form.order,
        image: form.image ? URL.createObjectURL(form.image) : "",
      };
      setTestimonials([...testimonials, newTestimonial]);
    }

    // Reset form
    setForm({
      id: null,
      name: "",
      place: "",
      testimonial: "",
      rating: "",
      order: "",
      image: null,
    });
  };

  // ✅ Edit button
  const handleEdit = (t) => {
    setForm({
      id: t.id,
      name: t.name,
      place: t.place,
      testimonial: t.testimonial,
      rating: t.rating,
      order: t.order,
      image: null, // avoid overriding existing file
    });
  };

  // ✅ View button (expand row)
  const handleView = (t) => {
    setViewTestimonial(viewTestimonial?.id === t.id ? null : t);
  };

  return (
    <div className="py-4">
      <div className="row">
        {/* Form Section */}
        <div className="col-md-3">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">
              {form.id ? "Edit Testimonial" : "Add Testimonial"}
            </h4>

            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter name"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Place</label>
              <input
                type="text"
                name="place"
                value={form.place}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter place"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Testimonial</label>
              <textarea
                name="testimonial"
                value={form.testimonial}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter testimonial"
                rows="3"
                required
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="form-label">Rating</label>
              <select
                name="rating"
                value={form.rating}
                onChange={handleChange}
                className="form-select"
                required
              >
                <option value="">Select</option>
                <option value="5">5</option>
                <option value="4">4</option>
                <option value="3">3</option>
                <option value="2">2</option>
                <option value="1">1</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Order#</label>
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
              <label className="form-label">Image</label>
              <input
                type="file"
                name="image"
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <button type="submit" className="btn btn-success w-30">
              {form.id ? "Update" : "Submit"}
            </button>
          </form>
        </div>

        {/* Table Section */}
        <div className="col-md-9">
          <table className="table table-bordered align-middle text-center bg-white">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Place</th>
                <th>Testimonial</th>
                <th>Rating</th>
                <th>Image</th>
                <th style={{ width: "15%" }}>Options</th>
              </tr>
            </thead>
            <tbody>
              {testimonials.map((t) => (
                <React.Fragment key={t.id}>
                  <tr>
                    <td>{t.name}</td>
                    <td>{t.place || "—"}</td>
                    <td
                      className="text-start"
                      style={{
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                      }}
                    >
                      {t.testimonial.length > 60
                        ? t.testimonial.slice(0, 60) + "..."
                        : t.testimonial}
                    </td>
                    <td>{t.rating}</td>
                    <td>
                      {t.image && (
                        <img
                          src={t.image}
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
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleEdit(t)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => handleView(t)}
                      >
                        {viewTestimonial?.id === t.id ? (
                          <i className="bi bi-eye-slash"></i>
                        ) : (
                          <i className="bi bi-eye"></i>
                        )}
                      </button>
                    </td>
                  </tr>

                  {/* Expanded view */}
                  {viewTestimonial?.id === t.id && (
                    <tr>
                      <td colSpan="6" className="bg-light text-start">
                        <p>
                          <strong>Name:</strong> {t.name}
                        </p>
                        <p>
                          <strong>Place:</strong> {t.place || "—"}
                        </p>
                        <p>
                          <strong>Testimonial:</strong> {t.testimonial}
                        </p>
                        <p>
                          <strong>Rating:</strong> {t.rating}
                        </p>
                        <p>
                          <strong>Order:</strong> {t.order || "—"}
                        </p>
                        {t.image && (
                          <img
                            src={t.image}
                            alt="testimonial"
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
  );
};

export default Testimonials;
