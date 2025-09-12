import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { useParams, useNavigate } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import Swal from "sweetalert2";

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

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    const tokenDetails = JSON.parse(tokenDetailsString);
    return tokenDetails ? tokenDetails.idToken : null;
  }, []);

  const [testData, setTestData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [answeredCount, setAnsweredCount] = useState(0);

  const startTime = useMemo(() => new Date(), []);
  const inputRefs = useRef([]);

  const answersRef = useRef(answers);
  answersRef.current = answers;

  const formatTimeForPayload = (d) => {
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const seconds = String(d.getSeconds()).padStart(2, '0');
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
                const ans = currentAnswers[sectionKey]?.[qNo] || "";
                answersForPayload.push(ans);
                payload.answers_history.push(ans);
            });
        });
    }

      payload.answers = answersForPayload;

      if (payload.answers.length === 0 && isAutoSubmit) {
        console.log("No answers to auto-submit.");
        return;
      }

      try {
        const response = await fetch(
          `https://darkviolet-sardine-199164.hostingersite.com/api/test-answers`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );
        const result = await response.json();

        if (response.ok && result.status) {
          console.log("Submission successful!");
          if (!isAutoSubmit) {
            const answeredQuestions = result.data.answered;
            navigate("/student-panel/test-submitted", {
              state: { answeredCount: answeredQuestions },
            });
          }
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
      } catch (err) {
        console.error("Error during submission:", err);
      }
    },
    [id, token, startTime, testData, navigate]
  );

  useEffect(() => {
    const fetchTestData = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://darkviolet-sardine-199164.hostingersite.com/api/assigned-tests-data`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ test_id: id }),
          }
        );
        if (!response.ok) throw new Error("Failed to fetch test details");
        const responseData = await response.json();

        if (responseData.status && responseData.data) {
          const rawTest = responseData.data;
          setTestName(rawTest.test.name);

          const durationInSeconds = parseInt(rawTest.test.duration, 10) * 60;
          setTimeLeft(durationInSeconds);

          const transformedQuestions = transformQuestions(rawTest.questions);
          setTestData({ ...rawTest, questions: transformedQuestions });

          const initialAnswers = rawTest.temp_answers || {};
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
  }, [id, token]);

  useEffect(() => {
    if (timeLeft === 0) {
      Swal.fire({
        title: "Time is up!",
        text: "Your test is being submitted automatically.",
        icon: "info",
        timer: 3000,
        showConfirmButton: false,
        allowOutsideClick: false,
      }).then(() => {
        handleSubmit(answersRef.current, false);
      });
      return;
    }

    if (timeLeft === null || timeLeft < 0) {
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft, handleSubmit]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (answersRef.current && Object.keys(answersRef.current).length > 0) {
        console.log("Auto-submitting answers...");
        handleSubmit(answersRef.current, true);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [handleSubmit]);

  useEffect(() => {
    if (!loading && inputRefs.current.length > 0) {
      const firstEnabledInput = inputRefs.current.find(
        (ref) => ref && !ref.disabled
      );
      if (firstEnabledInput) firstEnabledInput.focus();
    }
  }, [loading]);

  const handleAnswerChange = (sectionKey, qNo, value) => {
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
        <h2
          id={`section-${sectionKey}`}
          style={{
            fontSize: "1rem",
            padding: "8px 15px",
            backgroundColor: "#e9ecef",
            borderRadius: "20px",
            display: "inline-block",
            color: "#495057",
            fontWeight: "600",
            marginBottom: "1rem",
          }}
        >
          {section.title}
        </h2>
        <div className="row">
          {Object.entries(section.questions).map(([qNo, questionList]) => {
            const answerValue = answers[sectionKey]?.[qNo];
            const isAnswered = answerValue !== null && answerValue !== "";
            const currentInputIndex = inputIndex;
            inputIndex++;

            return (
              <div key={qNo} className="col-lg-1 col-md-1 col-xs-2 col-sm-2">
                <ul
                  className="stu_book_ques"
                  style={{ listStyleType: "none", paddingLeft: 0, margin: 0 }}
                >
                  <li
                    style={{
                      textAlign: "center",
                      marginBottom: "5px",
                      fontWeight: "bold",
                      color: "black",
                    }}
                  >
                    {sectionKey}-{qNo}
                  </li>
                  {questionList.map((q, i) => (
                    <li
                      key={i}
                      style={{
                        border: "1px solid #B8B8B8",
                        textAlign: "center",
                        padding: "5px",
                        minHeight: "30px",
                      }}
                    >
                      {q}
                    </li>
                  ))}
                  <li style={{ border: "1px solid", borderTop: "none" }}>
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
                      ref={(el) => (inputRefs.current[currentInputIndex] = el)}
                      disabled={timeLeft <= 0}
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
    <div
      className="container-fluid"
      style={{ paddingTop: "80px", padding: "30px 25px" }}
    >
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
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
                  borderBottom: "1px solid #ddd",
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
                    <h5 className="text-muted mb-1">Time Left</h5>
                    <h3
                      className={`mb-0 fw-bold ${
                        timeLeft !== null && timeLeft < 60 ? "text-danger" : ""
                      }`}
                    >
                      {formatTime(timeLeft)}
                    </h3>
                  </div>
                </div>
                <div className="col-md-4 text-end">
                  <button
                    type="button"
                    className="btn btn-success btn-lg"
                    onClick={() => handleSubmit(answers, false)}
                    disabled={timeLeft <= 0}
                  >
                    Submit Test
                  </button>
                </div>
              </div>

              <div style={{ marginTop: "80px" }}>
                {renderQuestions()}
                <div className="text-end mt-4">
                  <button
                    type="button"
                    className="btn btn-success btn-lg"
                    onClick={() => handleSubmit(answers, false)}
                    disabled={timeLeft <= 0}
                  >
                    Submit Test
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestTakingPage;