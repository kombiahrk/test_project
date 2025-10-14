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
import { TOKEN } from "../../../constant/Token";
import Swal from "sweetalert2"; // Import SweetAlert2
import { API_URLS } from "../../../constant/Constants";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({ width: undefined });

  useEffect(() => {
     document.title = "Blocked Users | Prodigy Academy";
    function handleResize() {
      setWindowSize({ width: window.innerWidth });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
};

const BlockedUser = () => {
  const { width } = useWindowSize();
  const isMobile = width <= 768;

  const [blockedUsers, setBlockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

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
    footerButtons: {
      display: "flex",
      justifyContent: "center",
      gap: "1rem",
      marginTop: "1rem",
    },
  };

  useEffect(() => {
    const fetchBlockedUsers = async () => {
      try {
        const res = await axios.get(
          API_URLS.GET_BLOCKED_USERS,
          {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        if (res.data && res.data.status_code === 200) {
          setBlockedUsers(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching blocked users:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlockedUsers();
  }, []);

  const filteredUsers = blockedUsers.filter(
    (user) =>
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.user_id?.toLowerCase().includes(search.toLowerCase()) ||
      user.roll_no?.toLowerCase().includes(search.toLowerCase()) ||
      user.location?.toLowerCase().includes(search.toLowerCase())
  );


  // Function to unblock a user
  const unblockUser = (userId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You want to unblock this user!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, unblock it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(
           API_URLS.GET_UNBLOCKED_USERS,
            { id: userId },
            {
              headers: {
                Authorization: `Bearer ${TOKEN}`,
                "Content-Type": "application/json",
              },
            }
          );

          if (res.data.status === true) {
            Swal.fire("Unblocked!", res.data.message, "success");
            setBlockedUsers((prevUsers) =>
              prevUsers.filter((user) => user.id !== userId)
            );
          } else {
            Swal.fire("Failed!", res.data.message, "error");
          }
        } catch (error) {
          console.error("Error unblocking user:", error);
          Swal.fire("Error!", "Failed to unblock the user.", "error");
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
          <li className="breadcrumb-item active">Blocked Users</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">Blocked Users</Card.Title>
                <div style={styles.headerRightSection}>
                  <Link to="/all-user" className="btn btn-primary">
                    Users
                  </Link>
                  <Link to="/deleted-user" className="btn btn-danger">
                    Deleted Users
                  </Link>
                  <InputGroup style={{ width: "250px" }}>
                    <InputGroup.Text>
                      <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="search"
                      placeholder="Search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </InputGroup>
                </div>
              </div>
            </Card.Header>

            <Card.Body>
              {loading ? (
                <div className="text-center py-4">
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
                                  variant="success"
                                  size="sm"
                                  onClick={() => unblockUser(user.id)} // Unblock user on click
                                >
                                  <i className="bi bi-unlock-fill"></i>
                                </Button>
                                <Button variant="danger" size="sm">
                                  <i className="bi bi-trash-fill"></i>
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center">
                            No blocked users found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  {/* Footer Buttons */}
                  <div style={styles.footerButtons}>
                    <Link to="/all-user" className="btn btn-primary">
                      Users
                    </Link>
                    <Link to="/deleted-user" className="btn btn-danger">
                      Deleted Users
                    </Link> 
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

export default BlockedUser;
