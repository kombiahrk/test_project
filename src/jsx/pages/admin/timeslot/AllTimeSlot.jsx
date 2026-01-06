import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Table, InputGroup, Form, Button, Pagination } from "react-bootstrap";
import Swal from "sweetalert2";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

      // <-- Token constant

const AllTimeSlot = () => {
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // ✅ Filtered slots
 // ✅ Filtered slots (search across all columns)
const filteredTimeSlots = useMemo(
  () =>
    timeSlots.filter((slot) =>
      Object.values({
        day: slot.day,
        concept_id: slot.concept_id,
        slot: slot.slot,
        location: slot.location,
        max_capacity: slot.max_capacity,
        occupancy: `${slot.current_occupancy}/${slot.max_capacity}`,
      })
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    ),
  [timeSlots, searchTerm]
);

  const totalPages = Math.ceil(filteredTimeSlots.length / itemsPerPage);
  const paginatedSlots = filteredTimeSlots.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // ✅ Fetch all time slots
  const fetchTimeSlots = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URLS.GET_ALL_TIMESLOTS, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      if (data.status) {
        setTimeSlots(data.data);
        localStorage.setItem("timeSlots", JSON.stringify(data.data));
      } else {
        Swal.fire("Error", data.message || "Failed to fetch time slots", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong while fetching slots", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
     document.title = "Time Slots | Prodigy Academy";
    fetchTimeSlots();
  }, []);

  // ✅ Delete Time Slot
  const handleDelete = async (slotId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await fetch(API_URLS.DELETE_TIMESLOT, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ id: slotId }),
          });
          const data = await res.json();
          if (data.status) {
            setTimeSlots((prev) => prev.filter((slot) => slot.id !== slotId));
            await fetchTimeSlots();
            Swal.fire("Deleted!", "Time slot has been deleted.", "success");
          } else {
            Swal.fire("Error", data.message || "Failed to delete time slot", "error");
          }
        } catch (err) {
          console.error(err);
          Swal.fire("Error", "Something went wrong", "error");
        }
      }
    });
  };

  return (
    <Row>
      <Col lg={12}>
        <Card>
         <Card.Header className="d-flex flex-column flex-md-row justify-content-between align-items-center">
  {/* Left: Title + Search */}
  <div className="d-flex flex-wrap align-items-center gap-2">
    <Card.Title className="mb-2 mb-md-0">All Time Slots</Card.Title>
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

  {/* Right: Create button */}
  <div>
    <Link
      to="/create-time-slot"
      className="btn btn-success"
      style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
    >
      <i className="bi bi-plus-lg me-1"></i>Create
    </Link>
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
                      <th>Day</th>
                      <th>Location</th>
                      <th>Concept</th>
                      <th>Slot</th>                      
                      <th>Capacity</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSlots.length > 0 ? (
                      paginatedSlots.map((slot, index) => (
                          <tr key={`${slot.id}-${index}`}>
                          <td>{slot.day}</td>
                          <td>{slot.location}</td>
                          <td>{slot.concept_id}</td>
                          <td>{slot.slot}</td>                          
                          <td>{slot.max_capacity}</td>
                          <td>
                            <div className="d-flex gap-2">
                              <Link to={`/view-time-slot/${slot.id}`} className="btn btn-sm btn-info" title="View"><FaEye /></Link>
                              <Link to={`/edit-time-slot/${slot.id}`} className="btn btn-sm btn-primary" title="Edit"><FaEdit /></Link>
                              <Button variant="danger" size="sm" onClick={() => handleDelete(slot.id)}><FaTrash /></Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">No data found</td>
                      </tr>
                    )}
                  </tbody>
                </Table>

                <Pagination className="justify-content-center">
                  <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1} />
                  <Pagination.Prev onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} />
                  {[...Array(totalPages)].map((_, i) => (
                    <Pagination.Item key={i + 1} active={currentPage === i + 1} onClick={() => setCurrentPage(i + 1)}>
                      {i + 1}
                    </Pagination.Item>
                  ))}
                  <Pagination.Next onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} />
                  <Pagination.Last onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} />
                </Pagination>
              </>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default AllTimeSlot;
