import React, { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import AbacusToolkit from "./AbacusToolkit";
import Swal from "sweetalert2";
import { API_URLS } from "../../constant/Constants";
import GoToTopButton from "../../components/GoToTopButton";
import confetti from "canvas-confetti";
import "animate.css";
import AbacusBeads from "../../components/AbacusBeads.jsx";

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
  const [headerTop, setHeaderTop] = useState(65);
  const startTime = useMemo(() => new Date(), []);
  const inputRefs = useRef([]);

  // keep answers updated in ref for autosave
  const answersRef = useRef(answers);
  answersRef.current = answers;
  
  useEffect(() => {
    const handleScroll = () => {
      const isMobile = window.innerWidth <= 768;

      const defaultTop = isMobile ? 115 : 65;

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

  // Auto submit every 60s
  useEffect(() => {
    const interval = setInterval(() => {
      handleSubmit(answersRef.current, true);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Focus on first enabled input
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
                if (Date.now() > end) return clearInterval(interval);

                confetti({
                  particleCount: 150,
                  angle: 60,
                  spread: 70,
                  origin: { x: 0, y: 1 },
                  emojis: ["🎈", "🎉"],
                  scalar: 2,
                });

                confetti({
                  particleCount: 150,
                  angle: 120,
                  spread: 75,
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

  // scroll helper
  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    if (section) {
      const headerOffset = 140;
      const elementPosition = section.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - headerOffset;

      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
  };

  const renderQuestions = () => {
    if (!book || !book.questions) return null;
    let inputIndex = 0;

    return Object.entries(book.questions).map(([sectionKey, section]) => (
      <React.Fragment key={sectionKey}>
        <h6
  id={`section-${sectionKey}`}
  className="bg-success text-white px-3 py-1 rounded d-inline-block"
>
  {section.title}
</h6>


        <div className="row">
          {Object.entries(section.questions).map(([qNo, questionList]) => {
            const answerValue = answers[sectionKey]?.[qNo];
            const answerResult = book.answers?.[sectionKey]?.[qNo];

            const inputStyle = { textAlign: "center" };
            if (answerResult && answerResult.user_answer !== null) {
              if (answerResult.is_correct) {
                inputStyle.backgroundColor = "#0ae83e";
              } else {
                inputStyle.backgroundColor = "#f01a2c";
                inputStyle.color = "#fff";
              }
            }

            const inputId = `ans-input-${inputIndex}`;
            const currentInputIndex = inputIndex;
            inputIndex++;

            return (
              <div key={qNo} className="col-lg-1 col-md-1 col-xs-2 col-sm-2 w-auto">
                <ul
                  className="stu_book_ques"
                  style={{
                    listStyleType: "none",
                    display: "flex", 
                    width:"140px",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    height: "100%",
                    margin: 0,
                    padding: 0,
                    top: 65,
                  }}
                  
                >
                  <li
                    style={{
                      textAlign: "center",
                      marginBottom: "5px",
                      fontWeight: "500",
                      color: "black",
                      width:"140px",
                    }}
                  >
                    <b>
                      {sectionKey} - {qNo}
                    </b>
                  </li>

                  {questionList.length === 1 ? (
                    <li
                      style={{
                        border: "1px solid #B8B8B8",
                        minHeight: "160px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "5px",
                        flexGrow: 1,
                      }}
                    >
                      <AbacusBeads value={questionList[0]} />
                    </li>
                  ) : (
                    questionList.map((q, i) => (
                      <li
                        key={i}
                        style={{
                          border: "1px solid #B8B8B8",
                          textAlign: "center",
                          padding: "5px",
                          color:"black",
                          width: "140px",
                        }}
                      >
                        {q}
                      </li>
                    ))
                  )}

                  {/* Input always at bottom */}
                  <li style={{ border: "1px solid", width: "140px"  }}>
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
            margin: "55px 0 10px 0",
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
     <div className="container-fluid" style={{ paddingTop: "10px" }}>
      <div className="row ">
        <div className="col-lg-">
          <div className="card stu-books-bk">
            <div className="card-body p-20" >
              {/* Sticky Header */}
              <div
                className="row sticky-header"
                style={{
                  position: "fixed",
                  top: `${headerTop}px`,
                  left: 0,
                  right: 0,
                  background: "#fff",
                  zIndex: 100,
                  padding: "10px 0",
                  borderBottom: "1px solid #ddd",
                  margin: "0 auto",
                }}
              >
                <div className="col-md-10">
                  <h4>Book Name: {bookName}</h4>
                  <p>
                    Answered: {answeredCount}/{totalQuestions}
                  </p>
                  <div>
  <div className="my-3 d-flex flex-column">
    <div className="d-flex flex-wrap gap-2 mb-2">
      {/* CW buttons */}
      {Object.keys(book.questions)
        .filter((key) => key.startsWith("Cw"))
        .map((cwKey) => (
          <button
            key={cwKey}
            className="btn btn-outline-success btn-sm"
            style={{ scrollMarginTop: "350px" }}
            onClick={() => scrollToSection(`section-${cwKey}`)}
          >
            {cwKey}
          </button>
        ))}

      {/* Alphabet buttons */}
      {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => (
        <button
          key={letter}
          style={{ scrollMarginTop: "500px" }}
          className="btn btn-outline-success btn-sm"
          onClick={() => scrollToSection(`section-${letter}`)}
        >
          {letter}
        </button>
      ))}
    </div>
  </div>
</div>
</div>
                <div className="col-md-2 text-end">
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
                {/* Alphabet Nav */}
                <div
                  className="alphabet-nav text-center"
                  style={{
                    position: "sticky",
                    top: "120px",
                    background: "#fff",
                    padding: "8px 0",
                  }}
                >
                  
                  
                </div>

                {renderQuestions()}

                <div className="text-end" >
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

      {/* Abacus Toolkit */}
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
      <style>
        {`
         .content-body {
                  padding-top: 50px;
                  margin-top: 30px
         }

        .container-fluid .row{
        padding-top:50px
        }
         @media(max-width:1440px){
         .content-body{
         padding-top: 70px;
         margin-top:40px
         }
         }
         @media(max-width:1024px){
         .content-body .container{
         padding-top:100px !important
         }
        }
        @media(max-width:991px){
       .content-body .container-fluid, .content-body .container-sm, .content-body .container-md, .content-body .container-lg, .content-body .container-xl, .content-body .container-xxl{
       padding: 0px 20px !important;
       }
                .content-body {
                  padding-top: 50px;
                  margin-top: 0px
         }
         .mt-4 h6{
margin-top: 0px
         }
        }
          @media(max-width:576px){
                  .content-body {
                  padding-top: 150px
         }
          }
      `}
      </style>
    </div>
  );
};

export default BookDetail;