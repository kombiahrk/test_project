import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants"; 
import { TOKEN } from "../../../constant/Token"; 
import Swal from "sweetalert2";

const ContactRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const unreadRowStyle = {
        backgroundColor: '#fff',
        fontWeight: 'normal',
    };

     const readRowStyle = {
        color: '#6c757d8a', 
        fontWeight: 'bold',
    };
    
  const fetchContacts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_URLS.GET_ALL_CONTACT_REQUESTS, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });

      if (response.data.status) {
        const sortedData = response.data.data.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setRequests(sortedData);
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

  useEffect(() => {
    document.title = "Contact Requests | Prodigy Academy";
    if (TOKEN) fetchContacts();
  }, [TOKEN]);

  const handleMarkAsRead = async (requestId) => {
    const requestToUpdate = requests.find((req) => req.id === requestId);

    if (requestToUpdate && requestToUpdate.is_read === 0) {
      try {
        await axios.post(
          API_URLS.MARK_CONTACT_AS_READ,
          { id: requestId },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        setRequests((prevRequests) =>
          prevRequests.map((req) =>
            req.id === requestId ? { ...req, is_read: 1 } : req
          )
        );
      } catch (err) {
        console.error("Failed to mark as read:", err);
        Swal.fire(
          "Error",
          "Could not update the status. Please try again.",
          "error"
        );
      }
    }
  };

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
                  <th style={{ width: "40%" }}>Message</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((req) => (
                  <tr
                    key={req.id}
                     style={req.is_read === 0 ? unreadRowStyle : readRowStyle}
                  >
                    <td>{req.name}</td>
                    <td>{req.place}</td>
                    <td>{req.mobile}</td>
                    <td>{req.email}</td>
                    <td>{new Date(req.created_at).toLocaleString()}</td>

                    <td style={{ whiteSpace: "pre-wrap" }}>
                      <span
                        onClick={() => handleMarkAsRead(req.id)}
                        style={{ cursor: "pointer", marginRight: "10px" }}
                        title={
                          req.is_read === 0 ? "Mark as read" : "Already read"
                        }
                      >
                        <i
                          className={`bi ${
                            req.is_read === 0
                              ? "bi-envelope-fill"
                              : "bi-envelope-open"
                          }`}
                              style={{ color: req.is_read === 0 ? '#888888' : '' }}

                        ></i>
                      </span>
                      {req.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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
