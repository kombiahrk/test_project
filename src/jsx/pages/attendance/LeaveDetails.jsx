import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URLS } from '../../constant/Constants';
import { Modal, Button, Form } from 'react-bootstrap';

const LeaveDetails = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Search and Pagination state
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState(0);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(API_URLS.GET_ALL_LEAVES, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.status) {
        setLeaves(response.data.leaves);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError('Failed to fetch leave details.');
      console.error('Error fetching leave details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!selectedLeave) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URLS.UPDATE_LEAVE_STATUS}/${selectedLeave.id}`, 
        { status: editStatus, notes: editNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.status) {
        setMessage('Leave details updated successfully.');
        handleCloseModal();
        fetchLeaves(); // Re-fetch to show updated data
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError('Failed to update leave details.');
      console.error('Error updating leave details:', err);
    } finally {
      setLoading(false);
    }
  };

  // Modal handlers
  const handleShowModal = (leave) => {
    setSelectedLeave(leave);
    setEditNotes(leave.notes || '');
    setEditStatus(leave.status);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedLeave(null);
  };

  // Filter and pagination logic
  const filteredLeaves = leaves.filter(leave =>
    leave.user_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredLeaves.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="container mt-4">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Leave Details</h2>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-danger">{error}</div>}
        </div>
        <div className="card-body">
          <div className="mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="Search by student name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>User Name</th>
                    <th>Concept</th>
                    <th>Slot</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((leave) => (
                    <tr key={leave.id}>
                      <td>{leave.user_name}</td>
                      <td>{leave.concept_name}</td>
                      <td>{`${leave.slot_day} ${leave.slot_time}`}</td>
                      <td>{leave.applied_date}</td>
                      <td>
                        <span className={`badge ${leave.status === 0 ? 'badge-warning' : 'badge-success'}`}>
                          {leave.status === 0 ? 'Pending' : 'Booked'}
                        </span>
                      </td>
                      <td>{leave.notes || 'N/A'}</td>
                      <td>
                        <Button variant="primary" size="sm" onClick={() => handleShowModal(leave)}>
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination
            itemsPerPage={itemsPerPage}
            totalItems={filteredLeaves.length}
            paginate={paginate}
            currentPage={currentPage}
          />
        </div>
      </div>

      {/* Edit Modal */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Leave Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Control as="select" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                <option value={0}>Pending</option>
                <option value={1}>Booked</option>
              </Form.Control>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                value={editNotes} 
                onChange={(e) => setEditNotes(e.target.value)} 
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Close
          </Button>
          <Button variant="primary" onClick={handleUpdate} disabled={loading}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

const Pagination = ({ itemsPerPage, totalItems, paginate, currentPage }) => {
    const pageNumbers = [];
    for (let i = 1; i <= Math.ceil(totalItems / itemsPerPage); i++) {
        pageNumbers.push(i);
    }

    return (
        <nav>
            <ul className="pagination">
                {pageNumbers.map(number => (
                    <li key={number} className={`page-item ${currentPage === number ? 'active' : ''}`}>
                        <a onClick={() => paginate(number)} href="#!" className="page-link">
                            {number}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default LeaveDetails;
