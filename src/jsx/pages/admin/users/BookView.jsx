import React, { useEffect, useState, useCallback } from "react";
import { Container, Row, Col, Button, Card, Spinner } from "react-bootstrap";
import { FaRegUserCircle, FaPenSquare, FaCheckSquare, FaClock, FaCalendarAlt } from "react-icons/fa";
import { useParams } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import GoToTopButton from "../../../components/GoToTopButton";
import { API_URLS } from "../../../constant/Constants";
import Profile from "../../../../assets/images/profile/user-profile.jpg";
import AbacusBeads from "../../../components/AbacusBeads.jsx";

const API_URL = API_URLS.STUDENT_BOOK_RESULTS;

const UPDATE_API_URL = API_URLS.UPDATE_BOOK_RESULT;

const BookView = () => {
  const { resultId } = useParams();
  const [loading, setLoading] = useState(true);
  const [bookData, setBookData] = useState(null);
  const [error, setError] = useState("");
  const [refreshFlag, setRefreshFlag] = useState(false);
  
  const [boxWidth, setBoxWidth] = useState(100);

  useEffect(() => {
    const updateBoxWidth = () => {
      const w = window.innerWidth;
      if (w === 768) setBoxWidth(35); // Mobile
      else if (w === 1024) setBoxWidth(60); // Desktop
      else if (w === 1440) setBoxWidth(75); // Desktop
      else setBoxWidth(100); // Large screens
    };

    updateBoxWidth(); // initial call
    window.addEventListener("resize", updateBoxWidth);

    return () => window.removeEventListener("resize", updateBoxWidth);
  }, []);

  // --- Scroll Position Persistence Logic ---
  const localStorageKey = `bookViewScrollPosition_${resultId}`;
  const scrollRestored = React.useRef(false); // Ref to track if scroll has been restored

  // Debounce function
  const debounce = (func, delay) => {
    let timeout;
    return function executed(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, delay);
    };
  };

  const saveScrollPosition = useCallback(() => {
    localStorage.setItem(localStorageKey, window.scrollY);
  }, [localStorageKey]);

  useEffect(() => {
    // Add debounced scroll event listener
    const debouncedSaveScrollPosition = debounce(saveScrollPosition, 200);
    window.addEventListener("scroll", debouncedSaveScrollPosition);

    // Clean up event listener on unmount
    return () => {
      window.removeEventListener("scroll", debouncedSaveScrollPosition);
    };
  }, [saveScrollPosition]); // No localStorageKey dependency here as saveScrollPosition already has it

  useEffect(() => {
    // Restore scroll position ONLY AFTER bookData is loaded and not loading anymore
    if (!loading && bookData && !scrollRestored.current) {
      const storedPosition = localStorage.getItem(localStorageKey);
      console.log("storedPosition", storedPosition);
      if (storedPosition) {
        window.scrollTo(0, parseInt(storedPosition, 10));
        scrollRestored.current = true; // Mark as restored
      }
    }
  }, [loading, bookData, localStorageKey]); // Dependencies changed to loading and bookData

  // --- End Scroll Position Persistence Logic ---


  useEffect(() => {
    const fetchBookData = async () => {
      try {
        // Get user_id from localStorage
        const userDetailsString = localStorage.getItem("userDetails");
        let userId = null;
        let token = null;

        if (userDetailsString) {
          try {
            const userDetails = JSON.parse(userDetailsString);
            userId = userDetails?.localId || null; // <-- get localId as user_id
            token = userDetails?.idToken || null; // keep token for auth
          } catch (e) {
            console.error("Error parsing userDetails from localStorage", e);
          }
        }

        if (!token || !userId) {
          setError("Token or user ID not found!");
          setLoading(false);
          return;
        }

        const formData = new FormData();
        formData.append("user_id", userId);
        formData.append("result_id", resultId);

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
  }, [resultId, refreshFlag]);

  useEffect(() => {
    if (bookData?.book_info?.name) {
      const siteName = "Prodigy Academy";
      document.title = `${bookData?.user.name} | ${siteName}`;
    } else {
      document.title = "Book View | MySiteName";
    }
  }, [bookData]);

  const handleSubmit = async () => {
    if (!bookData) return;

    const keys = [];
    const romans = [];
    const answers = [];

    const questionsObj = bookData.book_info.questions;

    Object.entries(questionsObj).forEach(([sectionKey, section]) => {
      const qs = section.questions || {};

      Object.entries(qs).forEach(([qKey, questionData], idx) => {
        keys.push(sectionKey);
        romans.push(idx + 1);
        answers.push(questionData.user_answer || "");
      });
    });

    try {
      const token = localStorage.getItem("userDetails") ? JSON.parse(localStorage.getItem("userDetails")).idToken : null;

      if (!token) {
        alert("Token not found!");
        return;
      }

      const userId = bookData.user.id;

      const payload = {
        user_id: userId,
        book_ans_id: resultId,
        book_id: bookData.book_info.id,
        keys,
        romans,
        answers,
      };

      const res = await axios.post(UPDATE_API_URL, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.data.status) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Answers submitted successfully!",
          timer: 1300,
          showConfirmButton: false,
        });
        setRefreshFlag((prev) => !prev);
      } else {
        alert(res.data.message || "Failed to submit answers");
      }
    } catch (err) {
      alert(err.message || "Network error");
    }
  };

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

  let totalQuestions = 0;
  let answeredCount = 0;
  let correctCount = 0;

  sectionKeys.forEach((sectionKey) => {
    const section = book_info.questions[sectionKey];
    const questions = section?.questions || {};

    Object.values(questions).forEach((questionData) => {
      totalQuestions++;
      if (questionData.user_answer && questionData.user_answer !== "") {
        answeredCount++;
        if (questionData.status === "correct") {
          correctCount++;
        }
      }
    });
  });

  const topButtons = sectionKeys.map((key) => {
    const cleanKey = key.replace(/\s|\n/g, "");
    return {
      id: `section-${cleanKey}`,
      label: cleanKey,
    };
  });

  return (
    <Container fluid className="p-4 bg-light">
      {/* Header */}
      <Row className="g-3">
        <Col md={2}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-center">
            <div className="text-center">{bookData.user.photo_url ? <img src={bookData.user.photo_url} width={100} alt="User Profile" /> : <img src={Profile} width={100} alt="Default Profile" />}</div>
          </Card>
        </Col>
        <Col md={10}>
          <Row className="g-3">
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaRegUserCircle className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">{bookData?.user.name || "Book Name"}</h5>
                  <small className="text-muted">Student Name</small>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaPenSquare className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {answeredCount} / {totalQuestions}
                  </h5>
                  <small className="text-muted">Answered</small>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaCheckSquare className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">
                    {correctCount} / {answeredCount || 0}
                  </h5>
                  <small className="text-muted">Score</small>
                </div>
              </Card>
            </Col>
          </Row>
          <Row className="g-3 mb-4">
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaClock className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">{book_info?.name || "Book Name"}</h5>
                  <small className="text-muted">Book</small>
                </div>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaCalendarAlt className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">{bookData.book_answer?.book_start_date || "Start Date"}</h5>
                  <small className="text-muted">Book Date</small>
                </div>
              </Card>
            </Col>
          </Row>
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
              onClick={() => {
                document.getElementById(btn.id)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </Card>
      <div
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: "10px", // spacing between buttons
        }}
      >
        {/* Submit Answers */}
        <Button variant="success" onClick={handleSubmit}>
          Submit Answers
        </Button>

        {/* Lock Book */}
        <Button
          variant="danger"
          onClick={async () => {
            try {
              const token = JSON.parse(localStorage.getItem("userDetails"))?.idToken;
              if (!token) return alert("Token not found!");

              const payload = {
                book_answer_id: resultId,
                action: "lock",
              };

              const res = await axios.post(API_URLS.LOCKANDUNLOCKBOOK, payload, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              });

              if (res.data.status) {
                Swal.fire({
                  icon: "success",
                  title: "Locked!",
                  text: "Book locked successfully!",
                  timer: 1300,
                  showConfirmButton: false,
                });
                setRefreshFlag((prev) => !prev);
              } else alert(res.data.message || "Failed to lock book");
            } catch (err) {
              alert(err.message || "Network error");
            }
          }}
        >
          Lock Book
        </Button>

        {/* Unlock Book */}
        <Button
          variant="primary"
          onClick={async () => {
            try {
              const token = JSON.parse(localStorage.getItem("userDetails"))?.idToken;
              if (!token) return alert("Token not found!");

              const payload = {
                book_answer_id: resultId,
                action: "unlock",
              };

              const res = await axios.post(API_URLS.LOCKANDUNLOCKBOOK, payload, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              });

              if (res.data.status) {
                Swal.fire({
                  icon: "success",
                  title: "Unlocked!",
                  text: "Book unlocked successfully!",
                  timer: 1500,
                  showConfirmButton: false,
                });
                setRefreshFlag((prev) => !prev);
              } else alert(res.data.message || "Failed to unlock book");
            } catch (err) {
              alert(err.message || "Network error");
            }
          }}
        >
          Unlock Book
        </Button>
      </div>

      {/* Sections */}
      {sectionKeys.map((sectionKey) => {
        const section = book_info.questions[sectionKey];
        const cleanKey = sectionKey.replace(/\s|\n/g, "");
        const questions = section?.questions || {};
        
        return (
          <div>
            <p
                style={{
                  color: "white",
                  backgroundColor: "#29b6f6",
                  padding: "5px 10px",
                  borderRadius: "4px",
                  display: "inline-block",
                }}
              >
              {section?.title || sectionKey}
            </p>
          <Card className="shadow-sm mb-4" key={sectionKey} id={`section-${cleanKey}`}>
            {/* <Card.Header>
              <h6 className="fw-bold mb-0">{section?.title || sectionKey}</h6>              
            </Card.Header> */}
            <Card.Body className="d-flex flex-wrap gap-3">
              {Object.entries(questions).map(([qKey, questionData], idx) => (
                <div>
                <div
                  key={qKey}
                  className="d-flex flex-column"
                  style={{
                    width: `${boxWidth}px`,
                    border: "1px solid #dee2e6",
                    borderRadius: "4px",
                    backgroundColor: "#fff",
                  }}
                >
                  {/* Question Name */}
                  <div
                    className="text-center fw-semibold p-1"
                    style={{
                      backgroundColor: "#f0f0f0",
                      fontSize: "0.85rem",
                      borderBottom: "1px solid #dee2e6",
                    }}
                  >
                    {`${cleanKey} ${idx + 1}`}
                  </div>

                  <div
                    className="d-flex flex-column align-items-center"
                    style={{
                      flexGrow: 1,
                      padding: "8px 0",
                    }}
                  >
                    {/* Numbers or Beads Logic */}
                    {questionData?.question_data && questionData.question_data.length === 1 && Number(questionData.question_data[0]) > 0
                      ? // BEADS
                        <AbacusBeads value={questionData.question_data[0]} />
                      : // NUMBERS
                        questionData?.question_data?.map((num, i) => (
                          <div
                            key={i}
                            className="d-flex align-items-center justify-content-center"
                            style={{
                              height: "25px",
                              fontSize: "0.9rem",
                            }}
                          >
                            <span className="text-dark">{num}</span>
                          </div>
                        ))}
                  </div>

                  {/* Answer */}
                  {questionData?.status === "correct" ? (
                    <div
                      className="d-flex align-items-center justify-content-center border bg-success text-white fw-bold"
                      style={{
                        height: "35px",
                        minWidth: `${boxWidth}px`,
                        fontSize: "0.9rem",
                        marginTop: "-1px",
                      }}
                    >
                      {questionData.correct_answer}
                    </div>
                  ) : questionData?.status === "not_answered" ? (
                    <input
                      type="text"
                      defaultValue={questionData.user_answer || ""}
                      className="border text-center fw-bold"
                      style={{
                        height: "35px",
                        width: `${boxWidth}px`,
                        fontSize: "0.9rem",
                        marginTop: "-1px",
                        backgroundColor: "#fff",
                        color: "black",
                        borderColor: "#fff",
                        boxSizing: "border-box",
                        padding: 0,
                      }}
                      onChange={(e) => {
                        questionData.user_answer = e.target.value;
                      }}
                    />
                  ) : (
                    <input
                      type="text"
                      defaultValue={questionData.user_answer || ""}
                      className="border text-center fw-bold"
                      style={{
                        height: "35px",
                        width: `${boxWidth}px`,
                        fontSize: "0.9rem",
                        marginTop: "-1px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        borderColor: "#dc3545",
                        boxSizing: "border-box",
                        padding: 0,
                      }}
                      onChange={(e) => {
                        questionData.user_answer = e.target.value;
                      }}
                    />
                  )}
                </div>
                <div>
                  <div className="d-flex flex-column align-items-center">
                    <div
                      className={`d-flex align-items-center justify-content-center border p-2 fw-bold bg-light text-light`}
                          style={{
                            height: "35px",
                            minWidth: `${boxWidth}px`,
                            fontSize: "0.9rem",
                            borderColor: "#dee2e6",
                            marginTop: "-1px",
                          }}
                    >
                      <span className="text-dark">{questionData?.correct_answer}</span>
                    </div>
                  </div>
                </div>
                </div>
              ))}
            </Card.Body>
          </Card>
          </div>          
        );
      })}

      <GoToTopButton />
    </Container>
  );
};

export default BookView;
