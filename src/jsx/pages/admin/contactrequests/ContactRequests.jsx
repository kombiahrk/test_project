import React, { useState, useEffect } from "react";
import axios from "axios";

const ContactRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7; // 

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-contact-request"
        );

        if (response.data.status) {
          setRequests(response.data.data);
        } else {
          setError("No data found");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to fetch contact requests");
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = requests.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(requests.length / itemsPerPage);

  return (
    <div className="mt-4">
      <h4 className="mb-3">Contact Requests</h4>

      {loading && <p>Loading...</p>}
      {error && <p className="text-danger">{error}</p>}

      {!loading && !error && (
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-bordered align-middle text-start mb-0 bg-white">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Place</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Date</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((req) => (
                  <tr key={req.id}>
                    <td>{req.name}</td>
                    <td>{req.place}</td>
                    <td>{req.mobile}</td>
                    <td>{req.email}</td>
                    <td>{req.created_at || req.date}</td>
                    <td style={{ maxWidth: "350px", whiteSpace: "pre-wrap" }}>
                      <i className="bi bi-chat-left-text me-2"></i>
                      {req.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination controls - Centered */}
          <div className="d-flex justify-content-center align-items-center mt-3 gap-2">
            <button
              className="btn btn-sm btn-outline-primary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              className="btn btn-sm btn-outline-primary"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactRequests;
