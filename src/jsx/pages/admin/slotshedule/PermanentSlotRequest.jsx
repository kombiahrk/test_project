import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Table, InputGroup, Form, Button, Pagination } from "react-bootstrap";
import Swal from "sweetalert2";
import { Link } from "react-router-dom";
import axios from "axios"; 
import { TOKEN } from "../../../constant/Token";
import { FaEye, FaEdit, FaTrash, FaCheck } from "react-icons/fa";
import { API_URLS } from "../../../constant/Constants";


const PermanentSlotRequest = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // Fetch data from API
  useEffect(() => {
    document.title = "Permanent Slot Requests | Prodigy Academy";
    const fetchSlots = async () => {
      setLoading(true);
      try {
        const response = await axios.post(
          API_URLS.GET_SLOTS_REQUESTS,
          {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          }
        );

        if (response.data.status) {
          setSlots(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching slot requests:", error);
        Swal.fire("Error", "Failed to fetch slot requests", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, []);


const handleApprove = (id) => {
  Swal.fire({
    title: "Approve this slot request?",
    html: "<small style='color:#ff0000;'>Kindly update timeslots for premium students!</small>",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Yes, Approve",
    cancelButtonText: "Cancel",
    confirmButtonColor: "var(--primary)",
    cancelButtonColor: "#d33",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        // Call your update API
        await axios.post(
          API_URLS.UPDATE_SLOT_CHANGE,
          { request_slot_id: id, status: 1 },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        Swal.fire("Approved!", "Slot request has been approved.", "success");

        // Update the status locally
        setSlots((prev) =>
          prev.map((slot) =>
            slot.request_id === id ? { ...slot, status: 1 } : slot
          )
        );
      } catch (error) {
        console.error("Approve failed:", error);
        if (error.response && error.response.data && error.response.data.message) {
          // This is a controlled validation error from our backend
          Swal.fire({
            icon: "error",
            title: "Approval Failed",
            text: error.response.data.message, // Display the specific message!
            confirmButtonColor: "#dc3545"
          });
        } else {
          // This is an unexpected network or server error
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Failed to approve slot request. Please try again.",
            confirmButtonColor: "#dc3545"
          });
        }
        // --- END: THIS IS THE IMPROVED CATCH BLOCK ---
      }
    }
  });
};


  // Filter slots based on search
  const filteredSlots = useMemo(() => {
    if (!searchTerm) return slots;
    return slots.filter(
      (slot) =>
        slot.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        slot.concept_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        slot.old_slot.toLowerCase().includes(searchTerm.toLowerCase()) ||
        slot.new_slot.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, slots]);

  // Pagination
  const totalPages = Math.ceil(filteredSlots.length / itemsPerPage);
  const paginatedSlots = filteredSlots.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Delete handler
  const handleDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        // Call delete API here
        Swal.fire("Deleted!", "Slot request has been deleted.", "success");
        // Optionally remove from state
        setSlots((prev) => prev.filter((slot) => slot.request_id !== id));
      }
    });
  };

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <Card.Header className="d-flex flex-column flex-md-row justify-content-between align-items-center">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <Card.Title className="mb-2 mb-md-0">All Slot Requests</Card.Title>
              <InputGroup style={{ width: "250px" }}>
                <InputGroup.Text>
                  <i className="bi bi-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="search"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </div>
          </Card.Header>

          <Card.Body>
            {loading ? (
              <div className="text-center my-3">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : (
              <>
                <Table responsive bordered hover>
                  <thead>
                    <tr>
                      <th>User Name</th>
                      <th>Concept Name</th>
                      <th>Old Slot</th>
                      <th>New Slot</th>
                      <th>Status</th>
                      <th>Created At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSlots.length > 0 ? (
                      paginatedSlots.map((slot) => (
                        <tr key={slot.request_id}>
                          <td>{slot.user_name}</td>
                          <td>{slot.concept_name}</td>
                          <td>{slot.old_slot}</td>
                          <td>{slot.new_slot}</td>
                          <td>{slot.status === 1 ? "Approved" : "Pending"}</td>
                          <td>{slot.created_at}</td>
                         <td>
  {slot.status !== 1 && (
    <div className="d-flex gap-2">
      <Button
        variant="success"
        size="sm"
        onClick={() => handleApprove(slot.request_id)}
        title="Approve"
      >
        <FaCheck />
      </Button>
    </div>
  )}
</td>

                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center text-muted">
                          No data found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>

                <Pagination className="justify-content-center">
                  <Pagination.First
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  />
                  <Pagination.Prev
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                  />
                  {[...Array(totalPages)].map((_, i) => (
                    <Pagination.Item
                      key={i + 1}
                      active={currentPage === i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </Pagination.Item>
                  ))}
                  <Pagination.Next
                    onClick={() =>
                      setCurrentPage((p) => Math.min(p + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                  />
                  <Pagination.Last
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  />
                </Pagination>
              </>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default PermanentSlotRequest;
