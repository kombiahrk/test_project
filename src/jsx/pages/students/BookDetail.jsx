import React, { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";
import AbacusToolkit from "./AbacusToolkit";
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

  // Fetch book details + temp answers
  useEffect(() => {
    const fetchBookDetail = async () => {
      setLoading(true);
      try {
        // 1. Get book details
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

          // 2. Fetch temp answers from Laravel
          const tempResponse = await fetch(
            `http://localhost/prodigy-academy/api/book-temp-answers-get`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ book_id: id }),
            }
          );

          if (tempResponse.ok) {
            const tempData = await tempResponse.json();
            if (tempData?.data?.answers) {
              setAnswers(tempData.data.answers);

              // update answered count
              let count = 0;
              Object.values(tempData.data.answers).forEach((section) => {
                Object.values(section).forEach((answer) => {
                  if (answer !== "") count++;
                });
              });
              setAnsweredCount(count);
              return; // use temp answers directly
            }
          }

          // 3. Fallback → book_answers from DB
          if (rawBook.book_answers) {
            setAnswers(rawBook.book_answers);

            let count = 0;
            Object.values(rawBook.book_answers).forEach((section) => {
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

  // Auto-save every 60s to Laravel temp answers
  useEffect(() => {
    if (!book) return;
    const interval = setInterval(() => {
      saveTempAnswers();
    }, 60000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, answers]);

  // Save answers to Laravel
  const saveTempAnswers = async () => {
    const payload = buildPayload();
    try {
      await fetch(`http://localhost/prodigy-academy/api/book-temp-answers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      console.log("Temp answers saved at", new Date().toLocaleTimeString());
    } catch (err) {
      console.error("❌ Failed to save temp answers:", err);
    }
  };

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

  // Helpers
  const formatDateTime = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  const formatTime = (d) =>
    d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  // Build payload
  const buildPayload = () => {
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
    return payload;
  };

  // Final Submit
  const handleSubmit = async () => {
    const payload = buildPayload();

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

  // Total questions
  const totalQuestions = useMemo(() => {
    if (!book?.questions) return 0;
    return Object.values(book.questions).reduce(
      (total, section) => total + Object.keys(section.questions).length,
      0
    );
  }, [book]);

  // Render Questions
  const renderQuestions = () => {
    if (!book || !book.questions) return null;
    let inputIndex = 0;
    return Object.entries(book.questions).map(([sectionKey, section]) => (
      <React.Fragment key={sectionKey}>
        <h2 className="label label-primary">{section.title}</h2>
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
        onClick={() => setIsAbacusToolkitVisible(!isAbacusToolkitVisible)}
      >
        Abacus Toolkit
      </button>
    </div>
  );
};

export default BookDetail;
