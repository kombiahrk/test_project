import React, { useState, useEffect } from "react";
import { Button } from "react-bootstrap";
import { useParams, useNavigate, Link } from "react-router-dom";
import GoToTopButton from "../../../components/GoToTopButton";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";
import { Spinner } from "react-bootstrap";

const ViewOneBook = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // States
  const [bookDetails, setBookDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookDetails = async () => {
      if (!TOKEN || !id) {
        setError("Token or Book ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axios.post(
          API_URLS.GET_ONE_BOOK,
          { book_id: id },
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        );

        if (response.data && response.data.status === true) {
          setBookDetails(response.data.data);
        } else {
          setError(response.data.message || "Failed to fetch book details.");
        }
      } catch (err) {
        console.error("View Book API Error:", err);
        setError("An error occurred while fetching the book details.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetails();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" /> <h4 className="ms-3">Loading Book...</h4>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "red" }}>
        Error: {error}
      </div>
    );
  }

  if (!bookDetails) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        No details found for this book.
      </div>
    );
  }

  const questionGroups = Object.values(bookDetails.questions || {});

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "sans-serif",
        backgroundColor: "#f4f7f6",
      }}
    >
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/all-books">Books</Link>
          </li>
          <li className="breadcrumb-item active">View Book</li>
        </ol>
      </div>

      <div
        style={{
          backgroundColor: "#fff",
          padding: "24px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <i
            className="fas fa-book"
            style={{ fontSize: "24px", color: "#ef5350" }}
          ></i>
          <div>
            <h3 style={{ margin: "0 0 5px 0", color: "#444" }}>
              {bookDetails.name}
            </h3>
            <p style={{ margin: 0, color: "#888" }}>Name</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <i
            className="fas fa-layer-group"
            style={{ fontSize: "24px", color: "#ffca28" }}
          ></i>
          <div>
            <h3 style={{ margin: "0 0 5px 0", color: "#444" }}>
              {bookDetails.level_name}
            </h3>
            <p style={{ margin: 0, color: "#888" }}>Calibre</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <i className="fas fa-question-circle" style={{ fontSize: '24px', color: '#42a5f5' }}></i>
          <div>
            <h3 style={{ margin: '0 0 5px 0', color: '#444' }}>
              {bookDetails.total_questions || 0}
            </h3>
            <p style={{ margin: 0, color: '#888' }}>Questions</p>
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: "#fff",
          padding: "24px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
            borderBottom: "1px solid #eee",
            paddingBottom: "15px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <h3 style={{ margin: 0, color: "#444" }}>
              Q & A : {bookDetails.alias || `Set ${groupIndex + 1}`}
            </h3>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <Link to="/all-books" className="btn btn-secondary">
              <i className="fas fa-book me-1"></i>Books
            </Link>
            <Link
              to={`/edit-book/${id}`}
              className="btn"
              style={{ backgroundColor: "#7e57c2", color: "white" }}
            >
              <i className="fas fa-pencil-alt me-1"></i>Edit
            </Link>
          </div>
        </div>
        <div className="mb-4 d-flex flex-wrap gap-2">
          {Object.values(bookDetails.questions).map((section) => (
            <Button
              key={section.key}
              variant="success"
              size="sm"
              style={{
                  minWidth: "30px",
                  height: "30px",
                  fontSize: "0.8rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#007bff",
                  borderColor: "#007bff",
                  marginRight: "8px",
                  marginBottom: "8px",
                }}
              onClick={() =>
                document
                  .getElementById(`section-${section.key}`)
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              {section.key}
            </Button>
          ))}
        </div>
      </div>
      {/* Q & A Card - Dynamic Data */}
      {questionGroups.map((group, groupIndex) => (
        <div
          id={`section-${group.key}`}
          key={group.key || groupIndex}
          style={{
            backgroundColor: "#fff",
            padding: "24px",
            borderRadius: "8px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            marginBottom: "20px",
          }}
        >

          <div>
            <p
              style={{
                color: "white",
                backgroundColor: "#29b6f6",
                padding: "5px 10px",
                borderRadius: "4px",
                display: "inline-block",
                margin: "0 0 20px 0",
              }}
            >
              {group.title}
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "flex-start",
                gap: "15px",
              }}
            >
              {group.questions &&
                Object.keys(group.questions).map((questionKey, colIndex) => {
                  const numbers = group.questions[questionKey];
                  let answer = group.answers
                    ? group.answers[colIndex + 1]
                    : "N/A";

                  if (answer === null || answer === undefined) {
                    answer = "N/A";
                  }

                  return (
                    <div
                      key={colIndex}
                      style={{
                        flex: "0 1 80px",
                        textAlign: "center",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <p style={{ fontWeight: "bold", margin: "0 0 10px 0" }}>
                        {`${group.key.replace(/\s/g, "")}-${colIndex + 1}`}
                      </p>
                      <div
                        style={{
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                          flexGrow: 1,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        {numbers.length === 1 ? (
                          Number(numbers[0]) > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: "5px 0", }}>
                              {Array.from({ length: Number(numbers[0]) }).map((_, idx) => (
                                <img
                                  key={idx}
                                  src={`${window.location.origin}${import.meta.env.BASE_URL}abacus/abacus_beads.webp`}
                                  alt="Abacus bead"
                                  style={{ width: "30px", height: "auto", marginBottom: "2px" }}
                                />
                              ))}
                            </div>
                          ) : (
                            numbers[0]
                          )
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            {numbers.map((num, numIndex) => (
                              <p
                                key={numIndex}
                                style={{
                                  margin: 0,
                                  padding: "4px 0",
                                }}
                              >
                                {num}
                              </p>
                            ))}
                          </div>
                        )}
                        <p
                          className={` ${answer !== "N/A"
                            ? "bg-success text-white"
                            : "bg-light text-white"
                            }`}
                          style={{
                            margin: 0,
                            padding: "8px 0",
                            fontWeight: "bold",
                          }}
                        >
                          {answer}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      ))}

      <GoToTopButton />
    </div>
  );
};

export default ViewOneBook;