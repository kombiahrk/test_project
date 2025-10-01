import React, { useState, useEffect } from "react";
import axios from "axios";

const ContactRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // API Call
    const fetchContacts = async () => {
      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-contact-request?" // 🔴 உங்கள் API URL இங்கே இடுங்க
        );

        if (response.data.status) {
          setRequests(response.data.data); // backend-ல "data" arrayல தான் contacts இருக்கு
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
                {requests.map((req) => (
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
        </div>
      )}
    </div>
  );
};

export default ContactRequests;
