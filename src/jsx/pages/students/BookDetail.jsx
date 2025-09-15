import React, { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import AbacusToolkit from "./AbacusToolkit";
import Swal from "sweetalert2";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';

const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 'auto',
        bgcolor: 'background.paper',
        border: '2px solid #000',
        boxShadow: 24,
        p: 4,
    };

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bookName, setBookName] = useState("");
  const [book, setBook] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [isAbacusToolkitVisible, setIsAbacusToolkitVisible] = useState(false);
  const [answeredCount, setAnsweredCount] = useState(0);
  const startTime = useMemo(() => new Date(), []);
  const inputRefs = useRef([]);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    const fetchBookDetail = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          API_URLS.OPEN_BOOKS,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
            body: JSON.stringify({ book_id: id }),
          }
        );

        if (!response.ok) throw new Error("Failed to fetch book details");
        const responseData = await response.json();
        const rawBook = responseData.data;
        const rawBookname = responseData.data.book.name;
        setBookName(rawBookname);
        if (rawBook) {
          const initialAnswers = rawBook.book_answers || {};
          console.log("Initial answers from API:", initialAnswers);

          const formattedAnswers = {};
          Object.entries(initialAnswers).forEach(([sectionKey, section]) => {
            formattedAnswers[sectionKey] = {};
            Object.entries(section).forEach(([qNo, ans]) => {
              formattedAnswers[sectionKey][qNo] = {
                value: ans || "",
                preloaded: ans !== null && ans !== "",
              };
            });
          });
          const questionsObj = responseData.data.questions || {};
          setBook({ ...rawBook, questions: questionsObj });
          setAnswers(formattedAnswers);
          let count = 0;
          Object.values(formattedAnswers).forEach((section) => {
            Object.values(section).forEach((ans) => {
              if (ans.value !== "") count++;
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
  }, [id, TOKEN]);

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
          [qNo]: { value, preloaded: false }, 
        },
      };

      let count = 0;
      Object.values(newAnswers).forEach((section) => {
        Object.values(section).forEach((ans) => {
          if (ans.value !== "") count++;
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
          const ans = currentAnswers[sectionKey]?.[qNo]?.value || "";
          if (filledOnly) {
            if (ans !== "") {
              payload.keys.push(sectionKey);
              payload.romans.push(Number(qNo));
              payload.answers.push(ans);
            }
          } else {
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
      const response = await fetch(
        API_URLS.BOOK_ANSWERS,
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

      if (response.ok) {
        console.log("Submission successful!");
        if (!filledOnly) {
          Swal.fire({
            icon: "success",
            title: "Success!",
            text: "Book answers stored successfully!",
            confirmButtonColor: "#3085d6",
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
            const answerObj = answers[sectionKey]?.[qNo] || {
              value: "",
              preloaded: false,
            };
            const inputId = `ans-input-${inputIndex}`;
            inputRefs.current[inputIndex] =
              inputRefs.current[inputIndex] || React.createRef();
            const currentInputIndex = inputIndex;
            inputIndex++;

            return (
              <div key={qNo} className="col-lg-1 col-md-1 col-xs-2 col-sm-2">
                <ul
                  className="stu_book_ques"
                  style={{ listStyleType: "none" }}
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
                  {questionList.map((q, i) => (
                    <li
                      key={i}
                      style={{
                        border: "1px solid #B8B8B8",
                        textAlign: "center",
                        padding: "5px",
                      }}
                    >
                      {book.show_beads ? q : q}
                    </li>
                  ))}
                  <li style={{ border: "1px solid" }}>
                    <input
                      type="text"
                      name="answers[]"
                      id={inputId}
                      value={answerObj.value}
                     onChange={(e) => {
                    const value = e.target.value;
                        if (value === "" || /^[0-9]+$/.test(value)) {
                          handleAnswerChange(sectionKey, qNo, value);
                        }
                      }}
                      onKeyDown={(e) =>
                        handleKeyDown(e, currentInputIndex)
                      }
                      style={{ textAlign: "center" }}
                      className={`form-control ${
                        answerObj.value ? "correct-answer" : ""
                      }`}
                      placeholder="Ans"
                      autoComplete="off"
                      disabled={answerObj.preloaded} // 🔑 only disable API-preloaded
                      ref={(el) =>
                        (inputRefs.current[currentInputIndex] = el)
                      }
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
      className="container-fluid-top"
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
                    padding: "30px 0",
                    display: "flex",
                    flexFlow: "wrap",
                    gap: "5px",
                    justifyContent: "space-around",
                  }}
                >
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
                          const offsetPosition =
                            elementPosition - headerOffset;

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
                      const section =
                        document.getElementById(`section-Cw`);
                      if (section) {
                        const headerOffset = 140;
                        const elementPosition =
                          section.getBoundingClientRect().top +
                          window.scrollY;
                        const offsetPosition =
                          elementPosition - headerOffset;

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
      <Modal
    open={isAbacusToolkitVisible}
    onClose={() => setIsAbacusToolkitVisible(false)} 
    aria-labelledby="abacus-toolkit-popup"
>
    <Box sx={style}>
        <button 
            onClick={() => setIsAbacusToolkitVisible(false)}
            style={{ position: 'absolute', top: '10px', right: '10px', border: 'none', background: 'transparent', fontSize: '1.5rem', cursor: 'pointer' }}
        >
            &times;
        </button>
        
        <AbacusToolkit />
    </Box>
</Modal>

<button
    type="button"
    className="btn btn-success abacus-toolkit-button"
    style={{ position: "fixed", bottom: 0, zIndex: 1000 }}
    onClick={() => setIsAbacusToolkitVisible(true)} 
> 
    Abacus Toolkit
</button>
    </div>
  );
};

export default BookDetail;
