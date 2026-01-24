import React, { useEffect, useState, useMemo } from "react";
import { Row, Col, Card, Form, Button, Table, Badge, Spinner } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { saveAs } from "file-saver";
import { API_URLS } from "../../../constant/Constants";
import GoToTopButton from "../../../components/GoToTopButton";
import { fetchLocationsApi } from "../fees/FeesApi"; // Import fetchLocationsApi

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [locations, setLocations] = useState([]); // New state for locations
  const [locationFilter, setLocationFilter] = useState(""); // New state for location filter
  const [concepts, setConcepts] = useState([]); // New state for concepts
  const [conceptFilter, setConceptFilter] = useState(""); // New state for concept filter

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
    document.title = "All Users | Prodigy Academy";
    const fetchUsers = async () => {
      try {
        const res = await axios.get(API_URLS.ALL_USERS, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          params: {
            // New: Pass concept_id as a parameter
            concept_id: conceptFilter ? concepts.find((c) => c.name === conceptFilter)?.id : undefined,
            user_type: roleFilter || undefined,
          },
        });

        if (res.data.status_code === 200 && Array.isArray(res.data.data)) {
          const mappedUsers = res.data.data.map((u) => {
            let dobMonth = "";

            if (u.dob) {
              const dateObj = new Date(u.dob);
              const monthName = dateObj.toLocaleString("default", { month: "long" });
              const monthNumber = dateObj.getMonth() + 1;
              dobMonth = `${monthName}-${monthNumber}`;
            }

            let calibre = [];

            if (u.active_concepts && u.active_concepts.length > 0) {
              if (conceptFilter) {
                // 🔹 show ONLY selected concept level
                const selectedConcept = u.active_concepts.find(
                  (c) => c.name === conceptFilter
                );

                if (selectedConcept) {
                  const level = selectedConcept.levels?.find(
                    (l) => l.id === selectedConcept.pivot?.level_id
                  );

                  if (level?.name) {
                    calibre = [
                      {
                        concept: selectedConcept.name,
                        level: level.name,
                      },
                    ];
                  }
                }
              } else {
                // 🔹 show ALL concept levels
                calibre = u.active_concepts
                  .map((c) => {
                    const level = c.levels?.find(
                      (l) => l.id === c.pivot?.level_id
                    );
                    if (!level?.name) return null;

                    return {
                      concept: c.name,
                      level: level.name,
                    };
                  })
                  .filter(Boolean);
              }
            }


            return {
              id: u.id,
              userId: u.user_id,
              name: u.name,
              email: u.email,
              role: u.type,
              subrole: u.type === "student" && u.active_concepts && u.active_concepts.length > 0
                ? u.active_concepts.map(c => c.name).join(", ")
                : "",
              roll: u.roll_no,
              calibre,
              doj: u.doj,
              dob: u.dob,
              dob_month: dobMonth,
              parent: u.parent,
              slot_1_day: u.slot_1_day,
              slot_2_day: u.slot_2_day,
              slot_1_from: u.slot_1_from,
              slot_1_to: u.slot_1_to,
              slot_2_from: u.slot_2_from,
              slot_2_to: u.slot_2_to,
              branch: u.location,
              sex: u.sex,
              contact_1: u.contact_1 || "",
              contact_2: u.contact_2 || "",
              test_names: u.test_names || "",
              status: u.status == 1 ? "NO" : "YES",
              actions: u.type === "admin" ? ["view", "edit", "key", "block"] : ["view", "edit", "key", "block", "delete"],
            };
          });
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
  }, [token, locationFilter, conceptFilter]); // Added locationFilter and conceptFilter to dependencies

  useEffect(() => {
    const getLocations = async () => {
      try {
        const locationsData = await fetchLocationsApi();
        if (locationsData?.status && locationsData.data.length > 0) {
          setLocations(locationsData.data);
        } else {
          setLocations([]);
        }
      } catch (err) {
        console.error("Error fetching locations:", err);
        setLocations([]);
      }
    };
    getLocations();
  }, []); // Empty dependency array to run once on mount

  useEffect(() => {
    if (locationFilter) {
      const selectedLocationObj = locations.find((loc) => loc.name === locationFilter);
      if (selectedLocationObj) {
        fetchConceptsByLocation(selectedLocationObj.id);
      }
    } else {
      setConcepts([]); // Clear concepts if no location is selected
      setConceptFilter(""); // Clear concept filter as well
    }
  }, [locationFilter, locations, token]); // Add token to dependencies

  // Fetch concepts by location
  const fetchConceptsByLocation = async (locationId) => {
    if (!locationId) {
      setConcepts([]);
      return;
    }
    try {
      const response = await axios.post(API_URLS.GET_CONCEPT_LOCATIONS, { location_id: locationId }, { headers: { Authorization: `Bearer ${token}` } });
      if (response.data.status && Array.isArray(response.data.data)) {
        setConcepts(response.data.data);
      } else {
        setConcepts([]);
      }
    } catch (err) {
      console.error("Error fetching concepts:", err);
      setConcepts([]);
    }
  };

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
            API_URLS.BLOCK_USERS,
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
            setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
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
            API_URLS.DELETE_USERS,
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
            setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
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
    const search = searchText.toLowerCase();
    const calibreText = Array.isArray(u.calibre)
      ? u.calibre.map(c => `${c.concept} ${c.level}`).join(" ").toLowerCase()
      : "";
    const matchSearch = u.userId.toLowerCase().includes(search) || u.name.toLowerCase().includes(search) || (u.roll || "").toLowerCase().includes(search) || calibreText.includes(search) || (u.doj || "").toLowerCase().includes(search) || (u.branch || "").toLowerCase().includes(search) || u.role.toLowerCase().includes(search) || (u.subrole || "").toLowerCase().includes(search);

    const matchRole = roleFilter ? u.role === roleFilter : true;
    const matchLocation = locationFilter ? u.branch === locationFilter : true;
    // Removed matchConcept filter as backend now handles concept filtering
    return matchSearch && matchRole && matchLocation;
  });

  // Action buttons
  const ActionButtons = () => (
    <div className="d-flex">
      <Link to="/create-user" className="btn btn-primary me-2" style={{ backgroundColor: "#0D9E81", borderColor: "#0D9E81" }}>
        <i className="bi bi-plus-lg me-1"></i>Add User
      </Link>

      <Button className="btn btn-secondary" onClick={exportToCSV}>
        <i className="bi bi-download me-1"></i>Export CSV
      </Button>
    </div>
  );

  const exportToCSV = () => {
    if (users.length === 0) return;

    const headers = ["S.No", "User ID", "Roll Number", "Student Name", "Email", "Sex", "Calibre", "Branch", "DOJ", "DOB", "DOB MONTH", "Parent Name", "Slot 1 Day", "Slot 1 From", "Slot 1 To", "Slot 2 Day", "Slot 2 From", "Slot 2 To", "Address", "Contact", "Whatsapp", "Allowed Tests", "Blocked User"];
    console.log(users);
    const rows = users.map((u, index) => [index + 1, u.userId, u.roll, u.name, u.email || "", u.sex || "", u.calibre || "", u.branch || "", u.doj || "", u.dob || "", u.dob_month || "", u.parent || "", u.slot_1_day || "", u.slot_1_from || "", u.slot_1_to || "", u.slot_2_day || "", u.slot_2_from || "", u.slot_2_to || "", u.address || "", u.contact_1 || "", u.contact_2 || "", u.test_names || "", u.status || ""]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.map((v) => `"${v}"`).join(","))].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "users.csv");
  };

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
        <li key={i} className={`page-item ${i === currentPage ? "active" : ""}`}>
          <button className="page-link" onClick={() => setCurrentPage(i)}>
            {i}
          </button>
        </li>
      );
    }

    return (
      <ul className="pagination">
        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}>
            Previous
          </button>
        </li>
        {pageNumbers}
        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
          <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}>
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
                  <Form.Control type="search" placeholder="Search" className="me-2" style={{ width: "150px" }} value={searchText} onChange={(e) => setSearchText(e.target.value)} />
                  <Form.Select className="me-2" style={{ width: "150px" }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                    <option value="">All</option>
                    <option value="admin">Admin</option>
                    <option value="staff">Staff</option>
                    <option value="student">Student</option>
                  </Form.Select>
                  <Form.Select // New Location Filter
                    className="me-2"
                    style={{ width: "150px" }}
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  >
                    <option value="">All Locations</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.name}>
                        {loc.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Select // New Concept Filter
                    className="me-2"
                    style={{ width: "150px" }}
                    value={conceptFilter}
                    onChange={(e) => setConceptFilter(e.target.value)}
                    disabled={!locationFilter || concepts.length === 0} // Disable if no location selected or no concepts
                  >
                    <option value="">All Concepts</option>
                    {concepts.map((concept) => (
                      <option key={concept.id} value={concept.name}>
                        {concept.name}
                      </option>
                    ))}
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
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          ID
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          User ID
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          Name
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          Roll Number
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          Calibre
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          DOJ
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          Branch
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          Sex
                        </th>
                        <th
                          style={{
                            border: "1px solid #ddd",
                            position: "sticky",
                            top: 0,
                            backgroundColor: "#fff",
                            zIndex: 10,
                          }}
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user, index) => (
                          <tr key={index}>
                            <td style={{ border: "1px solid #ddd" }}>
                              <div>{user.id}</div>
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              <div>{user.userId}</div>
                              <Badge bg={user.role === "admin" ? "info" : user.role === "staff" ? "warning" : "success"} text={user.role === "admin" ? "dark" : "white"}>
                                {user.role}
                              </Badge>
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>
                              <div>{user.name.toUpperCase()}</div>

                              {user.subrole &&
                                user.subrole.split(", ").map((conceptName, idx) => (
                                  <Badge key={idx} bg="primary" className="me-1 mb-1">
                                    {conceptName}
                                  </Badge>
                                ))}
                            </td>
                            <td style={{ border: "1px solid #ddd" }}>{user.roll}</td>
                            <td style={{ border: "1px solid #ddd" }}>
                              {Array.isArray(user.calibre) &&
                                user.calibre.map((c, idx) => (
                                  <Badge key={idx} bg="secondary" className="me-1 mb-1">
                                    {c.concept} – {c.level}
                                  </Badge>
                                ))}
                            </td>

                            <td style={{ border: "1px solid #ddd" }}>{user.doj}</td>
                            <td style={{ border: "1px solid #ddd" }}>{user.branch}</td>
                            <td style={{ border: "1px solid #ddd" }}>{user.sex}</td>
                            <td style={{ border: "1px solid #ddd" }}>
                              {user.actions.includes("view") && (
                                <Link to={`/view-user/${user.id}`}>
                                  <Button variant="primary" size="sm" className="me-1" title="View">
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
                                    title="Edit"
                                    size="sm"
                                    className="me-1"
                                  >
                                    <i className="bi bi-pencil-fill text-white"></i>
                                  </Button>
                                </Link>
                              )}

                              {user.actions.includes("block") && (
                                <Button variant="warning" size="sm" className="me-1" onClick={() => blockUser(user.id)} title="block">
                                  <i className="bi bi-lock-fill text-white"></i>
                                </Button>
                              )}
                              {user.actions.includes("delete") && (
                                <Button variant="danger" size="sm" className="me-1" onClick={() => deleteUser(user.id)} title="Delete">
                                  <i className="bi bi-trash-fill"></i>
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" className="text-center">
                            No users found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>

                  <div className="d-flex justify-content-end mt-3">
                    <ActionButtons />
                  </div>
                </>
              )}
            </Card.Body>
            <GoToTopButton />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllUsers;