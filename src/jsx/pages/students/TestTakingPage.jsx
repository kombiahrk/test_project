import React, {
  useEffect,
  useState,
  useRef,
  useMemo, 
  useCallback,
} from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import Swal from "sweetalert2";
import { Container, Row, Col } from "react-bootstrap";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import GoToTopButton from "../../components/GoToTopButton"; 

const CustomStyles = () => (
  <style type="text/css">
    {`
    body {
      background-color: #f4f7f9 !important;
    }
    .test-content-area {
      background-color: #ffffff;
      border-radius: 15px;
      box-shadow: 0 8px 25px rgba(0,0,0,0.1);
      padding: 2rem;
    }
    .sticky-header {
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      border-bottom: 1px solid #e0e0e0 !important;
    }
    .stu_book_ques {
      transition: all 0.2s ease-in-out;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #ddd;
      margin-bottom: 1.25rem;
    }
    .stu_book_ques:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 15px rgba(0,0,0,0.1);
    }
    .stu_book_ques input.form-control.correct-answer {
      background-color: grey100;
      font-weight: 600;
    }
    .timer-display h3 {
        letter-spacing: 1.5px;
    }
    .timer-display h3.text-danger {
        animation: blinker 1.5s linear infinite;
    }
    @keyframes blinker {
        50% { opacity: 0.5; }
    }

    @media (max-width: 767px) {
      .sticky-header {
        flex-direction: column; 
        height: auto !important; 
        padding-top: 10px !important;
        padding-bottom: 10px !important;
      }
      .sticky-header > div { 
        width: 100%;
        text-align: center !important; 
      }
      .sticky-header .text-end {
         text-align: center !important; 
      }
      .timer-display {
         margin: 10px 0;
      }
      .sticky-header h4 {
        font-size: 1.1rem; 
      }
      .sticky-header .btn-lg {
         width: 80%; 
         margin-top: 10px;
         font-size: 1rem;
      }
      
      
      .test-content-area {
        padding: 1rem; 
      }


      .main-content-row {
        padding-top: 220px !important; 
      }
    }

    @media (max-width: 576px) {
      .main-header .welcome-text {
        display: none;
      }
      .main-header {
        padding: 0 10px !important;
      }
      .sticky-header h4 {
        font-size: 1rem;
      }
      .main-content-row {
        padding-top: 210px !important;
      }
    }
    `}
  </style>
);
// scroll helper function
const scrollToSection = (id) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
};


const transformQuestions = (apiQuestions) => {
  if (!Array.isArray(apiQuestions)) return {};
  const structuredQuestions = {};
  apiQuestions.forEach((sectionArray) => {
    if (!sectionArray || sectionArray.length === 0) return;
    const header = sectionArray[0];
    const sectionKey = header[0];
    if (!sectionKey) return;
    structuredQuestions[sectionKey] = {
      title: `Section ${sectionKey}`,
      questions: {},
    };
    sectionArray.slice(1).forEach((questionList, index) => {
      const qNo = index + 1;
      structuredQuestions[sectionKey].questions[qNo] = questionList;
    });
  });
  return structuredQuestions;
};

