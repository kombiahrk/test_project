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
import pauseIcon from "../../../assets/images/pause.png";
import resumeIcon from "../../../assets/images/resume.png";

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
      background-color: #f0f0f0;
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
    const headerOffset = 220; // Adjust this value based on your sticky header's height
    const elementPosition = element.getBoundingClientRect().top + window.scrollY;
    const offsetPosition = elementPosition - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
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

  const [testData, setTestData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [previousAnswers, setPreviousAnswers] = useState({});
  const [pauseCounter, setPauseCounter] = useState(0); // NEW STATE
  const [firstUnansweredInputIndex, setFirstUnansweredInputIndex] = useState(0); // NEW STATE
  const startTime = useRef(new Date()); // Changed from useMemo to useRef
  const inputRefs = useRef([]);
  
  const [headerTop, setHeaderTop] = useState(65);
  const [isMobile, setIsMobile] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 992);
    checkMobile();

    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const isMobile = window.innerWidth <= 768;

      const defaultTop = isMobile ? 125 : 65;

      if (window.scrollY > 50) {
        setHeaderTop(0);
      } else {
        setHeaderTop(defaultTop);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // Helper function to calculate the first unanswered input index
  const calculateFirstUnansweredIndex = useCallback((currentAnswers, questionsData) => {
    let firstUnansweredFound = false;
    let currentInputGlobalIndex = 0;
    let indexToFocus = 0; // Default to the very first input

    if (!questionsData) return 0;

    Object.entries(questionsData).forEach(([sectionKey, sectionData]) => {
      Object.keys(sectionData.questions).forEach((qNo) => {
        const userAnswer = currentAnswers[sectionKey]?.[qNo];
        if (!firstUnansweredFound && (userAnswer === null || userAnswer === undefined || userAnswer.toString() === "")) {
          indexToFocus = currentInputGlobalIndex;
          firstUnansweredFound = true;
        }
        currentInputGlobalIndex++;
      });
    });
    return indexToFocus;
  }, []);

  // NEW: Memoized calculation to map section letters to their titles
  const sectionTitleMap = useMemo(() => {
    if (!testData?.test) return {};

    const map = {};
    const testDetails = testData.test;

    const expandRange = (rangeStr) => {
      if (!rangeStr || !rangeStr.includes("-")) return [];
      const [startChar, endChar] = rangeStr
        .split("-")
        .map((c) => c.trim().toUpperCase());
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
      if (
        !categoryString ||
        categoryString.trim().toUpperCase() === "N" ||
        categoryString.trim() === ""
      ) {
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

  const lockCell = (sectionKey, qNo) => {
    if (isSpeedTest && answers[sectionKey]?.[qNo]) {
      const cellId = `${sectionKey}-${qNo}`;
      setLockedCells((prev) => ({ ...prev, [cellId]: true }));
    }
  };

  const formatTimeForPayload = (d) => {
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const seconds = String(d.getSeconds()).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  const handleSubmit = useCallback(
    async (currentAnswers, isAutoSubmit = false, isPause = false, currentPauseCounter = 0) => {
      if (!isPause) {
        console.log("Submitting test...");
      }
      const endTime = new Date();
      // Calculate timeUsed based on the test's total duration and the current timeLeft
      // This ensures that time spent while paused is not counted.
      const totalTestDurationSeconds = testData.test.duration * 60;
      const timeUsed = totalTestDurationSeconds - timeLeft;
      if (timeUsed < 0) { // Should not happen if timeLeft is correctly managed, but as a safeguard
        //console.warn("Calculated timeUsed is negative, setting to 0.");
        timeUsed = 0;
      }

      const payload = {
        test_id: Number(id),
        answers: [],
        answers_history: [],
        test_start_date: formatDateTime(startTime.current),
        test_start_time: formatTimeForPayload(startTime.current),
        test_end_date: formatDateTime(endTime),
        test_end_time: formatTimeForPayload(endTime),
        remaining_time: timeLeft,
        pause_counter: currentPauseCounter, // Add pause_counter
        time_used: timeUsed, // Add time_used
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
        const response = await fetch(
          isPause ? API_URLS.SAVE_TEMP_TEST_ANSWERS : API_URLS.TEST_ANSWERS,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify(payload),
          }
        );
        const result = await response.json();
        if (response.ok && result.status) {
          if (isSpeedTest && !isAutoSubmit) {
            const today = new Date().toLocaleDateString("en-CA");
            localStorage.setItem(`speedTestAttempt_${id}`, today);
          }

          if (!isPause) {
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
          } else if (isPause) {
            console.log("Test progress saved on pause.");
          }
        } else if (!isPause) {
          Swal.fire({
            icon: "error",
            title: "Submission Failed",
            text: result.message || "An unknown error occurred.",
            confirmButtonColor: "#d33",
          });
        }
      } catch (err) {
        console.error("Error during submission:", err);
      }
    },
    [id, TOKEN, startTime, testData, navigate, timeLeft, isSpeedTest]
  );

  const handlePause = () => {
    setIsPaused(true);
    setPauseCounter((prev) => prev + 1); // Increment pause counter
    handleSubmit(answers, false, true, pauseCounter + 1); // Pass the incremented value
  };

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
          if (rawTest.remainingTime !== null && rawTest.remainingTime > 0) {
            setTimeLeft(rawTest.remainingTime);
          } else {
            const durationInSeconds = parseInt(rawTest.test.duration, 10) * 60;
            setTimeLeft(durationInSeconds);
          }

          // NEW: Set pauseCounter if available
          if (rawTest.pauseCounter !== undefined) {
            setPauseCounter(rawTest.pauseCounter);
          }

          // NEW: Reconstruct startTime if paused
          if (rawTest.paused && rawTest.tempTestStartDate && rawTest.tempTestStartTime) {
            let parsedStartDate = null;
            let parsedStartTime = null;

            // Attempt to parse date in frontend
            const dateParts = rawTest.tempTestStartDate.split('-'); // Try YYYY-MM-DD
            if (dateParts.length === 3 && dateParts.every(part => !isNaN(Number(part)))) {
                parsedStartDate = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]));
            } else {
                // If it's not YYYY-MM-DD, try d/m/Y
                const slashDateParts = rawTest.tempTestStartDate.split('/');
                if (slashDateParts.length === 3 && slashDateParts.every(part => !isNaN(Number(part)))) {
                    parsedStartDate = new Date(Number(slashDateParts[2]), Number(slashDateParts[1]) - 1, Number(slashDateParts[0]));
                }
            }
            // Also try d.m.Y
            const dotDateParts = rawTest.tempTestStartDate.split('.');
            if (!parsedStartDate && dotDateParts.length === 3 && dotDateParts.every(part => !isNaN(Number(part)))) {
                parsedStartDate = new Date(Number(dotDateParts[2]), Number(dotDateParts[1]) - 1, Number(dotDateParts[0]));
            }

            // Attempt to parse time in frontend
            const timeParts = rawTest.tempTestStartTime.split(':');
            if (timeParts.length === 3 && timeParts.every(part => !isNaN(Number(part)))) {
                parsedStartTime = {
                    hours: Number(timeParts[0]),
                    minutes: Number(timeParts[1]),
                    seconds: Number(timeParts[2]),
                };
            }

            if (parsedStartDate && parsedStartTime && !isNaN(parsedStartDate.getTime())) { // Add check for valid date object
                startTime.current = new Date(
                    parsedStartDate.getFullYear(),
                    parsedStartDate.getMonth(),
                    parsedStartDate.getDate(),
                    parsedStartTime.hours,
                    parsedStartTime.minutes,
                    parsedStartTime.seconds
                );
            } else {
                // If parsing fails, reset startTime.current to a valid current date
                startTime.current = new Date();
                console.warn("Failed to parse tempTestStartDate or tempTestStartTime from backend. Resetting start time to current.");
            }
          } else {
            startTime.current = new Date(); // Ensure it's set if not paused
          }

          const transformedQuestions = transformQuestions(rawTest.questions);
          setTestData({ ...rawTest, questions: transformedQuestions });

          const initialAnswers = {};
          const savedPreviousAnswers = {};
          let currentInputGlobalIndex = 0; // To track the global index of inputs

          if (rawTest.answers && Array.isArray(rawTest.answers)) {
            Object.entries(transformedQuestions).forEach(
              ([sectionKey, sectionData]) => {
                initialAnswers[sectionKey] = {};
                savedPreviousAnswers[sectionKey] = {};
                Object.keys(sectionData.questions).forEach((qNo) => {
                  if (rawTest.answers[currentInputGlobalIndex]) {
                    const userAnswer = rawTest.answers[currentInputGlobalIndex].user_answer;
                    initialAnswers[sectionKey][qNo] = userAnswer || "";
                    if (userAnswer !== null && userAnswer !== "") {
                      savedPreviousAnswers[sectionKey][qNo] = true;
                    }
                  }
                  currentInputGlobalIndex++;
                });
              }
            );
          }

          setAnswers(initialAnswers);
          setPreviousAnswers(savedPreviousAnswers);

          // Calculate and set firstUnansweredInputIndex after initial answers are set
          const initialFirstUnansweredIndex = calculateFirstUnansweredIndex(initialAnswers, transformedQuestions);
          setFirstUnansweredInputIndex(initialFirstUnansweredIndex);
          //console.log("Initial first unanswered index set to:", initialFirstUnansweredIndex);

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
      handleSubmit(answersRef.current, true, false);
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
      if (!isPaused) {
        setTimeLeft((prevTime) => (prevTime > 0 ? prevTime - 1 : 0));
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [
    timeLeft,
    isTestStarted,
    isPaused,
    handleSubmit,
    isTimeUpAlertShown,
    navigate,
  ]);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      if (answersRef.current && Object.keys(answersRef.current).length > 0) {
        handleSubmit(answersRef.current, true, true, pauseCounter);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [handleSubmit, isPaused, pauseCounter]);

  useEffect(() => {
    // When test is resumed (isPaused becomes false)
    // This useEffect should only trigger when isPaused changes, not on every answer change
    if (!isPaused && testData) { // Removed Object.keys(answers).length > 0 from condition
      const newFirstUnansweredIndex = calculateFirstUnansweredIndex(answers, testData.questions);
      if (newFirstUnansweredIndex !== firstUnansweredInputIndex) {
        setFirstUnansweredInputIndex(newFirstUnansweredIndex);
        //console.log("Recalculated first unanswered index on resume:", newFirstUnansweredIndex);
      }
    }
  }, [isPaused, testData, calculateFirstUnansweredIndex, firstUnansweredInputIndex]); // Removed answers from dependencies

  useEffect(() => {
    // console.log("Focus useEffect triggered:", { loading, isTestStarted, inputRefsLength: inputRefs.current.length, firstUnansweredInputIndex, isPaused });
    if (!loading && isTestStarted && !isPaused && inputRefs.current.length > 0) { // Added !isPaused condition
      // Focus on the first unanswered input, or the very first input if all are answered
      const targetInput = inputRefs.current[firstUnansweredInputIndex] || inputRefs.current[0];
      //console.log("Attempting to focus on:", targetInput);
      if (targetInput && !targetInput.disabled) {
        targetInput.focus();
      }
    }
  }, [loading, isTestStarted, firstUnansweredInputIndex, isPaused]); // Added isPaused to dependencies

  useEffect(() => {
    const disableClicks = (e) => {
      const insideTestArea = e.target.closest(".test-content-area");
      if (isSpeedTest && insideTestArea) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }      
    };

    document.addEventListener("contextmenu", disableClicks, true);

    document.addEventListener("mousedown", disableClicks, true);

    return () => {
      document.removeEventListener("contextmenu", disableClicks, true);
      document.removeEventListener("mousedown", disableClicks, true);
    };
  }, [isSpeedTest]);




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

  const handleKeyDown = (e, currentIndex, sectionKey, qNo) => {
    //console.log("handleKeyDown:", e.key, "value:", e.target.value, "currentIndex:", currentIndex);
    if (e.key === "ArrowRight") {
      e.preventDefault();
      if (e.target.value) {
        if (isSpeedTest) { // Re-enabled
            lockCell(sectionKey, qNo); // Re-enabled
        }

        const nextInput = inputRefs.current[currentIndex + 1];
        if (nextInput) {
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

    return Object.entries(testData.questions).map(([sectionKey, section]) => {
      // NEW: Get the section title from our map
      const sectionTitle = sectionTitleMap[sectionKey];

      return (
        <React.Fragment key={sectionKey}>
          {/* NEW: Display the section title if it exists */}
          {sectionTitle && (
            <h4
              id={`section-${sectionKey}`}
              className="bg-success text-white px-3 py-2 rounded d-inline-block mb-4"
            >
              {sectionTitle}
            </h4>
          )}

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
                    {questionList.slice(0, -1).map((q, i) => (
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
                        onKeyDown={(e) => handleKeyDown(e, currentInputIndex, sectionKey, qNo)}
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
                        // onBlur={() => lockCell(sectionKey, qNo)}
                        disabled={
                          isPaused ||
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
      );
    });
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
            top: `${headerTop}px`,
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
          <div className="col-md-4 text-end d-flex align-items-center" style={{ justifyContent: isMobile ? "center" : "end" }}>
            {!isSpeedTest && isTestStarted && (
              <button
                className="btn btn-link p-0 me-3"
                onClick={isPaused ? () => setIsPaused(false) : handlePause}
                style={{ border: "none", background: "none" }}
                title={isPaused ? "Resume Test" : "Pause Test"}
                disabled={timeLeft <= 0}
              >
                <img
                  src={isPaused ? resumeIcon : pauseIcon}
                  alt={isPaused ? "Resume" : "Pause"}
                  style={{
                    width: "50px",
                    height: "50px",
                    cursor: "pointer",
                  }}
                />
              </button>
            )}
            <button
              type="button"
              className="btn btn-success btn-lg mb-2"
              onClick={() => handleSubmit(answers, false)}
              disabled={!isTestStarted || timeLeft <= 0}
            >
              Submit Test
            </button>
          </div>
          <div className="d-flex flex-wrap gap-2 mb-3 justify-content-center">
            {Object.entries(testData?.questions || {}).map(
              ([sectionKey, section]) => (
                <button
                  key={sectionKey}
                  className="btn btn-outline-success btn-sm"
                  onClick={() => scrollToSection(`section-${sectionKey}`)}
                >
                  {sectionKey}
                </button>
              )
            )}
          </div>
        </div>
        <GoToTopButton />

        <Container fluid style={{ margin: "70px auto" }}>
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
