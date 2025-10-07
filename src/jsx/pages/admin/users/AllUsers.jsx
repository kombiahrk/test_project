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
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2"; // Import SweetAlert2

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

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
  }, []);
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

  // Function to block a user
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
            // Filter out the blocked user from the current users state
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

  // --- START OF NEW CHANGES (Delete Function) ---
  // --- START OF NEW CHANGES (Delete Function) ---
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
            `https://darkviolet-sardine-199164.hostingersite.com/api/delete-user`, // Your delete API endpoint
            { id: userId }, // Sending the user ID in the request body
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (res.data.status === true) {
            Swal.fire("Deleted!", res.data.message, "success");
            // Remove the deleted user from the current users state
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
  // --- END OF NEW CHANGES (Delete Function) ---

  // --- END OF NEW CHANGES (Delete Function) ---

  // Filter users
  const filteredUsers = users.filter((u) => {
    const matchName = u.name.toLowerCase().includes(searchText.toLowerCase());
    const matchRole = roleFilter ? u.role === roleFilter : true;
    return matchName && matchRole;
  });

  // Reusable Buttons Group (Top + Bottom)
  const ActionButtons = () => (
    <div className="d-flex">
      <Button
        variant="primary"
        className="me-2"
        style={{ backgroundColor: "#6C42A1", borderColor: "#6C42A1" }}
      >
        <i className="bi bi-download me-1"></i>Download
      </Button>
      <Link
        to="/create-user"
        className="btn btn-primary me-2"
        style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}
      >
        <i className="bi bi-plus-lg me-1"></i>User
      </Link>
      <Link to="/blocked-user" className="btn btn-warning me-2">
        Blocked Users
      </Link>
      <Link to="/deleted-user" className="btn btn-danger">
        Deleted Users
      </Link>
    </div>
  );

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
            {/* -------- TOP Section -------- */}
            <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
              {/* Left side */}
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
                    <option value="student">Student</option>
                  </Form.Select>
                  <Button variant="primary">Search</Button>
                </div>
              </div>

              {/* Right side buttons */}
              <ActionButtons />
            </Card.Header>

            {/* -------- TABLE Section -------- */}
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
                        <th>User ID</th>
                        <th>Name</th>
                        <th>Roll Number</th>
                        <th>Calibre</th>
                        <th>DOJ</th>
                        <th>Branch</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user, index) => (
                          <tr key={index}>
                            <td>
                              <div>{user.userId}</div>
                              <Badge
                                bg={user.role === "admin" ? "info" : "success"}
                                text={user.role === "admin" ? "dark" : "white"}
                              >
                                {user.role}
                              </Badge>
                            </td>
                            <td>
                              <div>{user.name}</div>
                              {user.subrole && (
                                <Badge bg="primary">{user.subrole}</Badge>
                              )}
                            </td>
                            <td>{user.roll}</td>
                            <td>{user.calibre}</td>
                            <td>{user.doj}</td>
                            <td>{user.branch}</td>
                            <td>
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
                                  onClick={() => blockUser(user.id)} // Block user on click
                                >
                                  <i className="bi bi-slash-circle-fill text-white"></i>
                                </Button>
                              )}
                              {user.actions.includes("delete") && (
                                // --- START OF CHANGE ---
                                <Button
                                  variant="danger"
                                  size="sm"
                                  className="me-1"
                                  onClick={() => deleteUser(user.id)} // Call deleteUser function
                                >
                                  <i className="bi bi-trash-fill"></i>
                                </Button>
                                // --- END OF CHANGE ---
                              )}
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

                  {/* -------- BOTTOM Buttons -------- */}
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
