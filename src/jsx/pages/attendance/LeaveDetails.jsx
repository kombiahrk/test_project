import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URLS } from '../../constant/Constants';
import { Modal, Button, Form } from 'react-bootstrap';
import { useDebounce } from 'react-use';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from 'date-fns';

const LeaveDetails = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Filters and Pagination state
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState(0);

  // Debounce the search term to avoid excessive API calls
  useDebounce(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1); // Reset to first page on search
    }, 500, [searchTerm]);

  useEffect(() => {
    document.title = "Leave Details | Prodigy Academy";
    const formattedDate = dateFilter ? format(dateFilter, 'yyyy-MM-dd') : '';
    fetchLeaves(currentPage, debouncedSearchTerm, formattedDate, statusFilter);
  }, [currentPage, debouncedSearchTerm, dateFilter, statusFilter]);

  const fetchLeaves = async (page, search, date, status) => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const params = {
        page,
        search,
        date,
        status,
      };
      const response = await axios.get(API_URLS.GET_ALL_LEAVES, {
        headers: { Authorization: `Bearer ${token}` },
        params
      });

      if (response.data.status) {
        setLeaves(response.data.leaves.data);
        setTotalPages(response.data.leaves.last_page);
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
      const formattedDate = dateFilter ? format(dateFilter, 'yyyy-MM-dd') : '';
      const response = await axios.post(`${API_URLS.UPDATE_LEAVE_STATUS}/${selectedLeave.id}`, 
        { status: editStatus, notes: editNotes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.status) {
        setMessage('Leave details updated successfully.');
        handleCloseModal();
        fetchLeaves(currentPage, debouncedSearchTerm, formattedDate, statusFilter); // Re-fetch current page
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

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleDateChange = (date) => {
    setCurrentPage(1);
    setDateFilter(date);
  };

  const handleStatusChange = (e) => {
    setCurrentPage(1);
    setStatusFilter(e.target.value);
  }

  return (
    <div className="container mt-4">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Leave Details</h2>
          {message && <div className="alert alert-success" role="alert">{message}</div>}
          {error && <div className="alert alert-danger" role="alert">{error}</div>}
        </div>
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder="Search by student name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="col-md-3">
                <DatePicker
                    selected={dateFilter}
                    onChange={handleDateChange}
                    isClearable
                    placeholderText="Filter by date"
                    className="form-control"
                    dateFormat="yyyy-MM-dd"
                />
            </div>
            <div className="col-md-3">
              <select 
                name="statusFilter" 
                className="form-control" 
                value={statusFilter} 
                onChange={handleStatusChange}
              >
                <option value="">All Statuses</option>
                <option value="0">Pending</option>
                <option value="1">Booked</option>
              </select>
            </div>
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
                  {leaves.map((leave) => (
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
            totalPages={totalPages}
            paginate={handlePageChange}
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

const Pagination = ({ totalPages, paginate, currentPage }) => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }

    if (totalPages <= 1) {
        return null;
    }

    return (
        <nav>
            <ul className="pagination">
                {currentPage > 1 && (
                    <li className="page-item">
                        <a onClick={() => paginate(currentPage - 1)} href="#!" className="page-link">
                            Previous
                        </a>
                    </li>
                )}
                {pageNumbers.map(number => (
                    <li key={number} className={`page-item ${currentPage === number ? 'active' : ''}`}>
                        <a onClick={() => paginate(number)} href="#!" className="page-link">
                            {number}
                        </a>
                    </li>
                ))}
                {currentPage < totalPages && (
                    <li className="page-item">
                        <a onClick={() => paginate(currentPage + 1)} href="#!" className="page-link">
                            Next
                        </a>
                    </li>
                )}
            </ul>
        </nav>
    );
}

export default LeaveDetails;