const formatTime = (seconds) => {
  if (seconds === null || seconds < 0) return "00:00";
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

const TestTakingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [testName, setTestName] = useState("");
  const [timeLeft, setTimeLeft] = useState(null);

  const [isTestStarted, setIsTestStarted] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [lockedCells, setLockedCells] = useState({});

  const [isTimeUpAlertShown, setIsTimeUpAlertShown] = useState(false);
  const isSpeedTest = useMemo(
    () => testName.toLowerCase().includes("speed"),
    [testName]
  );



  const lockCell = (sectionKey, qNo) => {
    if (isSpeedTest && answers[sectionKey]?.[qNo]) {
      const cellId = `${sectionKey}-${qNo}`;
      setLockedCells((prev) => ({ ...prev, [cellId]: true }));
    }
  };


  const [testData, setTestData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [answeredCount, setAnsweredCount] = useState(0);

  const startTime = useMemo(() => new Date(), []);
  const inputRefs = useRef([]);

  const answersRef = useRef(answers);
  answersRef.current = answers;

  const formatTimeForPayload = (d) => {
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getSeconds()).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  const handleSubmit = useCallback(
    async (currentAnswers, isAutoSubmit = false) => {
      const endTime = new Date();
      const payload = {
        test_id: Number(id),
        answers: [],
        answers_history: [],
        test_start_date: formatDateTime(startTime),
        test_start_time: formatTimeForPayload(startTime),
        test_end_date: formatDateTime(endTime),
        test_end_time: formatTimeForPayload(endTime),
        remaining_time: timeLeft,
      };
      let answersForPayload = [];
      if (testData?.questions) {
        Object.entries(testData.questions).forEach(([sectionKey, section]) => {
          Object.keys(section.questions).forEach((qNo) => {
            const ans = currentAnswers[sectionKey]?.[qNo] || null;
            answersForPayload.push(ans);
            payload.answers_history.push(ans);
          });
        });
      }
      payload.answers = answersForPayload;
      if (payload.answers.length === 0 && isAutoSubmit) {
        return;
      }

      console.log("SENDING THIS PAYLOAD:", JSON.stringify(payload, null, 2));
      try {
        const response = await fetch(API_URLS.TEST_ANSWERS, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (response.ok && result.status) {
          if (isSpeedTest && !isAutoSubmit) {
            const today = new Date().toISOString().split("T")[0];
            localStorage.setItem(`speedTestAttempt_${id}`, today);
          }

          if (!isAutoSubmit) {
            localStorage.setItem("lastTestResult", JSON.stringify(result.data));
            const submissions =
              JSON.parse(localStorage.getItem("testSubmissions")) || [];
            const filteredSubmissions = submissions.filter(
              (s) => s.testId != id
            );
            const newSubmission = {
              testId: id,
              timestamp: new Date().getTime(),
            };
            const updatedSubmissions = [...filteredSubmissions, newSubmission];
            localStorage.setItem(
              "testSubmissions",
              JSON.stringify(updatedSubmissions)
            );
            navigate("/panel/test-submitted", {
              state: { answeredCount: result.data.answered },
            });
          } else {
            if (!isAutoSubmit) {
              Swal.fire({
                icon: "error",
                title: "Submission Failed",
                text: result.message || "An unknown error occurred.",
                confirmButtonColor: "#d33",
              });
            }
          }
        }
      } catch (err) {
        console.error("Error during submission:", err);
      }
    },
    [id, TOKEN, startTime, testData, navigate, timeLeft, isSpeedTest]
  );

useEffect(() => {
  const fetchTestData = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URLS.ASSIGNED_TEST_DATA, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify({ test_id: id }),
      });

      if (!response.ok) throw new Error("Failed to fetch test details");

      const responseData = await response.json();
      if (responseData.status && responseData.data) {
        const rawTest = responseData.data;

        setTestName(rawTest.test.name);
        const durationInSeconds = parseInt(rawTest.test.duration, 10) * 60;
        setTimeLeft(durationInSeconds);

        const transformedQuestions = transformQuestions(rawTest.questions);
        setTestData({ ...rawTest, questions: transformedQuestions });
        const initialAnswers = {};
        if (rawTest.question_wise_answers && Array.isArray(rawTest.question_wise_answers)) {
          rawTest.question_wise_answers.forEach((q, sectionIndex) => {
            const sectionKey = String.fromCharCode(65 + sectionIndex); 
            if (!initialAnswers[sectionKey]) initialAnswers[sectionKey] = {};
            if (Array.isArray(q.question_data)) {
              q.question_data.forEach((row, rowIndex) => {
                const rowAnswer = row.length > 0 ? row[row.length - 1] : "";
                initialAnswers[sectionKey][rowIndex + 1] = rowAnswer;
              });
            } else {
              const answer = q.answer ?? "";
              initialAnswers[sectionKey][q.question_index] = answer;
            }
          });
        }

        setAnswers(initialAnswers);
        let count = 0;
        Object.values(initialAnswers).forEach((section) => {
          Object.values(section).forEach((answer) => {
            if (answer !== null && answer !== "") count++;
          });
        });
        setAnsweredCount(count);
      }
    } catch (error) {
      console.error("Error fetching test detail:", error);
    } finally {
      setLoading(false);
    }
  };
  fetchTestData();
}, [id, TOKEN]);


  useEffect(() => {
    if (loading) return;
    if (countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else {
      setIsTestStarted(true);
    }
  }, [countdown, loading]);

  useEffect(() => {
    if (!isTestStarted || timeLeft === null) return;

    if (timeLeft === 0 && !isTimeUpAlertShown) {
      setIsTimeUpAlertShown(true);

      handleSubmit(answersRef.current, false);

      Swal.fire({
        title: "Time's Up!",
        text: "Your answers have been automatically submitted.",
        icon: "info",
        allowOutsideClick: false,
        allowEscapeKey: false,
        confirmButtonText: "OK",
      }).then(() => {
        navigate("/panel/test-submitted");
      });

      return;
    }

    if (timeLeft <= 0) return;

    const intervalId = setInterval(() => {
      setTimeLeft((prevTime) => (prevTime > 0 ? prevTime - 1 : 0));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft, isTestStarted, handleSubmit, isTimeUpAlertShown, navigate]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (answersRef.current && Object.keys(answersRef.current).length > 0) {
        handleSubmit(answersRef.current, true);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [handleSubmit]);

  useEffect(() => {
    if (!loading && isTestStarted && inputRefs.current.length > 0) {
      const firstEnabledInput = inputRefs.current.find(
        (ref) => ref && !ref.disabled
      );
      if (firstEnabledInput) firstEnabledInput.focus();
    }
  }, [loading, isTestStarted]);

  const handleAnswerChange = (sectionKey, qNo, value) => {
    const regex = /^-?\d*\.?\d*$/;
    if (regex.test(value)) {
      setAnswers((prev) => {
        const newAnswers = {
          ...prev,
          [sectionKey]: { ...(prev[sectionKey] || {}), [qNo]: value },
        };
        let count = 0;
        Object.values(newAnswers).forEach((section) => {
          Object.values(section).forEach((answer) => {
            if (answer !== "") count++;
          });
        });
        setAnsweredCount(count);
        return newAnswers;
      });
    }
  };

  const handleKeyDown = (e, currentIndex) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (e.target.value) {
        e.target.disabled = true;
        const nextInput = inputRefs.current[currentIndex + 1];
        if (nextInput) {
          nextInput.disabled = false;
          nextInput.focus();
        }
      }
    }
  };

  const formatDateTime = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

  const totalQuestions = useMemo(() => {
    if (!testData?.questions) return 0;
    return Object.values(testData.questions).reduce(
      (total, section) => total + Object.keys(section.questions).length,
      0
    );
  }, [testData]);

 const renderQuestions = () => {
  if (!testData || !testData.questions) return null;
  let inputIndex = 0;

  return Object.entries(testData.questions).map(([sectionKey, section]) => (
    <React.Fragment key={sectionKey}>
      {/* Section Heading */}
      <h2
      id={`section-${sectionKey}`}
      className="fw-bold mb-3"
      style={{ scrollMarginTop: "200px" }} // header avoid overlap
    >
      
    </h2>



      <div className="row">
        {Object.entries(section.questions).map(([qNo, questionList]) => {
          const answerValue = answers[sectionKey]?.[qNo];
          const isAnswered =
            answerValue !== null &&
            answerValue !== undefined &&
            answerValue.toString() !== "";
          const currentInputIndex = inputIndex;
          inputIndex++;
          const cellId = `${sectionKey}-${qNo}`;

          return (
            <div key={qNo} className="col-lg-1 col-md-2 col-sm-3 col-4">
              <ul
                className="stu_book_ques"
                style={{ listStyleType: "none", paddingLeft: 0 }}
              >
                <li
                  style={{
                    textAlign: "center",
                    marginBottom: "5px",
                    fontWeight: "bold",
                    color: "black",
                    padding: "5px 0",
                  }}
                >
                  {sectionKey}-{qNo}
                </li>
                {questionList.map((q, i) => (
                  <li
                    key={i}
                    style={{
                      borderTop: "1px solid #B8B8B8",
                      textAlign: "center",
                      padding: "5px",
                      minHeight: "30px",
                      color: "black",
                    }}
                  >
                    {q}
                  </li>
                ))}
                <li style={{ borderTop: "1px solid #B8B8B8" }}>
                  <input
                    type="text"
                    value={answerValue || ""}
                    onChange={(e) =>
                      handleAnswerChange(sectionKey, qNo, e.target.value)
                    }
                    onKeyDown={(e) => handleKeyDown(e, currentInputIndex)}
                    style={{
                      textAlign: "center",
                      width: "100%",
                      border: "none",
                      height: "35px",
                    }}
                    className={`form-control ${
                      isAnswered ? "correct-answer" : ""
                    }`}
                    placeholder="Ans"
                    autoComplete="off"
                    ref={(el) =>
                      (inputRefs.current[currentInputIndex] = el)
                    }
                    onBlur={() => lockCell(sectionKey, qNo)}
                    disabled={
                      !isTestStarted ||
                      timeLeft <= 0 ||
                      (isSpeedTest && lockedCells[cellId])
                    }
                  />
                </li>
              </ul>
            </div>
          );
        })}
      </div>
      <hr />
    </React.Fragment>
  ));
};


  if (loading) {
    return (
      <div className="container py-4" style={{ marginTop: "100px" }}>
        {Array.from(new Array(3)).map((_, index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            height={200}
            className="my-3"
            animation="wave"
          />
        ))}
      </div>
    );
  }

  return (
    <>
      <CustomStyles />

      <div>
        <div
          className="row sticky-header align-items-center"
          style={{
            position: "fixed",
            top: "65px",
            left: 0,
            right: 0,
            background: "#fff",
            zIndex: 100,
            padding: "10px 20px",
            height: "130px",
            margin: 0,
          }}
        >
          <div className="col-md-4">
            <h4 className="mb-1">Test Name: {testName}</h4>
            <p className="mb-0 text-muted">
              Answered: {answeredCount}/{totalQuestions}
            </p>
            

          </div>
          <div className="col-md-4 text-center">
            <div className="timer-display">
              {!isTestStarted ? (
                <>
                  <h5 className="text-muted mb-1">Starts In</h5>
                  <h3
                    className="mb-0 fw-bold text-danger"
                    style={{ animation: "none" }}
                  >{`${countdown.toString().padStart(2)}`}</h3>
                </>
              ) : (
                <>
                  <h5 className="text-muted mb-1">Time Left</h5>
                  <h3
                    className={`mb-0 fw-bold ${
                      timeLeft !== null && timeLeft < 60 ? "text-danger" : ""
                    }`}
                  >
                    {formatTime(timeLeft)}
                  </h3>
                </>
              )}
            </div>
          </div>
          <div className="col-md-4 text-end">
            <button
              type="button"
              className="btn btn-success btn-lg"
              onClick={() => handleSubmit(answers, false)}
              disabled={!isTestStarted || timeLeft <= 0}
            >
              Submit Test
            </button>
          </div>
          <div className="d-flex flex-wrap gap-2 mb-3 justify-content-center">
  {Object.entries(testData?.questions || {}).map(([sectionKey, section]) => (
    <button
      key={sectionKey}
      className="btn btn-outline-success btn-sm"
      onClick={() => scrollToSection(`section-${sectionKey}`)}
    >
      {sectionKey} {section.lessonName ? `(${section.lessonName})` : ""}
    </button>
  ))}
</div>
        </div>
        
         <GoToTopButton />

        <Container fluid style={{margin:"70px"}}>
          <Row
            className="justify-content-center main-content-row"
            style={{ paddingTop: "100px" }}
          >
            <Col lg={12} style={{ marginBottom: "40px" }}>
              <div className="test-content-area">
                {renderQuestions()}
                <div className="text-end mt-4">
                  <button
                    type="button"
                    className="btn btn-success btn-lg"
                    onClick={() => handleSubmit(answers, false)}
                    disabled={!isTestStarted || timeLeft <= 0}
                  >
                    Submit Test
                  </button>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

export default TestTakingPage;
