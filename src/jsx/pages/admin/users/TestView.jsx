import React, { useEffect, useState, useMemo } from "react";
import { Container, Row, Col, Button, Card, Spinner } from "react-bootstrap";
import { FaRegUserCircle, FaPenSquare, FaCheckSquare, FaClock, FaCalendarAlt, FaDownload } from "react-icons/fa"; // Simplified imports
import { Link, useParams } from "react-router-dom";
import GoToTopButton from "../../../components/GoToTopButton";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import Profile from "../../../../assets/images/profile/user-profile.jpg";
import Logo from "../../../../assets/images/logo/logo.png";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const TestView = () => {
  // ... (Your existing state and hooks)
  const { ansId, userId } = useParams();
  const [editable, setEditable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [testData, setTestData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [adminCorrections, setAdminCorrections] = useState({});
  const [downloading, setDownloading] = useState(false);

  const token = useMemo(() => {
    const userDetails = localStorage.getItem("userDetails");
    if (!userDetails) return null;
    try {
      const parsed = JSON.parse(userDetails);
      return parsed.idToken || null;
    } catch {
      return null;
    }
  }, []);

  // --------------------------
  // Fetch Test Data (FIXED KEY INITIALIZATION)
  // --------------------------

  // NEW CODE: Memoized calculation to map section letters to their titles
  const sectionTitleMap = useMemo(() => {
    if (!testData?.test) return {};

    const map = {};
    const testDetails = testData.test;

    const expandRange = (rangeStr) => {
      if (!rangeStr || !rangeStr.includes("-")) return [];
      const [startChar, endChar] = rangeStr.split("-").map((c) => c.trim().toUpperCase());
      if (!startChar || !endChar) return [];

      const start = startChar.charCodeAt(0);
      const end = endChar.charCodeAt(0);
      const result = [];
      for (let i = start; i <= end; i++) {
        result.push(String.fromCharCode(i));
      }
      return result;
    };

    const processCategory = (categoryString, title) => {
      if (!categoryString || categoryString.trim().toUpperCase() === "N" || categoryString.trim() === "") {
        return;
      }
      const parts = categoryString.split(",").map((p) => p.trim());
      parts.forEach((part) => {
        if (part.includes("-")) {
          expandRange(part).forEach((letter) => {
            map[letter] = title;
          });
        } else if (part) {
          map[part.toUpperCase()] = title;
        }
      });
    };

    processCategory(testDetails.by_listening, "By Listening");
    processCategory(testDetails.by_seeing, "By Seeing");
    processCategory(testDetails.by_abacus, "By Abacus");

    return map;
  }, [testData]);
  const fetchTestData = async () => {
    if (!token) {
      console.error("Token not found!");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("user_id", userId);
      formData.append("ans_id", ansId);

      const response = await axios.post(API_URLS.TEST_RESULTS_VIEW_SHOW, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
          "Cache-Control": "no-cache",
        },
        params: { t: new Date().getTime() }, // prevent caching
      });

      if (response.data.status) {
        setTestData(response.data);
        setEditable(response.data.editable === true);
        document.title = response.data.test?.name ? `${response.data.test.name} | Prodigy Academy` : "Prodigy Academy";
        // Initialize answers state
        const initialAnswers = {};
        // 💡 FIX: Use secIndex and qIndex for consistent keys
        response.data.test.questions.forEach((section, secIndex) => {
          section.slice(1).forEach((qItem, qIndex) => {
            const key = `${secIndex}-${qIndex}`;
            initialAnswers[key] = qItem.user_answer ?? "";
          });
        });
        setAnswers(initialAnswers);
        const initialAdminCorrections = {};
        response.data.test.questions.forEach((section, secIndex) => {
          section.slice(1).forEach((qItem, qIndex) => {
            const key = `${secIndex}-${qIndex}`;
            initialAdminCorrections[key] = qItem.admin_answer ?? qItem.user_answer;
          });
        });
        setAdminCorrections(initialAdminCorrections);
      } else {
        console.error("Failed to fetch test data:", response.data.message);
      }
    } catch (err) {
      console.error("Error fetching test data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestData();
  }, [ansId, token]);

  const handleDownloadPDF = async () => {
    const element = document.getElementById("pdf-layout");
    if (!element) return;

    setDownloading(true); // show loader
    element.style.display = "block";

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= 297;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= 297;
      }

      pdf.save(`${testData?.user?.name || "Answer_Sheet"} - ${testData?.test?.type + "_" || ""}Answer_Sheet.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
    } finally {
      element.style.display = "none";
      setDownloading(false); // hide loader
    }
  };

  const handleAdminCorrectionChange = (key, value) => {
    setAdminCorrections((prev) => ({ ...prev, [key]: value }));
  };

  // --------------------------
  // Handle input change
  // --------------------------
  const handleAnswerChange = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  // --------------------------
  // Save answers and fetch fresh data (FIXED DUPLICATION)
  // --------------------------
  const updateAnswerAPI = async () => {
    try {
      if (!testData || !testData.user || !testData.test) return;

      const payload = {
        ans_id: ansId,
        user_id: testData.user.id,
        test_id: testData.test.id,
        answers: [],
        answers_history: [],
        admin: true,
      };

      testData.test.questions.forEach((section, secIndex) => {
        section.slice(1).forEach((qItem, qIndex) => {
          const key = `${secIndex}-${qIndex}`;
          const studentAnswer = qItem.user_answer ?? "";
          const adminAnswer = adminCorrections[key] ?? "";

          payload.answers.push(String(studentAnswer));
          payload.answers_history.push(String(adminAnswer));
        });
      });

      const response = await axios.post(API_URLS.UPDATE_ANSWER, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.data.status) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Answers updated successfully!",
          timer: 1300,
          showConfirmButton: false,
        });
        fetchTestData();
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to update answers",
          timer: 1300,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      console.error("Error updating answers:", err);
    }
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );

  if (!testData || !testData.test) return <p className="text-center mt-5">No test data found.</p>;

  const { test } = testData;

  // let totalQuestions = 0;
  // let answeredCount = 0;
  // let correctCount = 0;

  // test.questions.forEach((section) => {
  //   section.slice(1).forEach((qItem) => {
  //     totalQuestions++;
  //     if (qItem.admin_answer && qItem.admin_answer !== "") {
  //       answeredCount++;
  //       if (qItem.admin_status === "correct") correctCount++;
  //     } else if (qItem.user_answer && qItem.user_answer !== "") {
  //       answeredCount++;
  //       if (qItem.status === "correct") correctCount++;
  //     }
  //   });
  // });

  let totalQuestions = 0;
  let answeredCount = 0;
  let correctCount = 0;

  test.questions.forEach((section) => {
    section.slice(1).forEach((qItem) => {
      totalQuestions++;

      const userAnswered = qItem.user_answer && qItem.user_answer.trim() !== "";

      if (userAnswered) {
        answeredCount++;
        if (qItem.admin_status === "correct" || qItem.status === "correct") {
          correctCount++;
        }
      }
    });
  });

  return (
    <Container fluid className="p-4 bg-light">
      {/* Header Cards (Optional: Keep if useful for context) */}
      <Row className="g-3">
        <Col md={2}>
          <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-center">
            <div className="text-center">{testData.user.photo_url ? <img src={testData.user.photo_url} width={100} alt="User Profile" /> : <img src={Profile} width={100} alt="Default Profile" />}</div>
          </Card>
        </Col>
        <Col md={10}>
          <Row className="g-3">
            <Col md={4}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaRegUserCircle className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">{testData.user?.name || "Book Name"}</h5>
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
          <Row className="g-3">
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaCalendarAlt className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">{testData.answer_data?.test_end_date}</h5>
                  <small className="text-muted">Test Date</small>
                </div>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow-sm p-3 d-flex flex-row align-items-center justify-content-between">
                <FaClock className="text-secondary fs-1" />
                <div className="text-end">
                  <h5 className="mb-0">{testData.answer_data?.test_end_time}</h5>
                  <small className="text-muted">Test Time</small>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
      {/* Main Test Layout */}
      <Card className="shadow-sm">
        <Card.Header
          // 🚀 STICKY FIX: Add 'sticky-top' class and ensure background/z-index are set.
          className="d-flex justify-content-between align-items-start sticky-top bg-white border-bottom"
          style={{ zIndex: 1020 }} // Ensure it stays above other content
        >
          <div>
            <h5 className="mb-2">{test.name || ""}</h5>
            <div>
              {testData.ques_indexes.map((letter) => (
                <Button
                  key={letter}
                  variant="primary"
                  size="sm"
                  className="me-1 mb-1"
                  style={{
                    minWidth: "30px",
                    height: "30px",
                    fontSize: "0.8rem",
                    backgroundColor: "#007bff",
                    borderColor: "#007bff",
                    marginRight: "8px",
                    marginBottom: "8px",
                  }}
                  onClick={() => {
                    const element = document.getElementById(`section-${letter}`);
                    if (element) {
                      const headerOffset = 150; // Adjust as needed
                      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
                      const offsetPosition = elementPosition - headerOffset;
                      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
                    }
                  }}
                >
                  {letter}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <Button variant="success" size="sm" className="me-2 text-white" onClick={handleDownloadPDF} disabled={downloading}>
              {downloading ? (
                <>
                  <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                  Generating...
                </>
              ) : (
                <>
                  <FaDownload /> Download PDF
                </>
              )}
            </Button>
            {editable && (
              <Button variant="info" size="sm" className="me-2 text-white" onClick={updateAnswerAPI}>
                <FaDownload /> Save Answers
              </Button>
            )}
          </div>
        </Card.Header>

        <Card.Body>
          {/* ... (Rest of your rendering logic remains the same) */}
          {test.questions.map((section, secIndex) => {
            const header = section[0][0];
            const questionList = section.slice(1);
            // NEW CODE: Get the section title from the map
            const sectionTitle = sectionTitleMap[header];

            return (
              <div key={secIndex} id={`section-${header}`} className="mb-5">
                {/* NEW CODE: Display the section title */}
                {/* {sectionTitle && <h4 className="bg-primary text-white px-3 py-2 rounded d-inline-block mb-4">{sectionTitle}</h4>} */}
                {sectionTitle && 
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
                    {sectionTitle}
                  </p>
                }

                <div className="d-flex flex-wrap justify-content-start" style={{ overflowX: "auto" }}>
                  {questionList.map((item, qIndex) => {
                    const colKey = `${header}-${qIndex + 1}`;

                    return (
                      <div key={qIndex} className="d-flex flex-column mb-3" style={{ marginRight: "15px" }}>
                        <div
                          className="d-flex align-items-center justify-content-center text-dark fw-bold border"
                          style={{
                            minWidth: "100px",
                            height: "35px",
                            backgroundColor: "#f0f0f0",
                          }}
                        >
                          {colKey}
                        </div>

                        {item.question_data.slice(0, -1).map((num, nIdx) => {
                          const isCorrect = num > 0;
                          const isWrong = num < 0;
                          // Note: The key used here for display is irrelevant to the answer input logic
                          const key = `${secIndex}-${qIndex}-${nIdx}`;

                          return (
                            <div
                              key={nIdx}
                              className="d-flex align-items-center justify-content-center border p-2"
                              style={{
                                height: "35px",
                                minWidth: "100px",
                                fontSize: "0.9rem",
                                borderColor: "#dee2e6",
                                marginTop: "-1px",
                                backgroundColor: "transparent",
                              }}
                            >
                              <span className={"fw-bold"}>{num}</span>
                            </div>
                          );
                        })}
                        <div
                          className={`d-flex align-items-center justify-content-center border p-2 fw-bold ${item.status === "correct" ? "bg-success text-white" : item.status === "not_answered" ? "bg-white text-dark" : "bg-danger text-white"}`}
                          style={{
                            height: "35px",
                            minWidth: "100px",
                            fontSize: "0.9rem",
                            borderColor: "#dee2e6",
                            marginTop: "-1px",
                          }}
                        >
                          {item.status === "correct" ? (
                            item.correct_answer
                          ) : item.status === "not_answered" ? (
                            <input
                              type="text"
                              value={answers[`${secIndex}-${qIndex}`] ?? item.user_answer ?? ""}
                              onChange={(e) => {
                                if (editable) handleAnswerChange(`${secIndex}-${qIndex}`, e.target.value);
                              }}
                              readOnly={true}
                              style={{
                                width: "100px",
                                height: "35px",
                                border: "none",
                                outline: "none",
                                background: "transparent",
                                color: "#000",
                                textAlign: "center",
                                fontWeight: "bold",
                                boxSizing: "border-box",
                              }}
                            />
                          ) : (
                            <input
                              type="text"
                              value={answers[`${secIndex}-${qIndex}`] ?? item.user_answer ?? ""}
                              onChange={(e) => handleAnswerChange(`${secIndex}-${qIndex}`, e.target.value)}
                              readOnly={true}
                              style={{
                                width: "100px",
                                height: "35px",
                                border: "none",
                                outline: "none",
                                background: "transparent",
                                color: "#fff",
                                textAlign: "center",
                                fontWeight: "bold",
                                boxSizing: "border-box",
                              }}
                            />
                          )}
                        </div>
                        <div
                          className={`d-flex align-items-center justify-content-center border p-2 fw-bold bg-light text-light`}
                          style={{
                            height: "35px",
                            minWidth: "100px",
                            fontSize: "0.9rem",
                            borderColor: "#dee2e6",
                            marginTop: "-1px",
                          }}
                        >
                          <input
                            type="text"
                            value={item.correct_answer ?? ""}
                            onChange={(e) => {
                              if (editable) handleAnswerChange(`${secIndex}-${qIndex}`, e.target.value);
                            }}
                            readOnly={true}
                            style={{
                              width: "100px",
                              height: "35px",
                              border: "none",
                              outline: "none",
                              background: "transparent",
                              color: "#000",
                              textAlign: "center",
                              fontWeight: "bold",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>
                        {editable &&
                          (() => {
                            const adminStatus = item.admin_answer === null || item.admin_answer === undefined ? item.status : item.admin_status;
                            return (
                              <div
                                className={`d-flex align-items-center justify-content-center border p-2 fw-bold ${adminStatus == "correct" ? "bg-success text-white" : adminStatus == "not_answered" ? "bg-white text-dark" : "bg-danger text-white"}`}
                                style={{
                                  height: "35px",
                                  minWidth: "100px",
                                  fontSize: "0.9rem",
                                  borderColor: "#dee2e6",
                                  marginTop: "-1px",
                                }}
                              >
                                {adminStatus === "correct" ? (
                                  item.correct_answer
                                ) : adminStatus === "not_answered" ? (
                                  <input
                                    type="text"
                                    value={adminCorrections[`${secIndex}-${qIndex}`] ?? item.admin_answer ?? ""}
                                    onChange={(e) => handleAdminCorrectionChange(`${secIndex}-${qIndex}`, e.target.value)}
                                    readOnly={!editable}
                                    style={{
                                      width: "100px",
                                      height: "35px",
                                      border: "none",
                                      outline: "none",
                                      background: "transparent",
                                      color: "#000",
                                      textAlign: "center",
                                      fontWeight: "bold",
                                      boxSizing: "border-box",
                                    }}
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    value={adminCorrections[`${secIndex}-${qIndex}`] ?? item.admin_answer ?? ""}
                                    onChange={(e) => handleAdminCorrectionChange(`${secIndex}-${qIndex}`, e.target.value)}
                                    readOnly={!editable}
                                    style={{
                                      width: "100px",
                                      height: "35px",
                                      border: "none",
                                      outline: "none",
                                      background: "transparent",
                                      color: "#fff",
                                      textAlign: "center",
                                      fontWeight: "bold",
                                      boxSizing: "border-box",
                                    }}
                                  />
                                )}
                              </div>
                            );
                          })()}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Card.Body>
      </Card>
      <GoToTopButton />
      <div
        id="pdf-layout"
        style={{
          width: "210mm",
          minHeight: "297mm",
          backgroundColor: "#fff",
          padding: "15mm",
          display: "none",
          fontFamily: "monospace",
          color: "#000000",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <img
            src={Logo}
            alt="PRODIGY ACADEMY"
            width={150}
            style={{
              display: "block",
              margin: "0 auto",
              maxWidth: "150px",
            }}
          />
        </div>
        <div style={{ fontWeight: "bold", fontSize: "18px", marginBottom: "5px", color: "#000000" }}>Student Details</div>

        <div style={{ fontSize: "11px", lineHeight: "1.6", color: "#000000" }}>
          <div>Name - {testData?.user?.name || "-"}</div>
          <div>Roll Number - {testData?.user?.roll_no || "-"}</div>
          <div>Calibre - {testData?.user?.level || "-"}</div>
          <div>Test Name - {testData?.test?.name || "-"}</div>
          <div>
            Test Date & Time- {testData?.answer_data?.test_end_date || "-"} : {testData?.answer_data?.test_end_time || "-"}
          </div>
          <br />
          <div style={{ fontSize: "14px", fontWeight: "bold", textAlign: "right" }}>
            Score: {testData?.answer_data?.score || 0}/{testData?.answer_data?.total_questions || 0}
          </div>
          <div style={{ fontSize: "14px", fontWeight: "bold", textAlign: "right" }}>Time Taken: {testData?.answer_data?.time_taken || "-"}</div>
        </div>
        <hr style={{ height: "0", borderTop: "2px dashed #000000", background: "none" }} />
        <div style={{ marginTop: "10px", fontWeight: "bold", fontSize: "18px", color: "#000000" }}>Answer Sheet</div>
        {/* Sectioned layout */}
        <div style={{ marginTop: "10px", fontSize: "11px", color: "#000000" }}>
          {test.questions.map((section, secIndex) => {
            const header = section[0][0]; // same as your main table header
            const questionList = section.slice(1); // skip first row (header)

            return (
              <div key={secIndex} style={{ marginBottom: "30px", color: "#000000" }}>
                {/* Section Label */}
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "12px",
                    borderBottom: "1px solid #000000",
                    marginBottom: "4px",
                    color: "#000000",
                    display: "inline-block",
                  }}
                >
                  Series: {header}
                </div>

                {/* Grid Layout */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(10, 1fr)",
                    gap: "2mm",
                    color: "#000000",
                  }}
                >
                  {questionList.map((qItem, qIdx) => (
                    <div
                      key={qIdx}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                      }}
                    >
                      {/* Question Number */}
                      <div
                        style={{
                          fontWeight: "bold",
                          color: "#000000",
                          marginBottom: "1px",
                        }}
                      >
                        {header} - {qIdx + 1}
                      </div>

                      {/* Question Data Cells */}
                      <div style={{ width: "100%" }}>
                        {(qItem.question_data || [])
                          .slice(0, -1) // match main layout logic
                          .map((val, vIdx) => (
                            <div
                              key={vIdx}
                              style={{
                                border: "0.2px solid #000",
                                textAlign: "center",
                                padding: "2px 0",
                                color: "#000000",
                              }}
                            >
                              {val}
                            </div>
                          ))}

                        {/* Final Answer Cell */}
                        <div
                          style={{
                            border: "0.2px solid #000",
                            textAlign: "center",
                            padding: "2px 0",
                            height: "23px",
                            color: qItem.status === "not_answered" ? "#000000" : "#ffffff",
                            fontWeight: "bold",
                            backgroundColor: qItem.status === "correct" ? "#198754" : qItem.status === "not_answered" ? "#ffffff" : "#dc3545",
                          }}
                        >
                          {qItem.status === "correct" ? qItem.correct_answer : qItem.user_answer || ""}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Container>
  );
};

export default TestView;
