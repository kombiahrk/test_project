import React, { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import AbacusToolkit from "./AbacusToolkit";
import Swal from "sweetalert2";
import { API_URLS } from "../../constant/Constants";
import GoToTopButton from "../../components/GoToTopButton";
import confetti from "canvas-confetti";
import "animate.css";

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bookName, setBookName] = useState("");

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    const tokenDetails = JSON.parse(tokenDetailsString);
    return tokenDetails ? tokenDetails.idToken : null;
  }, []);

  const [book, setBook] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [isAbacusToolkitVisible, setIsAbacusToolkitVisible] = useState(false);
  const [answeredCount, setAnsweredCount] = useState(0);

  const startTime = useMemo(() => new Date(), []);
  const inputRefs = useRef([]);

  // Create a ref for answers to be accessed inside the interval
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    const fetchBookDetail = async () => {
      setLoading(true);
      try {
        const response = await fetch(API_URLS.OPEN_BOOKS, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ book_id: id }),
        });

        if (!response.ok) throw new Error("Failed to fetch book details");

        const responseData = await response.json();
        const rawBook = responseData.data;
        const rawBookname = responseData.data.book.name;
        setBookName(rawBookname);

        if (rawBook) {
          const initialAnswers = rawBook.book_answers || {};
          console.log("Initial answers from API:", initialAnswers);
          const questionsObj = responseData.data.questions || {};
          setBook({ ...rawBook, questions: questionsObj });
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
        console.error("Error fetching book detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetail();
  }, [id, token]);

  useEffect(() => {
    const interval = setInterval(() => {
      console.log("Auto-submitting answers...");
      handleSubmit(answersRef.current, true);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!loading && inputRefs.current.length > 0) {
      const firstEnabledInput = inputRefs.current.find(
        (ref) => ref && !ref.disabled
      );
      if (firstEnabledInput) {
        firstEnabledInput.focus();
      }
    }
  }, [loading]);

  const handleAnswerChange = (sectionKey, qNo, value) => {
    setAnswers((prev) => {
      const newAnswers = {
        ...prev,
        [sectionKey]: {
          ...(prev[sectionKey] || {}),
          [qNo]: value,
        },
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
      const value = e.target.value;
      if (value) {
        e.target.disabled = true;
        const nextInput = inputRefs.current[currentIndex + 1];
        if (nextInput) {
          nextInput.disabled = false;
          nextInput.focus();
        }
      }
    }
  };

  const handleSubmit = async (currentAnswers, filledOnly = false) => {
    const endTime = new Date();
    const payload = {
      book_id: Number(id),
      keys: [],
      romans: [],
      answers: [],
      book_start_date: formatDateTime(startTime),
      book_start_time: formatTime(startTime),
      book_end_date: formatDateTime(endTime),
      book_end_time: formatTime(endTime),
      remaining_time: 0,
    };

    if (book?.questions) {
      Object.entries(book.questions).forEach(([sectionKey, section]) => {
        Object.keys(section.questions).forEach((qNo) => {
          const ans = currentAnswers[sectionKey]?.[qNo] || "";
          if (filledOnly) {
            // ✅ push only if answered
            if (ans !== "") {
              payload.keys.push(sectionKey);
              payload.romans.push(Number(qNo));
              payload.answers.push(ans);
            }
          } else {
            // manual submit -> include all
            payload.keys.push(sectionKey);
            payload.romans.push(Number(qNo));
            payload.answers.push(ans);
          }
        });
      });
    }

    if (payload.keys.length === 0) {
      console.log("No answers to submit (skipping).");
      return;
    }

    try {
      const response = await fetch(API_URLS.BOOK_ANSWERS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.ok) {
        console.log("Submission successful!");
        const audio = new Audio(import.meta.env.BASE_URL + "sounds/success.mp3");
        audio.play();
        if (!filledOnly) {
          Swal.fire({
            icon: "success",
            title: "Success!",
            text: "Book answers stored successfully!",
            confirmButtonColor: "#3085d6",
            showClass: {
            popup: "animate__animated animate__fadeInDown animate__faster",
            backdrop: "animate__animated animate__fadeIn",
            },
            hideClass: {
              popup: "animate__animated animate__zoomOutUp animate__faster",
              backdrop: "animate__animated animate__fadeOut",
            },
            backdrop: `rgba(0,0,0,0.5)`,
            didOpen: () => {
              const end = Date.now() + 3 * 1000; 
              const interval = setInterval(function () {
                if (Date.now() > end) {
                  return clearInterval(interval);
                }

                confetti({
                  particleCount: 5,
                  angle: 60,
                  spread: 55,
                  origin: { x: 0, y: 1 },
                  emojis: ["🎈", "🎉"],
                  scalar: 2,
                });

                confetti({
                  particleCount: 5,
                  angle: 120,
                  spread: 55,
                  origin: { x: 1, y: 1 },
                  emojis: ["🎈", "🎊"],
                  scalar: 2,
                });
            }, 250);
          },
          }).then(() => {
            navigate("/dashboard");
          });
        }
      } else {
        console.error("Submission failed:", result.message);
        if (!filledOnly) {
          Swal.fire({
            icon: "error",
            title: "Failed",
            text: result.message || "Unknown error occurred",
            confirmButtonColor: "#d33",
          });
        }
      }
    } catch (err) {
      console.error("Error during submission:", err);
    }
  };

  const formatDateTime = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  const formatTime = (d) =>
    d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  const totalQuestions = useMemo(() => {
    if (!book?.questions) return 0;
    return Object.values(book.questions).reduce(
      (total, section) => total + Object.keys(section.questions).length,
      0
    );
  }, [book]);

  const renderQuestions = () => {
    if (!book || !book.questions) return null;
    let inputIndex = 0;
    return Object.entries(book.questions).map(([sectionKey, section]) => (
      <React.Fragment key={sectionKey}>
        <h2
          id={`section-${sectionKey.charAt(0).toUpperCase()}`}
          className="label label-primary"
        >
          {section.title}
        </h2>
        <div className="row">
          {Object.entries(section.questions).map(([qNo, questionList]) => {
            const answerValue = answers[sectionKey]?.[qNo];

            const answerResult = book.answers?.[sectionKey]?.[qNo];
            const inputStyle = {
              textAlign: "center",
            };
            if (answerResult && answerResult.user_answer !== null) {
              if (answerResult.is_correct) {
                inputStyle.backgroundColor = "#0ae83eff";
              } else {
                inputStyle.backgroundColor = "#f01a2cff";
                inputStyle.color = "#f8f6f6ff";
              }
            }

            const inputId = `ans-input-${inputIndex}`;
            inputRefs.current[inputIndex] =
              inputRefs.current[inputIndex] || React.createRef();
            const currentInputIndex = inputIndex;
            inputIndex++;

            return (
            <div key={qNo} className="col-lg-1 col-md-1 col-xs-2 col-sm-2">
              <ul
                className="stu_book_ques"
                style={{
                  listStyleType: "none",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between", // push last li to bottom
                  height: "100%", // make ul fill parent column
                  margin: 0,
                  padding: 0,
                }}
              >
                <li
                  style={{
                    textAlign: "center",
                    marginBottom: "5px",
                    fontWeight: "500",
                    color: "black",
                  }}
                >
                  <b>
                    {sectionKey} - {qNo}
                  </b>
                </li>

                {questionList.length === 1 ? (
                  <li
                    style={{
                      textAlign: "center",
                      padding: "5px",
                      height: "100%",
                      border: "1px solid #B8B8B8",
                    }}
                  >
                    {Number(questionList[0]) === 1 ? (
                      <img
                        src={`${window.location.origin}${import.meta.env.BASE_URL}src/assets/images/abacus_beads.webp`}
                        alt="Abacus bead"
                        style={{ width: "50px", height: "auto" }}
                      />
                    ) : Number(questionList[0]) > 1 ? (
                      Array.from({ length: Number(questionList[0]) }).map((_, idx) => (
                        <img
                          key={idx}
                          src={`${window.location.origin}${import.meta.env.BASE_URL}src/assets/images/abacus_beads.webp`}
                          alt="Abacus bead"
                          style={{ width: "50px", height: "auto", marginRight: "4px" }}
                        />
                      ))
                    ) : (
                      questionList[0]
                    )}
                  </li>
                ) : (
                  questionList.map((q, i) => (
                    <li
                      key={i}
                      style={{
                        border: "1px solid #B8B8B8",
                        textAlign: "center",
                        padding: "5px",
                      }}
                    >
                      {q}
                    </li>
                  ))
                )}

                {/* Input always at bottom */}
                <li style={{ border: "1px solid" }}>
                  <input
                    type="text"
                    name="answers[]"
                    id={inputId}
                    value={answerValue || ""}
                    onChange={(e) => handleAnswerChange(sectionKey, qNo, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, currentInputIndex)}
                    style={inputStyle}
                    className="form-control"
                    placeholder="Ans"
                    autoComplete="off"
                    disabled={answerResult && answerResult.user_answer !== null}
                    ref={(el) => (inputRefs.current[currentInputIndex] = el)}
                  />
                </li>
              </ul>
            </div>
            );
          })}
        </div>
        <div
          style={{
            height: "1px",
            background: "#999",
            margin: "5px 0 10px 0",
          }}
        ></div>
      </React.Fragment>
    ));
  };

  if (loading) {
    return (
      <div className="container py-4">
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
      style={{ paddingTop: "125px", padding: "30px 25px" }}
    >
      <div className="row ">
        <div className="col-lg-12">
          <div
            className="card stu-books-bk"
            style={{
              marginTop: "10px",
            }}
          >
            <div className="card-body p-20">
              <div
                className="row sticky-header"
                style={{
                  position: "fixed",
                  top: "65px",
                  left: 0,
                  right: 0,
                  width: "100%",
                  background: "#fff",
                  zIndex: 100,
                  padding: "10px 0",
                  borderBottom: "1px solid #ddd",
                  margin: "0 auto",
                  width: "100%",
                }}
              >
                <div className="col-md-6">
                  <h4>Book Name: {bookName}</h4>
                  <p>
                    Answered: {answeredCount}/{totalQuestions}
                  </p>
                </div>
                <div className="col-md-6 text-end">
                  <button
                    type="button"
                    className="btn btn-success btn-lg"
                    onClick={() => handleSubmit(answers, false)}
                  >
                    Submit
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <div
                  className="alphabet-nav text-center"
                  style={{
                    position: "sticky",
                    top: "120px",
                    background: "#fff",
                    padding: "8px 0",
                  }}
                >
                  {/* Buttons A-Z */}
                  {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => (
                    <button
                      key={letter}
                      className="btn btn-outline-primary btn-sm mx-1"
                      onClick={() => {
                        const section = document.getElementById(
                          `section-${letter}`
                        );
                        if (section) {
                          const headerOffset = 140;
                          const elementPosition =
                            section.getBoundingClientRect().top +
                            window.scrollY;
                          const offsetPosition = elementPosition - headerOffset;

                          window.scrollTo({
                            top: offsetPosition,
                            behavior: "smooth",
                          });
                        }
                      }}
                    >
                      {letter}
                    </button>
                  ))}

                  {/* Separate button for Cw */}
                  <button
                    key="Cw"
                    className="btn btn-outline-primary btn-sm mx-1"
                    onClick={() => {
                      const section = document.getElementById(`section-Cw`);
                      if (section) {
                        const headerOffset = 140;
                        const elementPosition =
                          section.getBoundingClientRect().top + window.scrollY;
                        const offsetPosition = elementPosition - headerOffset;

                        window.scrollTo({
                          top: offsetPosition,
                          behavior: "smooth",
                        });
                      }
                    }}
                  >
                    Cw
                  </button>
                </div>
                {renderQuestions()}
                <div className="text-end">
                  <button
                    type="button"
                    className="btn btn-success btn-lg"
                    onClick={() => handleSubmit(answers)}
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <GoToTopButton />
      {isAbacusToolkitVisible && (
        <div
          className="abacus-toolkit-wrapper"
          style={{
            position: "fixed",
            bottom: 0,
            width: "100%",
            margin: "0 auto",
            zIndex: 999,
          }}
        >
          <AbacusToolkit />
        </div>
      )}
      <button
        type="button"
        className="btn btn-success abacus-toolkit-button"
        style={{ position: "fixed", bottom: 0, zIndex: 1000 }}
        onClick={() => setIsAbacusToolkitVisible(!isAbacusToolkitVisible)}
      >
        Abacus Toolkit
      </button>
    </div>
  );
};

export default BookDetail;
