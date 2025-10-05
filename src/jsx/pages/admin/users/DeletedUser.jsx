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

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
  });

  useEffect(() => {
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
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-deleted-users",
          {
            headers: {
              Authorization: `Bearer ${token}`,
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

  // 🔹 Restore user function
  const restoreUser = async (userId) => {
    try {
      const res = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/restore-user",
        { id: userId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.data.status === true) {
        alert(res.data.message); // Show success message
        // Reload the list of deleted users
        const updatedUsers = deletedUsers.filter((user) => user.id !== userId);
        setDeletedUsers(updatedUsers);
      } else {
        alert(res.data.message); // Show error message
      }
    } catch (error) {
      console.error("Error restoring user:", error);
      alert("Failed to restore the user.");
    }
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
                      <th>User ID</th>
                      <th>Name</th>
                      <th>Roll Number</th>
                      <th>Branch</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user, index) => (
                        <tr key={index}>
                          <td>{user.user_id}</td>
                          <td>{user.name}</td>
                          <td>{user.roll_no}</td>
                          <td>{user.location}</td>
                          <td>
                            <div style={styles.actionButtons}>
                              <Button variant="primary" size="sm">
                                <i className="bi bi-eye-fill"></i>
                              </Button>
                              <Button
                                variant="info"
                                size="sm"
                                onClick={() => restoreUser(user.id)} // Call restoreUser function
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
