import React, { useEffect, useState } from "react";
import { Container, Row, Col, Button, Card, Spinner } from "react-bootstrap";
import { FaClock, FaCalendarAlt } from "react-icons/fa";
import { useParams } from "react-router-dom";
import axios from "axios";

const API_URL =
  "https://darkviolet-sardine-199164.hostingersite.com/api/student-book-result";

const BookView = () => {
  const { resultId } = useParams();
  const [loading, setLoading] = useState(true);
  const [bookData, setBookData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookData = async () => {
      try {
        const formData = new FormData();
        formData.append("user_id", 753); // replace dynamically if needed
        formData.append("result_id", resultId);

        const token = localStorage.getItem("userDetails")
          ? JSON.parse(localStorage.getItem("userDetails")).idToken
          : null;

        if (!token) {
          setError("Token not found!");
          setLoading(false);
          return;
        }

        const res = await axios.post(API_URL, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });

        if (res.data.status) setBookData(res.data.data);
        else setError(res.data.message || "Failed to fetch book data");
      } catch (err) {
        setError(err.message || "Network error");
      } finally {
        setLoading(false);
      }
    };

    fetchBookData();
  }, [resultId]);

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (error) return <div className="text-danger text-center my-5">{error}</div>;
  if (!bookData) return <div className="text-center my-5">No data found</div>;

  const book_info = bookData?.book_info || {};
  const sectionKeys = Object.keys(book_info.questions || {});

  // Top buttons: one per section
  const topButtons = sectionKeys.map((key) => {
    const cleanKey = key.replace(/\s|\n/g, ""); // remove spaces/newlines
    return {
      id: `section-${cleanKey}`,
      label: cleanKey,
    };
  });

  return (
    <Container fluid className="p-4 bg-light">
      {/* Header */}
      <Row className="g-3 mb-4">
        <Col md={6}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
            <FaClock className="text-info fs-1" />
            <div className="text-end">
              <h5 className="mb-0">{book_info?.name || "Book Name"}</h5>
              <small className="text-muted">Book</small>
            </div>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
            <FaCalendarAlt className="text-primary fs-1" />
            <div className="text-end">
              <h5 className="mb-0">{bookData.book_answer?.book_start_date || "Start Date"}</h5>
              <small className="text-muted">Book Date</small>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Top Section Buttons */}
      <Card className="shadow-sm mb-4 p-3">
        <div className="d-flex flex-wrap gap-2">
          {topButtons.map((btn) => (
            <Button
              key={btn.id}
              size="sm"
              variant="primary"
              onClick={() => {
                document.getElementById(btn.id)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </Card>

      {/* Sections */}
      {sectionKeys.map((sectionKey) => {
        const section = book_info.questions[sectionKey];
        const cleanKey = sectionKey.replace(/\s|\n/g, "");
        const questions = section?.questions || {};

        return (
          <Card className="shadow-sm mb-4" key={sectionKey} id={`section-${cleanKey}`}>
            <Card.Header>
              <h6 className="fw-bold mb-0">{section?.title || sectionKey}</h6>
            </Card.Header>
            <Card.Body className="d-flex flex-wrap gap-3">
              {Object.entries(questions).map(([qKey, questionData], idx) => (
                <div
                  key={qKey}
                  className="d-flex flex-column mb-3"
                  style={{ marginRight: "15px" }}
                >
                  {/* Question Name */}
                  <div
                    className="d-flex align-items-center justify-content-center border fw-semibold"
                    style={{
                      minWidth: "70px",
                      height: "35px",
                      backgroundColor: "#f0f0f0",
                    }}
                  >
                    {`${cleanKey} ${idx + 1}`}
                  </div>

                  {/* Numbers */}
                  {questionData?.question_data?.map((num, i) => {
                    const isWrong = num < 0;
                    return (
                      <div
                        key={i}
                        className="d-flex align-items-center justify-content-center border p-2"
                        style={{
                          height: "35px",
                          minWidth: "70px",
                          fontSize: "0.9rem",
                          borderColor: "#dee2e6",
                          marginTop: "-1px",
                          backgroundColor: isWrong ? "#ffe6e6" : "#fff",
                        }}
                      >
                        {isWrong ? (
                          <input
                            type="text"
                            defaultValue={Math.abs(num)}
                            style={{
                              width: "50px",
                              textAlign: "center",
                              border: "none",
                              backgroundColor: "#ffe6e6",
                            }}
                          />
                        ) : (
                          <span className="text-dark">{num}</span>
                        )}
                      </div>
                    );
                  })}

                  {/* Correct Answer */}
                  <div
                    className="d-flex align-items-center justify-content-center border bg-success text-white fw-bold"
                    style={{
                      height: "35px",
                      minWidth: "70px",
                      fontSize: "0.9rem",
                      marginTop: "-1px",
                    }}
                  >
                    {questionData?.correct_answer || "-"}
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
        );
      })}
    </Container>
  );
};

export default BookView;
