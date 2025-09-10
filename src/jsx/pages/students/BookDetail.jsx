import React, { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import AbacusToolkit from "./AbacusToolkit"; // Make sure to create this component
import Swal from "sweetalert2";

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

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

  // ✅ Load saved answers on mount
  useEffect(() => {
    const savedAnswers = localStorage.getItem(`book_answers_${id}`);
    if (savedAnswers) {
      try {
        const parsedAnswers = JSON.parse(savedAnswers);
        setAnswers(parsedAnswers);

        // Calculate answered count
        let count = 0;
        Object.values(parsedAnswers).forEach((section) => {
          Object.values(section).forEach((answer) => {
            if (answer !== "") count++;
          });
        });
        setAnsweredCount(count);
      } catch (err) {
        console.error("Failed to parse saved answers:", err);
      }
    }
  }, [id]);

  // ✅ Save answers whenever they change
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      localStorage.setItem(`book_answers_${id}`, JSON.stringify(answers));
    }
  }, [answers, id]);

  useEffect(() => {
    const fetchBookDetail = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `https://darkviolet-sardine-199164.hostingersite.com/api/open-book`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ book_id: id }),
          }
        );

        if (!response.ok) throw new Error("Failed to fetch book details");

        const responseData = await response.json();
        const rawBook =
          responseData.data?.book ||
          responseData.data?.assigned_books?.find(
            (b) => String(b.id) === String(id)
          );

        if (rawBook) {
          const fetchedBook = {
            ...rawBook,
            questions: responseData.data.questions || {},
          };
          setBook(fetchedBook);

          if (!localStorage.getItem(`book_answers_${id}`)) {
            const initialAnswers = rawBook.book_answers || {};
            setAnswers(initialAnswers);

            let count = 0;
            Object.values(initialAnswers).forEach((section) => {
              Object.values(section).forEach((answer) => {
                if (answer !== "") count++;
              });
            });
            setAnsweredCount(count);
          }
        }
      } catch (error) {
        console.error("Error fetching book detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetail();
  }, [id, token]);

  // Set focus on the first enabled input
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
        e.target.disabled = true; // Mimic the Laravel behavior
        const nextInput = inputRefs.current[currentIndex + 1];
        if (nextInput) {
          nextInput.disabled = false;
          nextInput.focus();
        }
      }
    }
  };

  const handleSubmit = async () => {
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
          payload.keys.push(sectionKey);
          payload.romans.push(Number(qNo));
          payload.answers.push(answers[sectionKey]?.[qNo] || "");
        });
      });
    }

    try {
      const response = await fetch(
        `https://darkviolet-sardine-199164.hostingersite.com/api/book-answers`,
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

      if (response.ok) {
        localStorage.removeItem(`book_answers_${id}`);

        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Book answers stored successfully!",
          confirmButtonColor: "#3085d6",
        }).then(() => {
          navigate("/dashboard");
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: result.message || "Unknown error occurred",
          confirmButtonColor: "#d33",
        });
      }
    } catch (err) {
      console.error("Error storing answers:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong while storing answers.",
        confirmButtonColor: "#d33",
      });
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
      {/* Add ID so we can scroll */}
      
      <h2
        id={`section-${sectionKey.charAt(0).toUpperCase()}`}
        className="label label-primary"
      >
        {section.title}
      </h2>

      <div className="row">
        {Object.entries(section.questions).map(([qNo, questionList]) => {
          const isAnswered =
            answers[sectionKey]?.[qNo] !== "" &&
            answers[sectionKey]?.[qNo] !== undefined;
          const inputId = `ans-input-${inputIndex}`;
          inputRefs.current[inputIndex] =
            inputRefs.current[inputIndex] || React.createRef();
          const currentInputIndex = inputIndex;
          inputIndex++;
          return (
            <div
              key={qNo}
              className="col-lg-1 col-md-1 col-xs-2 col-sm-2"
            >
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
                    value={answers[sectionKey]?.[qNo] || ""}
                    onChange={(e) =>
                      handleAnswerChange(sectionKey, qNo, e.target.value)
                    }
                    onKeyDown={(e) => handleKeyDown(e, currentInputIndex)}
                    style={{ textAlign: "center" }}
                    className={`form-control ${
                      isAnswered ? "correct-answer" : ""
                    }`}
                    placeholder="Ans"
                    autoComplete="off"
                    disabled={isAnswered && book?.type !== "Speed"}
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
      className="container-fluid"
      style={{ paddingTop: "125px", padding: "30px 25px" }}
    >
      <div className="row" >
        <div className="col-lg-12">
          <div className="card stu-books-bk"  style={{
                        marginTop : "10px",
              }}>
            <div className="card-body p-20">
              <div className="row" style={{
                    position: "fixed",
                    top: "65px",
                  
                    width: "92%",
                    background: "#fff", 
                    padding: "15px 20px",
                    boxShadow: "0 -2px 8px rgba(0,0,0,0.1)",
                    zIndex: 1000,
                  }}>
                <div className="col-md-6">
                  <h4>Book Name: {book?.name}</h4>
                  <p>
                    Answered: {answeredCount}/{totalQuestions}
                  </p>
                </div>
                <div className="col-md-6 text-end" >
                  <button
                    type="button"
                    className="btn btn-success btn-lg"
                    onClick={handleSubmit}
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
                      zIndex: 999,
                    }}
                  >
                 {/* Buttons A-Z */}
                      {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => (
                        <button
                          key={letter}
                          className="btn btn-outline-primary btn-sm mx-1"
                          onClick={() => {
                            const section = document.getElementById(`section-${letter}`);
                            if (section) {
                              const headerOffset = 140; 
                              const elementPosition = section.getBoundingClientRect().top + window.scrollY;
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
                              const elementPosition = section.getBoundingClientRect().top + window.scrollY;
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
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className={`abacus-toolkit-wrapper ${
          isAbacusToolkitVisible ? "" : "hide"
        }`}
        style={{
          position: "fixed",
          bottom: 0,
          width: "100%",
          margin: "0 auto",
        }}
      >
        <AbacusToolkit /> 
      </div>
      <button
        type="button"
        className="btn btn-success abacus-toolkit-button"
        style={{ position: "fixed", bottom: 0, zIndex: 1000 }}
        onClick={() =>
          setIsAbacusToolkitVisible(!isAbacusToolkitVisible)
        }
      >
        Abacus Toolkit
      </button>
    </div>
  );
};

export default BookDetail;
