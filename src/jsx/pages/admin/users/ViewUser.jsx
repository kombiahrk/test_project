import React, { useEffect, useState } from "react";
import { Row, Col, Card, Button, Badge, Spinner, Tab, Tabs, Table, Form, Pagination } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import GoToTopButton from "../../../components/GoToTopButton";
import moment from "moment";

const ViewUser = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [performance, setPerformance] = useState(null);
  const [perfLoading, setPerfLoading] = useState(true);
  const [error, setError] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [asTestResults, setAsTestResults] = useState([]);
  const [testLoading, setTestLoading] = useState(true);
  const [bookResults, setBookResults] = useState([]);
  const [bookLoading, setBookLoading] = useState(true);
  const [rapidTests, setRapidTests] = useState([]);
  const [userdata, setUserdata] = useState(null);
  const [rapidLoading, setRapidLoading] = useState(true);
  const [attendances, setAttendances] = useState([]);
  const [attLoading, setAttLoading] = useState(true);
  const [fees, setFees] = useState([]);
  const [feesLoading, setFeesLoading] = useState(true);
  const [bookIssues, setBookIssues] = useState([]);
  const navigate = useNavigate();
  const [newCalibreId, setNewCalibreId] = useState("");
  const [calibres, setCalibres] = useState([]);
  const [calibreLoading, setCalibreLoading] = useState(true);

  const [levelBookIssues, setLevelBookIssues] = useState([]);
  const [levelBookLoading, setLevelBookLoading] = useState(true);
  const [lastLevelBookDiff, setLastLevelBookDiff] = useState(null);
  const [userSelectedSlot, setUserSelectedSlot] = useState(null);

  const [modifiedBookIds, setModifiedBookIds] = useState(new Set());
  const [submittingBooks, setSubmittingBooks] = useState(false);

  const [selectedConcept, setSelectedConcept] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  // Calculate total pages
  const totalPages = Math.ceil(rapidTests.length / itemsPerPage);

  // Slice data for current page
  const currentItems = rapidTests.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

  // Total pages
  const totalresultsPages = Math.ceil(testResults.length / itemsPerPage);
  const totalasresultsPages = Math.ceil(asTestResults.length / itemsPerPage);
  const totalattendancePages = Math.ceil(attendances.length / itemsPerPage);
  // console.log("totalresultsPages:", totalresultsPages);
  // console.log("totalattendancePages:", totalattendancePages);

  const parseDate = (dateString) => {
    if (!dateString) return new Date(0); 

    if (dateString.includes('/')) {
        const [day, month, year] = dateString.split("/");
        return new Date(`${year}-${month}-${day}`);
    }

    if (dateString.includes('-')) {
        const date = moment(dateString, "DD-MMM-YYYY");
        
        if (date.isValid()) {
            return date.toDate();
        }
    }
    
    return new Date(dateString); 
  };

  useEffect(() => {
    const fetchCalibres = async () => {
      try {
        const res = await axios.get(API_URLS.GET_CALIBRE);
        if (res.data?.status && Array.isArray(res.data.data)) {
          setCalibres(res.data.data);
        } else {
          console.error("Unexpected calibre response:", res.data);
        }
      } catch (err) {
        console.error("Error fetching calibre data:", err);
      } finally {
        setCalibreLoading(false);
      }
    };

    fetchCalibres();
  }, []);

  useEffect(() => {
    const fetchBookIssues = async () => {
      try {
        const res = await axios.post(API_URLS.SHOW_BOOK_ISSUE, { user_id: id }, { headers: { Authorization: `Bearer ${TOKEN}` } });

        if (res.data.status) {
          const userLevelId = res.data.user?.level_id || 0;
          const answers = (res.data.answers || []).map((a) => ({
            ...a,
            status: a.payment?.status ? a.payment.status.toLowerCase() : "unpaid",
            amount: a.payment?.amount || "",
            receipt_date: a.payment?.receipt_date || null,
            book_issue_date: a.book_issue_date || null,
            new_level_id: a.new_level_id || userLevelId,
          }));
          setBookIssues(answers);
          setModifiedBookIds(new Set());
        } else {
          console.error(res.data.message || "Failed to fetch book issues");
        }
      } catch (err) {
        console.error("Error fetching book issues:", err);
      }
    };

    if (id) fetchBookIssues();
  }, [id]);

  useEffect(() => {
    const fetchLevelBookIssues = async () => {
      try {
        const res = await axios.get(`${API_URLS.LEVEL_BOOK_RESULTS}?user_id=${id}`);

        if (res.data?.status) {
          setLevelBookIssues(res.data.level_book_issue || []);
          setLastLevelBookDiff(res.data.level_bi_last_date || null);
          if (res.data.slot_data && Array.isArray(res.data.slot_data)) {
            const formattedSlots = res.data.slot_data.filter(Boolean).slice(0, 2).join(", ");

            setUserSelectedSlot(formattedSlots || null);
          } else {
            setUserSelectedSlot(null);
          }
        } else {
          console.error("Failed to fetch level book issues");
        }
      } catch (err) {
        console.error("Error fetching level book issue data:", err);
      } finally {
        setLevelBookLoading(false);
      }
    };

    if (id) fetchLevelBookIssues();
  }, [id]);

  const updateBookIssueField = (index, field, value) => {
    const updated = [...bookIssues];
    const rowId = updated[index].id;
    updated[index][field] = value;
    setBookIssues(updated);
    setModifiedBookIds((prev) => new Set(prev).add(rowId));
  };

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const res = await axios.get(API_URLS.GET_FEES_STATUS, {
          params: { user_id: id },
        });

        if (res.data?.status) {
          setFees(res.data.data || []);
        } else {
          console.error("Failed to fetch fees");
        }
      } catch (err) {
        console.error("Error fetching fees:", err);
      } finally {
        setFeesLoading(false);
      }
    };

    if (id) fetchFees();
  }, [id]);

  useEffect(() => {
    const fetchRapidTests = async () => {
      try {
        const res = await axios.get(API_URLS.RAPID_TEST_RESULTS, {
          params: { user_id: id },
          headers: { Authorization: `Bearer ${TOKEN}` },
        });

        if (res.data?.status) {
          const rpResults = res.data.data.results || [];

          const sortedRpResults = [...rpResults].sort((a, b) => {
            const dateA = parseDate(a.rapid_test_date);
            const dateB = parseDate(b.rapid_test_date);
              return dateB - dateA;
          });
          setRapidTests(sortedRpResults || []);
          setUserdata(res.data.data.user || null);
        } else {
          console.error("Failed to fetch rapid test results");
        }
      } catch (err) {
        console.error("Error fetching rapid test results:", err);
      } finally {
        setRapidLoading(false);
      }
    };

    if (id) fetchRapidTests();
  }, [id]);

  useEffect(() => {
    const fetchAttendances = async () => {
      try {
        const res = await axios.post(
          API_URLS.GET_LAST_ATTENDANCES,
          {
            user_id: id,
            ...(selectedConcept && { concept_id: selectedConcept }), // 👈 include only if selected
          },
          {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }
        );

        if (res.data?.status) {
          setAttendances(res.data.data || []);
        } else {
          console.error("Failed to fetch attendance records");
          setAttendances([]);
        }
      } catch (err) {
        console.error("Error fetching attendance records:", err);
      } finally {
        setAttLoading(false);
      }
    };

    if (id) fetchAttendances();
  }, [id, selectedConcept]);

  // --- Fetch performance results ---

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const res = await axios.get(API_URLS.PERFORMANCE_DATA, {
          params: { user_id: id },
        });

        if (res.data?.status) {
          const data = res.data.data;
          const fivePP = data.five_pp_score || [];

          if (fivePP.length > 0) {
            const sorted = [...fivePP].sort((a, b) => moment(a.month_year, "MMMM-YYYY").diff(moment(b.month_year, "MMMM-YYYY")));

            const startMonth = moment(sorted[0].month_year, "MMMM-YYYY");
            const endMonth = moment(sorted[sorted.length - 1].month_year, "MMMM-YYYY");

            const allMonths = [];
            const temp = startMonth.clone();

            while (temp.isSameOrBefore(endMonth)) {
              allMonths.push(temp.format("MMMM-YYYY"));
              temp.add(1, "month");
            }

            const merged = allMonths.map((month) => {
              const existing = fivePP.find((f) => f.month_year === month);
              return (
                existing || {
                  month_year: month,
                  score: 0,
                  total_days: 0,
                }
              );
            });

            setPerformance({
              ...data,
              five_pp_score: merged.reverse(),
            });
          } else {
            setPerformance(data);
          }
        } else {
          setError("Failed to fetch performance results");
        }
      } catch (err) {
        console.error("Error fetching performance data:", err);
        setError("Failed to load performance results");
      } finally {
        setPerfLoading(false);
      }
    };

    if (id) fetchPerformance();
  }, [id]);

  useEffect(() => {
    const fetchTestResults = async () => {
      try {
        const res = await axios.post(
          API_URLS.TEST_RESULTS,
          { user_id: id, admin: true },
          {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          }
        );

        if (res.data?.status) {
          const spAnswers = res.data.sp_answers || [];
          const asAnswers = res.data.as_answers || [];

          const sortedSpResults = [...spAnswers].sort((a, b) => {
            const dateA = parseDate(a.test_start_date);
            const dateB = parseDate(b.test_start_date);
              return dateB - dateA;
          });

          const sortedAsResults = [...asAnswers].sort((a, b) => {
            const dateA = parseDate(a.test_start_date);
            const dateB = parseDate(b.test_start_date);
              return dateB - dateA;
          });

          setTestResults(sortedSpResults);
          setAsTestResults(sortedAsResults);
        } else {
          console.error("Failed to fetch test results");
        }
      } catch (err) {
        console.error("Error fetching test results:", err);
      } finally {
        setTestLoading(false);
      }
    };

    if (id) fetchTestResults();
  }, [id]);

  useEffect(() => {
    const fetchBookResults = async () => {
      try {
        const res = await axios.post(API_URLS.GET_BOOK_RESULTS, { user_id: id }, { headers: { Authorization: `Bearer ${TOKEN}` } });

        if (res.data?.status) {
          setBookResults(res.data.book_answers || []);
        } else {
          setError("Failed to fetch book results");
        }
      } catch (err) {
        console.error("Error fetching book results:", err);
        setError("Failed to load book results");
      } finally {
        setBookLoading(false);
      }
    };

    if (id) fetchBookResults();
  }, [id]);

  // --- Fetch user details ---
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.post(
          API_URLS.VIEW_USER,
          { id },
          {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          }
        );

        if (res.data?.status_code === 200) {
          const u = res.data.data.user;
          document.title = `${u.name} - View User`;

          setUser({
            image: u.photo_name ? `${u.photo_name}` : "https://via.placeholder.com/300x200.png?text=Student+Image",
            fullName: u.name,
            userId: u.user_id,
            rollNumber: u.roll_no,
            dateOfJoining: u.doj,
            location: u.location,
            calibre: u.level,
            parentName: u.parent,
            email: u.email,
            dob: u.dob,
            sex: u.sex,
            contact: u.contact_1,
            whatsapp: u.contact_2,
            slot1: u.slot_1_day ? `${u.slot_1_day} (${u.slot_1_from} - ${u.slot_1_to})` : "-",
            slot2: u.slot_2_day ? `${u.slot_2_day} (${u.slot_2_from} - ${u.slot_2_to})` : "-",
            address: u.address,
            concept_slots: u.concept_slots || [],
            premium_user: u.premium_user || [],
            next_fees_date: u.next_fees_date || [],
            home_works: u.home_works || [],
          });
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  const submitBookIssues = async () => {
    if (modifiedBookIds.size === 0) {
      alert("No changes to submit!");
      return;
    }

    setSubmittingBooks(true);

    try {
      const promises = bookIssues
        .filter((a) => modifiedBookIds.has(a.id))
        .map((a) => {
          const payload = {
            user_id: Number(id),
            answer_id: Number(a.id),
            result: String(a.result),
            toper_rank: a.toper_rank || null,
            book_issue_date: a.book_issue_date,
            new_level_id: Number(newCalibreId) ? Number(newCalibreId) : a.new_level_id,

            payment: {
              receipt_date: a.receipt_date || null,
              amount: Number(a.amount || 0),
              status: a.status?.toLowerCase() === "paid" ? "paid" : "unpaid",
            },
          };
          return axios.post(API_URLS.UPDATE_BOOK_ISSUE, payload, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          });
        });

      await Promise.all(promises);
      alert("Book issues updated successfully!");

      setModifiedBookIds(new Set());
    } catch (err) {
      console.error(err);
      alert("Error submitting book issues");
    } finally {
      setSubmittingBooks(false);
    }
  };

  const ActionButtons = () => (
    <div className="d-flex justify-content-end align-items-end flex-column">
      {user.next_fees_date && (
        <h5 id="next-fees" style={{ fontSize: "18px" }}>
          <Badge bg={badgeColor}>Next Fees Date: {user?.next_fees_date && !Array.isArray(user.next_fees_date) && user.next_fees_date.length > 0 ? new Date(user.next_fees_date).toLocaleDateString() : "No Payment Yet"}</Badge>
        </h5>
      )}
      <div className="d-flex justify-content-end" style={{ gap: "10px" }}>
        <Link to="/all-user" className="btn btn-primary">
          Users
        </Link>
        <Link
          to={`/edit-user/${Number(id)}`}
          className="btn btn-primary"
          style={{
            backgroundColor: "#7E4BF4",
            borderColor: "#7E4BF4",
          }}
        >
          Edit
        </Link>
        <Link
          to={`/show-homework/${Number(id)}`}
          className="btn btn-primary"
          style={{
            backgroundColor: "#28A745",
            borderColor: "#28A745",
          }}
          target="_blank"
          rel="noopener noreferrer"
        >
          Homeworks
        </Link>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        <Spinner animation="border" />
      </div>
    );
  }

  if (!user) {
    return <div className="alert alert-danger">User not found!</div>;
  }

  const currentDate = new Date();
  const nextFeesDate = new Date(user.next_fees_date);
  const diffTime = nextFeesDate - currentDate;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  let badgeColor = "success";
  if (user?.next_fees_date && user.next_fees_date.length == 0) {
    badgeColor = "secondary";
  }

  if (diffDays <= 3 && diffDays >= 0) {
    console.log(diffDays);
    badgeColor = "warning";
  } else if (diffDays < 0) {
    badgeColor = "danger";
  }

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">
            <Link to="/all-user">Users</Link>
          </li>
        </ol>
      </div>

      <Card
        className="p-3 shadow-sm border-0"
        style={{
          maxHeight: "80vh",
          overflowY: "auto",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {/* Header */}
        <>
          <style>
            {`
            #next-fees{
              display: none;
            }
            #top-head #next-fees{
              display: block;
            }
            `}
          </style>
        </>
        <div
          className="d-flex justify-content-between align-items-center mb-3"
          id="top-head"
          style={{
            position: "sticky",
            top: -14,
            background: "#fff",
            zIndex: 100,
            padding: "10px 0",
            borderBottom: "1px solid #dee2e6",
          }}
        >
          <h5 className="mb-0" style={{ fontSize: "20px" }}>
            {user.fullName} <Badge bg="info">{user.calibre}</Badge> {user?.premium_user === true && <Badge bg="warning">Premium student</Badge>}
            <p style={{ marginTop: "10px", color: "rgb(68 68 68 / 75%)" }}>
              {userSelectedSlot !== null && <span style={{ color: "green" }}>({userSelectedSlot}), </span>}
              {lastLevelBookDiff !== null && <span style={{ color: "green" }}>({lastLevelBookDiff})</span>}
            </p>
          </h5>

          <ActionButtons />
        </div>

        <Row>
          <Col md={12}>
            <Row>
              <Col md={3}>
                <h4>User ID</h4>
                <div className="text-muted">{user.userId}</div>
              </Col>

              <Col md={3}>
                <h4>Date of Joining</h4>
                <div className="text-muted">{user.dateOfJoining}</div>
              </Col>
              <Col md={3}>
                <h4>Location</h4>
                <div className="text-muted">{user.location}</div>
              </Col>

              <Col md={3}>
                <h4>Parent's Name</h4>
                <div className="text-muted">{user.parentName}</div>
              </Col>
              <Col md={3}>
                <h4>Email</h4>
                <div className="text-muted">{user.email}</div>
              </Col>
              <Col md={3}>
                <h4>Date of Birth</h4>
                <div className="text-muted">{user.dob}</div>
              </Col>
              <Col md={3}>
                <h4>Contact</h4>
                <div className="text-muted">{user.contact}</div>
              </Col>
              <Col md={3}>
                <h4>Whatsapp</h4>
                <div className="text-muted">{user.whatsapp}</div>
              </Col>
              <Col md={3}>
                <h4>Homeworks</h4>
                <div className="text-muted">
                  {user.home_works.map((h, i) => (
                    h.home_work && (
                      <div key={i}>
                        <b>{h.date}</b>: {h.home_work}
                      </div>
                    )
                  ))}
                </div>
              </Col>
              {/* <Col md={12}>
                <h4>Address</h4>
                <div className="text-muted">{user.address}</div>
              </Col> */}
            </Row>
          </Col>
        </Row>

        {/* --- RESULTS SECTION --- */}
        <div className="mt-5">
          {perfLoading ? (
            <div className="d-flex justify-content-center align-items-center">
              <Spinner animation="border" />
            </div>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : (
            <Tabs defaultActiveKey="books" className="mb-3">
              {/* TAB 6: Book Results */}
              <Tab eventKey="books" title="Book Results">
                {bookLoading ? (
                  <div className="d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                  </div>
                ) : bookResults.length === 0 ? (
                  <div className="alert alert-info text-center">No data found!</div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Book Name</th>
                        <th>Created At</th>
                        <th>Total Question</th>
                        <th>Score</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookResults.map((item, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td>{item.book_name}</td>
                          <td>{item.created_at}</td>
                          <td>
                            {(() => {
                              let totalQuestions = 0;
                              if (item.answers) {
                                Object.values(item.answers).forEach((section) => {
                                  totalQuestions += Object.keys(section).length;
                                });
                              }
                              return totalQuestions;
                            })()}
                          </td>
                          <td>
                            {(() => {
                              const correct = item.score ? parseInt(item.score.split("/")[0]) : 0;

                              let answered = 0;
                              if (item.answers) {
                                Object.values(item.answers).forEach((section) => {
                                  Object.values(section).forEach((ans) => {
                                    if (ans !== null && ans !== "") answered++;
                                  });
                                });
                              }

                              return `${correct} / ${answered}`;
                            })()}
                          </td>
                          <td>{item.status_label}</td>
                          <td className="text-center">
                            <Button variant="primary" size="sm" className="me-1" title="View" onClick={() => window.open(`/panel/book-view/${item.id}`, "_blank")}>
                              <i className="bi bi-eye-fill"></i>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Tab>

              <Tab eventKey="testResults" title="Speed Results">
                {testLoading ? (
                  <div className="d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                  </div>
                ) : testResults.length === 0 ? (
                  <div className="alert alert-info text-center">No data found!</div>
                ) : (
                  <>
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Test Name</th>
                          <th>Start Date</th>
                          <th>Start Time</th>
                          <th>Total Questions</th>
                          <th>Score</th>
                          <th>History</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {testResults.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item, idx) => {
                          const answeredCount = Array.isArray(item.answers) ? item.answers.filter((ans) => ans !== null && ans !== "").length : 0;
                          const correctCount = item.score || 0;
                          const displayScore = answeredCount > 0 ? `${correctCount} / ${answeredCount}` : "0 / 0";

                          return (
                            <tr key={item.id || idx}>
                              <td>{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                              <td>{item.test_name}</td>
                              <td>{item.test_start_date}</td>
                              <td>{item.test_start_time}</td>
                              <td>{item.total_score}</td>
                              <td>{displayScore}</td>
                              <td>{item.history}</td>
                              <td className="text-center">
                                <Button variant="primary" size="sm" className="me-1" title="View" onClick={() => window.open(`/panel/test-view/${item.id}/${Number(id)}`, "_blank")}>
                                  <i className="bi bi-eye-fill"></i>
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>

                    {/* Pagination */}
                    <div className="d-flex justify-content-center">
                      <Pagination>
                        {Array.from({ length: totalresultsPages }, (_, i) => (
                          <Pagination.Item key={i + 1} active={i + 1 === currentPage} onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                          </Pagination.Item>
                        ))}
                      </Pagination>
                    </div>
                  </>
                )}
              </Tab>

              <Tab eventKey="asTestResults" title="Assessment Results">
                {testLoading ? (
                  <div className="d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                  </div>
                ) : asTestResults.length === 0 ? (
                  <div className="alert alert-info text-center">No data found!</div>
                ) : (
                  <>
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Test Name</th>
                          <th>Start Date</th>
                          <th>Start Time</th>
                          <th>Total Questions</th>
                          <th>Score</th>
                          <th>History</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {asTestResults.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item, idx) => {
                          const totalQuestions = Array.isArray(item.answers) ? item.answers.length : item.total_questions || 0;

                          const answeredCount = Array.isArray(item.answers) ? item.answers.filter((ans) => ans !== null && ans !== "").length : 0;

                          const correctCount = item.score || 0;
                          const displayScore = answeredCount > 0 ? `${correctCount} / ${answeredCount}` : "0 / 0";

                          return (
                            <tr key={item.id || idx}>
                              <td>{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                              <td>{item.test_name}</td>
                              <td>{item.test_start_date}</td>
                              <td>{item.test_start_time}</td>
                              <td>{totalQuestions}</td>
                              <td>{displayScore}</td>
                              <td>{item.history}</td>
                              <td className="text-center">
                                <Button variant="primary" size="sm" className="me-1" title="View" onClick={() => window.open(`/panel/test-view/${item.id}/${Number(id)}`, "_blank")}>
                                  <i className="bi bi-eye-fill"></i>
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>

                    <div className="d-flex justify-content-center">
                      <Pagination>
                        {Array.from({ length: totalasresultsPages }, (_, i) => (
                          <Pagination.Item key={i + 1} active={i + 1 === currentPage} onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                          </Pagination.Item>
                        ))}
                      </Pagination>
                    </div>
                  </>
                )}
              </Tab>

              <Tab eventKey="attendance" title="Attendance Records">
                <div className="mb-3 d-flex align-items-center justify-content-end">
                  <Form.Label className="me-2 mb-0">
                    <b>Filter by Concept:</b>
                  </Form.Label>
                  <Form.Select value={selectedConcept} onChange={(e) => setSelectedConcept(e.target.value)} style={{ width: "250px" }}>
                    <option value="">All Concepts</option>
                    {user?.concept_slots?.map((concept, index) => (
                      <option key={index} value={concept.concept_id}>
                        {concept.concept_name}
                      </option>
                    ))}
                  </Form.Select>
                </div>
                {attLoading ? (
                  <div className="d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                  </div>
                ) : attendances.length === 0 ? (
                  <div className="alert alert-info text-center">No attendance records found!</div>
                ) : (
                  <>
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Branch</th>
                          <th>Date</th>
                          <th>Calibre</th>
                          <th>Present</th>
                          <th>Time</th>
                          <th>Hours</th>
                          <th>HW</th>
                          <th>Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendances.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item, idx) => (
                          // {attendances.map((item, idx) => (
                          <tr key={item.id}>
                            <td>{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                            <td>{item.location}</td>
                            <td>{new Date(item.date).toLocaleDateString()}</td>
                            <td>{item.level}</td>

                            <td>{item.present}</td>
                            <td>{item.time}</td>
                            <td>{item.hours}</td>
                            <td>{item.hw}</td>
                            <td>{item.score}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                    {/* Pagination */}
                    <div className="d-flex justify-content-center">
                      <Pagination>
                        {Array.from({ length: totalattendancePages }, (_, i) => (
                          <Pagination.Item key={i + 1} active={i + 1 === currentPage} onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                          </Pagination.Item>
                        ))}
                      </Pagination>
                    </div>
                  </>
                )}
              </Tab>

              <Tab eventKey="bookIssues" title="Book Issue Records">
                {bookIssues.length === 0 ? (
                  <div className="alert alert-info text-center">No book issues found!</div>
                ) : (
                  <>
                    <Table bordered hover responsive>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Test Name / Book</th>
                          <th>Score</th>
                          <th>Total Questions</th>
                          <th>Start Date</th>
                          <th>Receipt Date</th>
                          <th>Status</th>
                          <th>Amount</th>
                          <th>Book Issue Date</th>
                          {/* Added Result Column */}
                          <th>Result</th>
                          {/* 🚀 NEW COLUMN FOR TOPER */}
                          <th>Toper</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookIssues.map((a, index) => (
                          <tr key={a.id} style={modifiedBookIds.has(a.id) ? { backgroundColor: "#e8f5e9" } : {}}>
                            <td>{index + 1}</td>
                            <td>{a.test_name}</td>
                            <td>{a.score}</td>
                            <td>{a.total_questions}</td>
                            <td>
                              {a.test_start_date} {a.test_start_time}
                            </td>
                            <td>
                              <DatePicker selected={a.receipt_date ? new Date(a.receipt_date) : null} onChange={(date) => updateBookIssueField(index, "receipt_date", date?.toLocaleDateString("en-CA"))} dateFormat="yyyy-MM-dd" className="form-control" placeholderText="Select date" />
                            </td>
                            <td style={{ minWidth: "100px" }}>
                              <Form.Select value={a.status || "unpaid"} onChange={(e) => updateBookIssueField(index, "status", e.target.value)}>
                                <option value="paid">Paid</option>
                                <option value="unpaid">Unpaid</option>
                              </Form.Select>
                            </td>
                            <td style={{ minWidth: "100px" }}>
                              <Form.Control type="number" value={a.amount || ""} onChange={(e) => updateBookIssueField(index, "amount", e.target.value)} />
                            </td>
                            <td style={{ minWidth: "80px" }}>
                              <DatePicker selected={a.book_issue_date ? new Date(a.book_issue_date) : null} onChange={(date) => updateBookIssueField(index, "book_issue_date", date?.toLocaleDateString("en-CA"))} dateFormat="yyyy-MM-dd" className="form-control" placeholderText="Select date" />
                            </td>

                            {/* Result Cell */}
                            <td style={{ minWidth: "150px" }}>
                              <Form.Select value={a.result ? a.result.trim().toUpperCase() : ""} onChange={(e) => updateBookIssueField(index, "result", e.target.value)}>
                                <option value="">Select</option>
                                <option value="CHAMPION">CHAMPION</option>
                                <option value="CO-CHAMPION">Co-CHAMPION</option>
                                <option value="ACHIEVER">ACHIEVER</option>
                                <option value="WINNER">WINNER</option>
                                <option value="SURVIVOR">SURVIVOR</option>
                              </Form.Select>
                            </td>

                            {/* 🚀 NEW TOPER CELL */}
                            <td style={{ minWidth: "80px" }}>
                              <Form.Select
                                // Bind to a new property, 'toper_rank' (adjust property name if needed)
                                value={a.toper_rank || ""}
                                // Update the new field
                                onChange={(e) => updateBookIssueField(index, "toper_rank", e.target.value)}
                              >
                                <option value="">Select</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                              </Form.Select>
                            </td>
                            {/* ------------------- */}
                          </tr>
                        ))}
                      </tbody>
                    </Table>

                    <div className="d-flex justify-content-end">
                      <div style={{ marginRight: "15px" }}>
                        <label htmlFor="new_level" className="me-2 mb-0">
                          <b>New Calibre:</b>
                        </label>
                        <Form.Select id="new_level" name="new_level" style={{ display: "inline-block", width: "auto" }} value={newCalibreId} onChange={(e) => setNewCalibreId(e.target.value)} disabled={calibreLoading}>
                          <option value="">{calibreLoading ? "Loading..." : "Select"}</option>
                          {calibres.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                        </Form.Select>
                      </div>
                      <Button variant="success" onClick={submitBookIssues} disabled={submittingBooks}>
                        {submittingBooks ? "Submitting..." : "Submit Changes"}
                      </Button>
                    </div>
                  </>
                )}
              </Tab>
              {/* TAB 7: Rapid Test Results */}
              <Tab eventKey="rapidTests" title="Rapid Results">
                {rapidLoading ? (
                  <div className="d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                  </div>
                ) : rapidTests.length === 0 ? (
                  <div className="alert alert-info text-center">No data found!</div>
                ) : (
                  <>
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Test Name</th>
                          <th>Date</th>
                          <th>Frequency</th>
                          <th>Total Questions</th>
                          <th>Answered</th>
                          <th>Score</th>
                          <th>Time Taken</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems.map((item, idx) => (
                          <tr key={item.id}>
                            <td>{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                            <td>{item.test_name}</td>
                            <td>{item.rapid_test_date}</td>
                            <td>{item.question_time}</td>
                            <td>{item.total_questions ? `${item.answered}/${item.total_questions}` : item.answered ?? "-"}</td>
                            <td>{item.answered ?? "-"}</td>
                            <td>{item.answered ? `${item.score}/${item.answered}` : item.score ?? "-"}</td>
                            <td>{item.time_taken}</td>
                            <td>
                              <Button variant="primary" size="sm" className="me-1" title="View" onClick={() => window.open(`/panel/rapid-view/${item.test_id}/${item.id}?user_id=${userdata?.id}`, "_blank")}>
                                <i className="bi bi-eye-fill"></i>
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>

                    {/* Pagination */}
                    <div className="d-flex justify-content-center">
                      <Pagination>
                        {Array.from({ length: totalPages }, (_, i) => (
                          <Pagination.Item key={i + 1} active={i + 1 === currentPage} onClick={() => handlePageChange(i + 1)}>
                            {i + 1}
                          </Pagination.Item>
                        ))}
                      </Pagination>
                    </div>
                  </>
                )}
              </Tab>
              <Tab eventKey="speed" title="Speed Perf">
                {performance?.speed_test_result?.length === 0 ? (
                  <div className="alert alert-info text-center">No data found!</div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Level Name</th>
                        <th>Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performance?.speed_test_result?.map((item, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td>{item.level_name}</td>
                          <td>{item.score}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Tab>

              {/* TAB 5: Test Results */}

              {/* TAB 3: Rapid Test Performance */}
              <Tab eventKey="rapid" title="Rapid Perf">
                {performance?.rapid_test_perf?.length === 0 ? (
                  <div className="alert alert-info text-center">No data found!</div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Test Name</th>
                        <th>Max Score</th>
                        <th>Frequency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performance?.rapid_test_perf?.map((item, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td>{item.name}</td>
                          <td>{item.max_score}</td>
                          <td>{item.frequency}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Tab>
              {/* TAB 2: Five PP Score */}
              <Tab eventKey="fivepp" title="5PP">
                {performance?.five_pp_score?.length === 0 ? (
                  <div className="alert alert-info text-center">No data found!</div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Month</th>
                        <th>Score</th>
                        <th>Total Hours</th>
                        <th>Total Days</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performance?.five_pp_score?.map((item, idx) => {
                        let rowClass = "";
                        if (item.score < 8) rowClass = "table-danger";
                        else if (item.score >= 8 && item.score < 16) rowClass = "table-warning";

                        return (
                          <tr key={idx} className={rowClass}>
                            <td>{idx + 1}</td>
                            <td>{item.month_year}</td>
                            <td>{item.score}</td>
                            <td>{item.total_hours}</td>
                            <td>{item.total_days}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                )}
              </Tab>

              <Tab eventKey="levelBookIssues" title="Level Perf">
                {levelBookLoading ? (
                  <div className="d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                  </div>
                ) : levelBookIssues.length === 0 ? (
                  // <div className="alert alert-info text-center">No level book issue records found!</div>
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Level</th>
                        <th>Book Issue Date</th>
                        <th>Result</th>
                        <th>SCORE</th>
                        <th>DAYS</th>
                        <th>Created At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        const dateDiff = (startDate, endDate = new Date()) => {
                          if (!startDate || isNaN(new Date(startDate))) return "-";
                          const start = new Date(startDate);
                          const end = new Date(endDate);

                          let years = end.getFullYear() - start.getFullYear();
                          let months = end.getMonth() - start.getMonth();
                          let days = end.getDate() - start.getDate();

                          if (days < 0) {
                            months--;
                            const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
                            days += prevMonth.getDate();
                          }
                          if (months < 0) {
                            years--;
                            months += 12;
                          }
                          return `${years} years, ${months} months, ${days} days`;
                        };

                        const rawFirstDate = user.dateOfJoining ? new Date(user.dateOfJoining) : null;
                        const firstDateFormatted = rawFirstDate
                          ? rawFirstDate.toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "numeric",
                              year: "numeric",
                            })
                          : "-";
                        const lastDate = levelBookIssues[levelBookIssues.length - 1]?.book_issue_date;

                        const getScoreFromBook = (level, date) => {
                          const match = bookIssues.find((b) => (b.level && b.level === level) || (b.book_issue_date && b.book_issue_date === date));

                          if (match) {
                            return `${match.score || "-"} / ${match.total_questions || "-"}`;
                          }

                          return "- / -";
                        };

                        return (
                          <>
                            <tr style={{ backgroundColor: "#e8f5e9", fontWeight: "bold" }}>
                              <td colSpan="7" style={{ color: "#2e7d32" }} align="center">
                                <span>
                                  <i className="lar la-clock fa-xl"></i>
                                </span>{" "}
                                Joined on <b>{firstDateFormatted}</b> — {rawFirstDate ? dateDiff(rawFirstDate) : "-"} ago
                              </td>
                            </tr>                            
                          </>
                        );
                      })()}
                    </tbody>
                  </Table>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Level</th>
                        <th>Book Issue Date</th>
                        <th>Result</th>
                        <th>SCORE</th>
                        <th>DAYS</th>
                        <th>Created At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        const dateDiff = (startDate, endDate = new Date()) => {
                          if (!startDate || isNaN(new Date(startDate))) return "-";
                          const start = new Date(startDate);
                          const end = new Date(endDate);

                          let years = end.getFullYear() - start.getFullYear();
                          let months = end.getMonth() - start.getMonth();
                          let days = end.getDate() - start.getDate();

                          if (days < 0) {
                            months--;
                            const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
                            days += prevMonth.getDate();
                          }
                          if (months < 0) {
                            years--;
                            months += 12;
                          }
                          return `${years} years, ${months} months, ${days} days`;
                        };

                        const rawFirstDate = user.dateOfJoining ? new Date(user.dateOfJoining) : null;
                        const firstDateFormatted = rawFirstDate
                          ? rawFirstDate.toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "numeric",
                              year: "numeric",
                            })
                          : "-";
                        const lastDate = levelBookIssues[levelBookIssues.length - 1]?.book_issue_date;

                        const getScoreFromBook = (level, date) => {
                          const match = bookIssues.find((b) => (b.level && b.level === level) || (b.book_issue_date && b.book_issue_date === date));

                          if (match) {
                            return `${match.score || "-"} / ${match.total_questions || "-"}`;
                          }

                          return "- / -";
                        };

                        return (
                          <>
                            <tr style={{ backgroundColor: "#e8f5e9", fontWeight: "bold" }}>
                              <td colSpan="7" style={{ color: "#2e7d32" }} align="center">
                                <span>
                                  <i className="lar la-clock fa-xl"></i>
                                </span>{" "}
                                Joined on <b>{firstDateFormatted}</b> — {rawFirstDate ? dateDiff(rawFirstDate) : "-"} ago
                              </td>
                            </tr>

                            {levelBookIssues.map((item, idx) => (
                              <tr key={idx}>
                                <td>{idx + 1}</td>
                                <td>{item.level}</td>
                                <td>{item.book_issue_date || "-"}</td>
                                <td>{item.result || "-"}</td>

                                <td>{getScoreFromBook(item.level, item.book_issue_date)}</td>

                                <td>{item.diff_in_doj || "-"}</td>
                                <td>{item.created_at ? new Date(item.created_at).toLocaleString() : "-"}</td>
                              </tr>
                            ))}
                            <tr style={{ backgroundColor: "#fff3e0", fontWeight: "bold" }}>
                              <td colSpan="7" style={{ color: "#ef6c00" }} align="center">
                                <span>
                                  <i className="lar la-clock fa-xl"></i>
                                </span>{" "}
                                Current level till today{" "}
                                <b>
                                  {new Date().toLocaleDateString("en-GB", {
                                    day: "2-digit",
                                    month: "numeric",
                                    year: "numeric",
                                  })}
                                </b>{" "}
                                — {dateDiff(lastDate)}
                              </td>
                            </tr>
                          </>
                        );
                      })()}
                    </tbody>
                  </Table>
                )}
              </Tab>
              <Tab eventKey="FeeRecords" title="Fee Records">
                {feesLoading ? (
                  <div className="d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                  </div>
                ) : fees.length === 0 ? (
                  <div className="alert alert-info text-center">No fee records found!</div>
                ) : (
                  <Table striped bordered hover responsive>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Concept</th>
                        <th>Receipt UUID</th>
                        <th>Receipt Date</th>
                        <th>Collected Amount</th>
                        <th>Card</th>
                        <th>UPI</th>
                        <th>Cash</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fees.map((item, idx) => (
                        <tr key={item.id}>
                          <td>{idx + 1}</td>
                          <td>{item.concept_name || ""}</td>
                          <td>{item.receipt_uuid}</td>
                          <td>{item.receipt_date}</td>
                          <td>{item.amount}</td>
                          <td>{item.card}</td>
                          <td>{item.upi}</td>
                          <td>{item.cash}</td>
                          <td>{item.start_date}</td>
                          <td>{item.end_date}</td>
                          <td>{item.payment_status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Tab>
            </Tabs>
          )}
        </div>
        {/* Bottom Buttons */}
        <ActionButtons />
      </Card>
      <GoToTopButton />
    </>
  );
};

export default ViewUser;
