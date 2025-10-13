import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const Branches = () => {
  const [form, setForm] = useState({
    id: null,
    business_name: "",
    rep_name: "",
    address: "",
    landmark: "",
    email: "",
    contact_no: "",
    direction_link: "",
    order_no: "",
    banner_image: null,
    preview: null,
  });

  const [branches, setBranches] = useState([]);
  const [viewBranch, setViewBranch] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_URLS.GET_ALL_BRANCHES, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      if (response.data.status && Array.isArray(response.data.branches)) {
        setBranches(response.data.branches);
      } else {
        setBranches([]);
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
      Swal.fire("Error!", "Could not fetch branches.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Branch Address | Prodigy Academy";
    if (TOKEN) {
      fetchBranches();
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "banner_image" && files.length > 0) {
      setForm((prev) => ({
        ...prev,
        banner_image: files[0],
        preview: URL.createObjectURL(files[0]),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.business_name)
      return Swal.fire(
        "Validation Error",
        "Please enter Business Name",
        "warning"
      );

    const formData = new FormData();
    if (form.id) formData.append("id", form.id);
    formData.append("business_name", form.business_name);
    formData.append("rep_name", form.rep_name);
    formData.append("address", form.address);
    formData.append("landmark", form.landmark);
    formData.append("email", form.email);
    formData.append("contact_no", form.contact_no);
    formData.append("direction_link", form.direction_link);
    formData.append("order_no", form.order_no);
    if (form.banner_image) {
      formData.append("banner_image", form.banner_image);
    }

    try {
      const response = await axios.post(API_URLS.SAVE_BRANCH, formData, {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.status) {
        Swal.fire(
          "Success!",
          `Branch ${form.id ? "updated" : "saved"} successfully.`,
          "success"
        );
        fetchBranches();
        resetForm();
      } else {
        Swal.fire(
          "Error!",
          response.data.message || "Could not save branch.",
          "error"
        );
      }
    } catch (error) {
      console.error("Error saving branch:", error);
      Swal.fire(
        "Error!",
        "An error occurred while saving the branch.",
        "error"
      );
    }
  };

  const resetForm = () => {
    setForm({
      id: null,
      business_name: "",
      rep_name: "",
      address: "",
      landmark: "",
      email: "",
      contact_no: "",
      direction_link: "",
      order_no: "",
      banner_image: null,
      preview: null,
    });
    const fileInput = document.querySelector('input[name="banner_image"]');
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleEdit = (branch) => {
    setForm({
      id: branch.id,
      business_name: branch.business_name || "",
      rep_name: branch.rep_name || "",
      address: branch.address || "",
      landmark: branch.landmark || "",
      email: branch.email_id || "",
      contact_no: branch.contact_no || "",
      direction_link: branch.direction_link || "",
      order_no: branch.order_no || "",
      banner_image: null,
      preview: branch.banner_image || null,
    });
    window.scrollTo(0, 0);
  };

  const handleView = async (branchId) => {
    if (viewBranch?.id === branchId) {
      setViewBranch(null);
      return;
    }

    try {
      const response = await axios.post(
        API_URLS.VIEW_BRANCH,
        { id: branchId },
        { headers: { Authorization: `Bearer ${TOKEN}` } }
      );
      if (response.data.status) {
        setViewBranch(response.data.branch);
      } else {
        Swal.fire(
          "Error!",
          response.data.message || "Could not view branch details.",
          "error"
        );
      }
    } catch (error) {
      console.error("Error viewing branch:", error);
      Swal.fire(
        "Error!",
        "An error occurred while fetching branch details.",
        "error"
      );
    }
  };

  const handleToggleStatus = (branchId, currentStatus) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to ${
        currentStatus ? "disable" : "enable"
      } this branch?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: `Yes, ${currentStatus ? "disable" : "enable"} it!`,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await axios.post(
            API_URLS.ENABLE_DISABLE_BRANCH,
            { id: branchId },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          );
          if (response.data.status) {
            Swal.fire("Success!", response.data.message, "success");
            fetchBranches();
          } else {
            Swal.fire("Error!", response.data.message, "error");
          }
        } catch (error) {
          console.error("Error toggling status:", error);
          Swal.fire("Error!", "An error occurred.", "error");
        }
      }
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

            {/* Business Name */}
            <div className="mb-3">
              <label className="form-label">Business Name</label>
              <input
                type="text"
                className="form-control"
                name="business_name"
                placeholder="Enter Business Name"
                value={form.business_name}
                onChange={handleChange}
              />
            </div>

            {/* Rep Name */}
            <div className="mb-3">
              <label className="form-label">Rep Name</label>
              <input
                type="text"
                className="form-control"
                name="rep_name"
                placeholder="Enter Rep Name"
                value={form.rep_name}
                onChange={handleChange}
              />
            </div>

            {/* Address */}
            <div className="mb-3">
              <label className="form-label">Address</label>
              <textarea
                className="form-control"
                name="address"
                rows="3"
                placeholder="Enter Address"
                value={form.address}
                onChange={handleChange}
              ></textarea>
            </div>

            {/* Landmark */}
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

            {/* Email */}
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

            {/* Contact No */}
            <div className="mb-3">
              <label className="form-label">Contact No</label>
              <input
                type="text"
                className="form-control"
                name="contact_no"
                placeholder="Enter Contact No"
                value={form.contact_no}
                onChange={handleChange}
              />
            </div>

            {/* Direction Link */}
            <div className="mb-3">
              <label className="form-label">Direction Link</label>
              <input
                type="text"
                className="form-control"
                name="direction_link"
                placeholder="Enter Direction Link"
                value={form.direction_link}
                onChange={handleChange}
              />
            </div>

            {/* Order and Image */}
            <div className="row mb-3">
              <div className="col-12">
                <label className="form-label">Order#</label>
                <input
                  type="number"
                  className="form-control"
                  name="order_no"
                  placeholder="Enter Order"
                  value={form.order_no}
                  onChange={handleChange}
                />
              </div>
              <div className="col-12 mt-3">
                <label className="form-label">Image</label>
                <input
                  type="file"
                  className="form-control"
                  name="banner_image"
                  accept="image/*"
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Image Preview */}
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

            {/* Buttons */}
            <button type="submit" className="btn btn-success me-2">
              {form.id ? "Update" : "Submit"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetForm}
            >
              Cancel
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
                  {loading ? (
                    <tr>
                      <td colSpan="5">Loading...</td>
                    </tr>
                  ) : branches.length > 0 ? (
                    branches.map((b) => (
                      <React.Fragment key={b.id}>
                        <tr>
                          <td>{b.business_name || "-"}</td>
                          <td>{b.address || "-"}</td>
                          <td>{b.order_no || "-"}</td>
                          <td>
                            {b.banner_image ? (
                              <img
                                src={b.banner_image}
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
                              title="Edit"
                              onClick={() => handleEdit(b)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-secondary me-2"
                              title="View"
                              onClick={() => handleView(b.id)}
                            >
                              {viewBranch?.id === b.id ? (
                                <i className="bi bi-eye-slash"></i>
                              ) : (
                                <i className="bi bi-eye"></i>
                              )}
                            </button>
                            <button
                              className={`btn btn-sm btn-outline-${
                                b.is_active ? "danger" : "success"
                              }`}
                              title={b.is_active ? "Disable" : "Enable"}
                              onClick={() =>
                                handleToggleStatus(b.id, b.is_active)
                              }
                            >
                              <i
                                className={`bi ${
                                  b.is_active
                                    ? "bi-x-circle"
                                    : "bi-check-circle"
                                }`}
                              ></i>
                            </button>
                          </td>
                        </tr>

                        {/* Expanded Row for View */}
                        {viewBranch?.id === b.id && (
                          <tr>
                            <td colSpan="5" className="bg-light text-start p-3">
                              <p>
                                <strong>Business Name:</strong>{" "}
                                {viewBranch.business_name || "N/A"}
                              </p>
                              <p>
                                <strong>Rep Name:</strong>{" "}
                                {viewBranch.rep_name || "N/A"}
                              </p>
                              <p>
                                <strong>Address:</strong>{" "}
                                {viewBranch.address || "N/A"}
                              </p>
                              <p>
                                <strong>Landmark:</strong>{" "}
                                {viewBranch.landmark || "N/A"}
                              </p>
                              <p>
                                <strong>Email:</strong>{" "}
                                {viewBranch.email_id || "N/A"}
                              </p>
                              <p>
                                <strong>Contact No:</strong>{" "}
                                {viewBranch.contact_no || "N/A"}
                              </p>
                              <p>
                                <strong>Direction Link:</strong>{" "}
                                {viewBranch.direction_link ? (
                                  <a
                                    href={viewBranch.direction_link}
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
                                <strong>Order:</strong>{" "}
                                {viewBranch.order_no || "N/A"}
                              </p>
                              {viewBranch.banner_image && (
                                <img
                                  src={viewBranch.banner_image}
                                  alt="branch"
                                  className="img-fluid rounded mt-2"
                                  style={{ maxHeight: "200px" }}
                                />
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5">No branches found.</td>
                    </tr>
                  )}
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
