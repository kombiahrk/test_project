import React, { useState } from "react";

const Branches = () => {
  const [form, setForm] = useState({
    id: null,
    businessName: "",
    repName: "",
    address: "",
    landmark: "",
    email: "",
    contactNo: "",
    directionLink: "",
    order: "",
    image: null,
    preview: null,
  });

  const [branches, setBranches] = useState([
    {
      id: 1,
      businessName: "Madambakkam - Chennai",
      repName: "Rep A",
      address:
        "58, Chairman Thambiah Reddy Colony, Madambakkam, Chennai – 600 126",
      landmark: "Landmark A",
      email: "test1@mail.com",
      contactNo: "9876543210",
      directionLink: "https://maps.google.com",
      order: 1,
      image: "https://via.placeholder.com/120x80?text=Album20",
    },
    {
      id: 2,
      businessName: "Rajakilpakkam - Chennai",
      repName: "Rep B",
      address: "No. 2, Krishna Nagar 1st Main Road, Rajakilpakkam, Chennai 600073",
      landmark: "Landmark B",
      email: "test2@mail.com",
      contactNo: "9876543211",
      directionLink: "",
      order: 2,
      image: "https://via.placeholder.com/120x80?text=Album20",
    },
    {
      id: 3,
      businessName: "BANGALORE",
      repName: "Rep C",
      address:
        "No. 14, ADONAI, Dominic Layout 3rd Main, Seegehalli, Bangalore 560049",
      landmark: "Landmark C",
      email: "test3@mail.com",
      contactNo: "9876543212",
      directionLink: "",
      order: 3,
      image: "https://via.placeholder.com/120x80?text=Album20",
    },
  ]);

  const [viewBranch, setViewBranch] = useState(null);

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

  // submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.businessName) return alert("Please enter Business Name");

    if (form.id) {
      // update
      setBranches((prev) =>
        prev.map((b) =>
          b.id === form.id
            ? {
                ...b,
                ...form,
                image: form.image ? form.preview : b.image,
              }
            : b
        )
      );
    } else {
      // add new
      const newBranch = {
        id: branches.length + 1,
        ...form,
        image: form.image ? form.preview : "",
      };
      setBranches((prev) => [...prev, newBranch]);
    }

    // reset form
    setForm({
      id: null,
      businessName: "",
      repName: "",
      address: "",
      landmark: "",
      email: "",
      contactNo: "",
      directionLink: "",
      order: "",
      image: null,
      preview: null,
    });
  };

  // edit
  const handleEdit = (branch) => {
    setForm({
      ...branch,
      id: branch.id,
      image: null,
      preview: branch.image,
    });
  };

  return (
    <div className="mt-4">
      <div className="row">
        {/* Left Form */}
        <div className="col-md-4">
          <form onSubmit={handleSubmit}>
            <h4 className="mb-3">
              {form.id ? "Edit Branch" : "Branch Contact"}
            </h4>

            <div className="mb-3">
              <label className="form-label">Business Name</label>
              <input
                type="text"
                className="form-control"
                name="businessName"
                placeholder="Enter Business Name"
                value={form.businessName}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Rep Name</label>
              <input
                type="text"
                className="form-control"
                name="repName"
                placeholder="Enter Rep Name"
                value={form.repName}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Address</label>
              <textarea
                className="form-control"
                name="address"
                placeholder="Enter Address"
                value={form.address}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="form-label">Landmark</label>
              <input
                type="text"
                className="form-control"
                name="landmark"
                placeholder="Enter Landmark"
                value={form.landmark}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                name="email"
                placeholder="Enter Email Id"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Contact No</label>
              <input
                type="text"
                className="form-control"
                name="contactNo"
                placeholder="Enter Contact No"
                value={form.contactNo}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Direction Link</label>
              <input
                type="text"
                className="form-control"
                name="directionLink"
                placeholder="Enter Direction Link"
                value={form.directionLink}
                onChange={handleChange}
              />
            </div>

            <div className="row mb-3">
  <div className="col-12">
    <label className="form-label">Order#</label>
    <input
      type="number"
      className="form-control"
      name="order"
      placeholder="Enter Order"
      value={form.order}
      onChange={handleChange}
    />
  </div>

  <div className="col-12 mt-3">
    <label className="form-label">Image</label>
    <input
      type="file"
      className="form-control"
      name="image"
      onChange={handleChange}
    />
  </div>
</div>

            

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

            <button type="submit" className="btn btn-success w-30">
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
                    <th>Name</th>
                    <th>Address</th>
                    <th>Order#</th>
                    <th>Image</th>
                    <th style={{ width: "25%" }}>Options</th>
                  </tr>
                </thead>
                <tbody>
                  {branches.map((b) => (
                    <React.Fragment key={b.id}>
                      <tr>
                        <td>{b.businessName}</td>
                        <td>{b.address}</td>
                        <td>{b.order}</td>
                        <td>
                          {b.image ? (
                            <img
                              src={b.image}
                              alt="branch"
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
                              setViewBranch(viewBranch?.id === b.id ? null : b)
                            }
                          >
                            {viewBranch?.id === b.id ? (
                              <i className="bi bi-eye-slash"></i>
                            ) : (
                              <i className="bi bi-eye"></i>
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Row */}
                      {viewBranch?.id === b.id && (
                        <tr>
                          <td colSpan="5" className="bg-light text-start">
                            <p>
                              <strong>Business Name:</strong> {b.businessName}
                            </p>
                            <p>
                              <strong>Rep Name:</strong> {b.repName}
                            </p>
                            <p>
                              <strong>Address:</strong> {b.address}
                            </p>
                            <p>
                              <strong>Landmark:</strong> {b.landmark}
                            </p>
                            <p>
                              <strong>Email:</strong> {b.email}
                            </p>
                            <p>
                              <strong>Contact No:</strong> {b.contactNo}
                            </p>
                            <p>
                              <strong>Direction Link:</strong>{" "}
                              {b.directionLink ? (
                                <a
                                  href={b.directionLink}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  View Map
                                </a>
                              ) : (
                                "—"
                              )}
                            </p>
                            <p>
                              <strong>Order:</strong> {b.order}
                            </p>
                            {b.image && (
                              <img
                                src={b.image}
                                alt="branch"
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

export default Branches;
