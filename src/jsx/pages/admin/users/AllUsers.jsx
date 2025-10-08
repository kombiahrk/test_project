import React, { useEffect, useState, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  Badge,
  Spinner,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1); // Pagination state
  const usersPerPage = 10; // Show 10 users per page

  const navigate = useNavigate();

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails", e);
      }
    }
    return null;
  }, []);

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-all-users",
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        if (res.data.status_code === 200 && Array.isArray(res.data.data)) {
          const mappedUsers = res.data.data.map((u) => ({
            id: u.id,
            userId: u.user_id,
            name: u.name,
            role: u.type,
            subrole: u.type === "student" ? "ABACUS" : "",
            roll: u.roll_no,
            calibre: u.level,
            doj: u.doj,
            branch: u.location,
            actions:
              u.type === "admin"
                ? ["view", "edit", "key", "block"]
                : ["view", "edit", "key", "block", "delete"],
          }));
          setUsers(mappedUsers);
        } else {
          setUsers([]);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token]);

  // Block user
  const blockUser = async (userId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this action!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, block it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(
            `https://darkviolet-sardine-199164.hostingersite.com/api/block-user`,
            { id: userId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (res.data.status === true) {
            Swal.fire("Blocked!", res.data.message, "success");
            setUsers((prevUsers) =>
              prevUsers.filter((user) => user.id !== userId)
            );
          } else {
            Swal.fire("Failed!", res.data.message, "error");
          }
        } catch (error) {
          console.error("Error blocking user:", error);
          Swal.fire("Error!", "Failed to block the user.", "error");
        }
      }
    });
  };

  const deleteUser = async (userId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this action!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(
            `https://darkviolet-sardine-199164.hostingersite.com/api/delete-user`,
            { id: userId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (res.data.status === true) {
            Swal.fire("Deleted!", res.data.message, "success");
            setUsers((prevUsers) =>
              prevUsers.filter((user) => user.id !== userId)
            );
          } else {
            Swal.fire("Failed!", res.data.message, "error");
          }
        } catch (error) {
          console.error("Error deleting user:", error);
          Swal.fire("Error!", "Failed to delete the user.", "error");
        }
      }
    });
  };

  // Filter users
  const filteredUsers = users.filter((u) => {
    const matchName = u.name.toLowerCase().includes(searchText.toLowerCase());
    const matchRole = roleFilter ? u.role === roleFilter : true;
    return matchName && matchRole;
  });

  // Pagination calculations
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  // Action buttons
  const ActionButtons = () => (
    <div className="d-flex">
     
      <Link
        to="/create-user"
        className="btn btn-primary me-2"
        style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
      >
        <i className="bi bi-plus-lg me-1"></i>User
      </Link>
     
    </div>
  );

  // Pagination Component
const PaginationComponent = () => {
    const pageNumbers = [];
    const maxPageNumbers = 5; // Show only 5 page numbers at a time
    let startPage = Math.max(currentPage - 2, 1);
    let endPage = Math.min(startPage + maxPageNumbers - 1, totalPages);

    // Adjust startPage if we are near the end
    if (endPage - startPage + 1 < maxPageNumbers) {
      startPage = Math.max(endPage - maxPageNumbers + 1, 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(
        <li
          key={i}
          className={`page-item ${i === currentPage ? "active" : ""}`}
        >
          <button className="page-link" onClick={() => setCurrentPage(i)}>
            {i}
          </button>
        </li>
      );
    }

    return (
      <ul className="pagination">
        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
          <button
            className="page-link"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          >
            Previous
          </button>
        </li>
        {pageNumbers}
        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
          <button
            className="page-link"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          >
            Next
          </button>
        </li>
      </ul>
    );
  };


  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/users">Users</Link>
          </li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
              <div className="d-flex align-items-center flex-wrap">
                <Card.Title className="mb-0 me-3">Users</Card.Title>
                <div className="d-flex">
                  <Form.Control
                    type="search"
                    placeholder="Search"
                    className="me-2"
                    style={{ width: "150px" }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                  <Form.Select
                    className="me-2"
                    style={{ width: "150px" }}
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <option value="">All</option>
                    <option value="admin">Admin</option>
                     <option value="staff">Staff</option>
                    <option value="student">Student</option>
                  </Form.Select>
                 
                </div>
              </div>
              <ActionButtons />
            </Card.Header>

            <Card.Body>
              {loading ? (
                <div className="text-center">
                  <Spinner animation="border" />
                </div>
              ) : (
                <>
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th style={{ border: "1px solid #ddd" }}>User ID</th>
                        <th style={{ border: "1px solid #ddd" }}>Name</th>
                        <th style={{ border: "1px solid #ddd" }}>
                          Roll Number
                        </th>
                        <th style={{ border: "1px solid #ddd" }}>Calibre</th>
                        <th style={{ border: "1px solid #ddd" }}>DOJ</th>
                        <th style={{ border: "1px solid #ddd" }}>Branch</th>
                        <th style={{ border: "1px solid #ddd" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentUsers.length > 0 ? (
                        currentUsers.map((user, index) => (
                          <tr key={index}>
                            <td style={{ border: "1px solid #ddd" }}>
                              <div>{user.userId}</div>
                              <Badge
                                bg={user.role === "admin" ? "info" : "success"}
                                text={user.role === "admin" ? "dark" : "white"}
                              >
                                {user.role}
                              </Badge>
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              <div>{user.name}</div>
                              {user.subrole && (
                                <Badge bg="primary">{user.subrole}</Badge>
                              )}
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              {user.roll}
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              {user.calibre}
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              {user.doj}
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              {user.branch}
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              {user.actions.includes("view") && (
                                <Link to={`/view-user/${user.id}`}>
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    className="me-1"
                                  >
                                    <i className="bi bi-eye-fill"></i>
                                  </Button>
                                </Link>
                              )}

                              {user.actions.includes("edit") && (
                                <Link to={`/edit-user/${user.id}`}>
                                  <Button
                                    style={{
                                      backgroundColor: "#7E4BF4",
                                      borderColor: "#7E4BF4",
                                    }}
                                    size="sm"
                                    className="me-1"
                                  >
                                    <i className="bi bi-pencil-fill text-white"></i>
                                  </Button>
                                </Link>
                              )}

                              {user.actions.includes("block") && (
                                <Button
                                  variant="warning"
                                  size="sm"
                                  className="me-1"
                                  onClick={() => blockUser(user.id)}
                                >
                                  <i className="bi bi-slash-circle-fill text-white"></i>
                                </Button>
                              )}

                              {user.actions.includes("delete") && (
                                <Button
                                  variant="danger"
                                  size="sm"
                                  className="me-1"
                                  onClick={() => deleteUser(user.id)}
                                >
                                  <i className="bi bi-trash-fill"></i>
                                </Button>
                              )}

                              <Link
                                to={`/book-results/${user.id}`}
                                className="btn btn-primary"
                                style={{
                                  backgroundColor: "#0D9E81",
                                  borderColor: "#0D9E81",
                                }}
                                title="View Book Results"
                              >
                                <i className="bi bi-book me-1"></i>
                              </Link>

                              <Link
                                to={`/test-results/${user.id}`}
                                className="btn btn-primary"
                                style={{
                                  backgroundColor: "#0D9E81",
                                  borderColor: "#0D9E81",
                                  width: "50px",
                                  marginLeft: "5px",
                                }}
                                title="View Test Results"
                              >
                                <i className="bi bi-file-earmark-text me-1"></i>
                              </Link>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="text-center">
                            No users found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="d-flex justify-content-center mt-3">
                      <PaginationComponent />
                    </div>
                  )}

                  <div className="d-flex justify-content-end mt-3">
                    <ActionButtons />
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllUsers;
