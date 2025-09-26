// src/pages/concepts/AllConcepts.jsx
import React, { useState, useEffect, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Form,
  Button,
  Table,
  InputGroup,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({ width: undefined });
  useEffect(() => {
    function handleResize() {
      setWindowSize({ width: window.innerWidth });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return windowSize;
};

const AllConcepts = () => {
  const { width } = useWindowSize();
  const isMobile = width <= 768;
  const navigate = useNavigate();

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
    actionButtons: { display: "flex", gap: "0.5rem" },
  };

  // State
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails from localStorage", e);
        return null;
      }
    }
    return null;
  }, []);

  // Fetch concepts
  const fetchConcepts = async () => {
    try {
      const response = await axios.get(
        "https://darkviolet-sardine-199164.hostingersite.com/api/get-concepts",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.status) {
        setConcepts(response.data.data);
      } else {
        setError("Failed to fetch concepts data.");
      }
    } catch (err) {
      console.error("Error fetching concepts:", err);
      setError("Error fetching data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConcepts();
  }, []);

  // ⚙ Settings
  const handleSettings = (id) => {
    navigate(`/concept-settings/${id}`);
  };

  // ✏ Edit
  const handleEdit = (id) => {
    navigate(`/edit-concept/${id}`);
  };

  // 🗑 Delete
  const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this concept?")) return;

  const deleteUrl =
    "https://darkviolet-sardine-199164.hostingersite.com/api/delete-concept";

  try {
    const res = await axios.post(
      deleteUrl,
      { id: id }, // 🔹 try { concept_id: id } if this fails
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Delete response:", res.data);

    if (res.data?.status_code === 200) {
      alert(res.data.message || "Concept deleted successfully.");
      setConcepts((prev) => prev.filter((c) => c.id !== id));
    } else {
      alert(res.data?.message || "Delete failed.");
    }
  } catch (err) {
    console.error("❌ Delete error:", err.response?.data || err.message);
    alert("Delete failed. Check console logs for details.");
  }
};


  // 🔎 Filter concepts based on search
  const filteredConcepts = concepts.filter((concept) =>
    concept.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">Concepts</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <div style={styles.headerContainer}>
                <Card.Title className="mb-0">All Concepts</Card.Title>
                <div style={styles.headerRightSection}>
                  <Link
                    to="/create-concept"
                    className="btn btn-primary"
                    style={{
                      backgroundColor: "#0D9E81",
                      borderColor: "#0D9E81",
                    }}
                  >
                    <i className="bi bi-plus-lg me-1"></i>Create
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
              <Table responsive striped>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Students</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredConcepts.length > 0 ? (
                    filteredConcepts.map((concept) => (
                      <tr key={concept.id}>
                        <td>{concept.id}</td>
                        <td>{concept.name}</td>
                        <td>{concept.students}</td>
                        <td>
                          <div style={styles.actionButtons}>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleSettings(concept.id)}
                            >
                              <i className="bi bi-gear-fill"></i>
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleEdit(concept.id)}
                            >
                              <i className="bi bi-pencil-fill"></i>
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDelete(concept.id)}
                            >
                              <i className="bi bi-trash-fill"></i>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center text-muted">
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllConcepts;         