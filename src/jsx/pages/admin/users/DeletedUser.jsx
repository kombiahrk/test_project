import React, { useState, useEffect, useMemo } from "react";
import {
  Row,
  Col,
  Card, 
  Form,
  Button,
  Table,
  InputGroup,
  Spinner,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token"; 
import Swal from "sweetalert2"; // Import SweetAlert2

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
  });

  useEffect(() => {
     document.title = "Deleted Users | Prodigy Academy";
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
      });
    }

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
};

const DeletedUser = () => {
  const { width } = useWindowSize();
  const isMobile = width <= 768;

  const [deletedUsers, setDeletedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");


  const styles = {
    headerContainer: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      justifyContent: "space-between",
      width: "100%",
      gap: "1rem",
    },
    headerRightSection: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "stretch" : "center",
      gap: "0.5rem",
    },
    actionButtons: {
      display: "flex",
      gap: "0.5rem",
    },
    footerContainer: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "0.5rem",
      paddingTop: "1rem",
    },
  };

  // 🔹 Fetch deleted users from API
  useEffect(() => {
    const fetchDeletedUsers = async () => {
      try {
        const res = await axios.get(
          API_URLS.GET_DELETED_USERS,
          {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          }
        );
        if (res.data.status_code === 200) {
          setDeletedUsers(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching deleted users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDeletedUsers();
  }, []);

  // 🔹 Filter users by search term
  const filteredUsers = deletedUsers.filter((user) => {
    const term = searchTerm.toLowerCase();
    return (
      user.user_id?.toLowerCase().includes(term) ||
      user.name?.toLowerCase().includes(term) ||
      user.roll_no?.toLowerCase().includes(term) ||
      user.location?.toLowerCase().includes(term)
    );
  });

  // 🔹 Restore user function with SweetAlert
  const restoreUser = async (userId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You want to restore this user!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, restore it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(
            API_URLS.RESTORE_USERS,
            { id: userId },
            {
              headers: {
                Authorization: `Bearer ${TOKEN}`,
              },
            }
          );

          if (res.data.status === true) {
            Swal.fire("Restored!", res.data.message, "success");
            // Reload the list of deleted users
            const updatedUsers = deletedUsers.filter(
              (user) => user.id !== userId
            );
            setDeletedUsers(updatedUsers);
          } else {
            Swal.fire("Failed!", res.data.message, "error");
          }
        } catch (error) {
          console.error("Error restoring user:", error);
          Swal.fire("Error!", "Failed to restore the user.", "error");
        }
      }
    });
  };

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/all-user">Users</Link>
          </li>
          <li className="breadcrumb-item active">Deleted Users</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">Deleted Users</Card.Title>
                <div style={styles.headerRightSection}>
                  <Link to="/all-user" className="btn btn-secondary">
                    Users
                  </Link>
                  <Link to="/blocked-user" className="btn btn-warning">
                    Blocked Users
                  </Link>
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
              </div>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <div className="text-center p-4">
                  <Spinner animation="border" />
                </div>
              ) : (
                <Table responsive striped>
                  <thead>
                    <tr>
                      <th style={{ border: "1px solid #ddd" }}>User ID</th>
                      <th style={{ border: "1px solid #ddd" }}>Name</th>
                      <th style={{ border: "1px solid #ddd" }}>Roll Number</th>
                      <th style={{ border: "1px solid #ddd" }}>Branch</th>
                      <th style={{ border: "1px solid #ddd" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user, index) => (
                        <tr key={index}>
                          <td style={{ border: "1px solid #ddd" }}>
                            {user.user_id}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            {user.name}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            {user.roll_no}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            {user.location}
                          </td>
                          <td style={{ border: "1px solid #ddd" }}>
                            <div style={styles.actionButtons}>
                            <Link to={`/view-user/${user.id}`}>
                                                              <Button
                                                                variant="primary" 
                                                                size="sm"
                                                                className="me-1"
                                                                title="View"
                                                              >
                                                                <i className="bi bi-eye-fill"></i>
                                                              </Button>
                                                            </Link>
                              <Button
                                variant="info"
                                size="sm"
                                onClick={() => restoreUser(user.id)}
                              >
                                Restore
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="text-center">
                          No data found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              )}

              {/* Footer Buttons */}
              <div style={styles.footerContainer}>
                <Link to="/all-user" className="btn btn-secondary">
                  Users
                </Link>
                <Link to="/blocked-user" className="btn btn-warning">
                  Blocked Users
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default DeletedUser;
