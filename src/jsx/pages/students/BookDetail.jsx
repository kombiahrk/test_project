import React, { useEffect, useState, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import Skeleton from "@mui/material/Skeleton";

const BookDetail = () => {
  const { id } = useParams();

  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    const tokenDetails = JSON.parse(tokenDetailsString);
    return tokenDetails ? tokenDetails.idToken : null;
  }, []);

  const [book, setBook] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  const [startTime] = useState(new Date());

  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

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
            body: JSON.stringify({
              book_id: id,
            }),
          }
        );

        if (!response.ok) throw new Error("Failed to fetch book details");

        const responseData = await response.json();

        if (responseData.data?.book) {
          const rawBook = responseData.data.book;
          setBook({
            ...rawBook,
            questions: responseData.data.questions || {},
          });
          setAnswers(rawBook.book_answers || {});
        } else if (responseData.data?.assigned_books) {
          const rawBook = responseData.data.assigned_books.find(
            (b) => String(b.id) === String(id)
          );
          if (rawBook) {
            setBook(rawBook);
            setAnswers(rawBook.book_answers || {});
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

  const handleAnswerChange = (sectionKey, qNo, value) => {
    setAnswers((prev) => ({
      ...prev,
      [sectionKey]: {
        ...(prev[sectionKey] || {}),
        [qNo]: value,
      },
    }));
  };

  const handleSubmit = async () => {
    const endTime = new Date();

    const keys = [];
    const romans = [];
    const answersArray = [];

    if (book?.questions) {
      Object.entries(book.questions).forEach(([sectionKey, section]) => {
        Object.keys(section.questions).forEach((qNo) => {
          keys.push(sectionKey);
          romans.push(Number(qNo));
          answersArray.push(answers[sectionKey]?.[qNo] || "");
        });
      });
    }

    const formatDateTime = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(
        d.getMinutes()
      ).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;

    const formatTime = (d) =>
      d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

    const payload = {
      book_id: Number(id),
      keys,
      romans,
      answers: answersArray,
      book_start_date: formatDateTime(startTime),
      book_start_time: formatTime(startTime),
      book_end_date: formatDateTime(endTime),
      book_end_time: formatTime(endTime),
      remaining_time: 0,
    };

    try {
      const response = await fetch(
        `https://darkviolet-sardine-199164.hostingersite.com/api/store-book`,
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
      console.log("Store result:", result);

      if (response.ok) {
        alert("Book answers stored successfully!");
      } else {
        alert("Failed to store answers: " + (result.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Error storing answers:", err);
      alert("Something went wrong while storing answers.");
    }
  };

  return (
    <div className="container py-4">
      {loading && (
        <>
          <Skeleton
            variant="rectangular"
            height={24}
            width={120}
            animation="wave"
            className="rounded mb-1"
          />
          {[1, 2].map((n) => (
            <div className="d-flex flex-wrap gap-3 mt-3" key={n}>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="d-flex flex-column align-items-center border rounded p-2 bg-white"
                  style={{ minWidth: "100px" }}
                >
                  <Skeleton
                    variant="rectangular"
                    height={18}
                    width={235}
                    animation="wave"
                    className="mx-auto mb-1"
                  />
                  {[1, 2, 3, 4, 5].map((j) => (
                    <Skeleton
                      key={j}
                      variant="rectangular"
                      height={30}
                      width={235}
                      animation="wave"
                      className="mx-auto mb-1"
                    />
                  ))}
                  <Skeleton
                    variant="rectangular"
                    height={38}
                    width={235}
                    animation="wave"
                    className="mx-auto mb-1"
                  />
                </div>
              ))}
            </div>
          ))}
        </>
      )}
      {!loading && book && (
        <>
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
            <h2>{book.name}</h2>
            <div className="d-flex gap-4">
              <div>
                Answered{" "}
                <h4 id="total_answered">
                  {Object.values(answers).reduce(
                    (sum, section) =>
                      sum + Object.values(section).filter((a) => a !== "").length,
                    0
                  )}
                  /{book.total_questions}
                </h4>
              </div>
              {book.by_listening && (
                <div>
                  Listening <h4>{book.by_listening}</h4>
                </div>
              )}
              {book.by_seeing && (
                <div>
                  Seeing <h4>{book.by_seeing}</h4>
                </div>
              )}
              {book.by_abacus && (
                <div>
                  Abacus <h4>{book.by_abacus}</h4>
                </div>
              )}
            </div>
          </div>

          {/* Form Questions */}
          <form onSubmit={(e) => e.preventDefault()}>
            {book.questions &&
              Object.entries(book.questions).map(([sectionKey, section], sIdx) => (
                <div key={sectionKey} className="mb-5">
                  <h5>
                    <span className="badge bg-secondary">{section.title}</span>
                  </h5>

                  <div className="d-flex flex-wrap gap-3 mt-3">
                    {Object.entries(section.questions).map(([qNo, numbers]) => {
                      const correctAnswer = section.answers[qNo];
                      const prevAnswer = answers[sectionKey]?.[qNo] ?? "";

                      let inputClass = "";
                      // if (prevAnswer !== "") {
                      //   inputClass =
                      //     prevAnswer == correctAnswer ? "is-valid" : "is-invalid";
                      // }

                      return (
                        <div
                          key={qNo}
                          className="text-center border rounded p-2 bg-white"
                        >
                          <div className="fw-bold mb-1">
                            {section.key} - {qNo}
                          </div>

                          {numbers.map((num, i) => (
                            <div
                              key={i}
                              className="border text-center py-1 w-100"
                            >
                              {num}
                            </div>
                          ))}
                          <input type="text" value={prevAnswer} onChange={(e) => {
                              const value = e.target.value;
                              if (/^\d*$/.test(value)) {
                                handleAnswerChange(sectionKey, qNo, value);
                              }
                            }}
                            placeholder="Ans"
                            className={`form-control text-center mt-1 fw-bold ${inputClass}`}
                            onKeyDown={(e) => {
                              if (["e", "E", "+", "-", "."].includes(e.key)) {
                                e.preventDefault();
                              }
                            }}
                            maxLength={section.num_of_digits}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {sIdx !== Object.keys(book.questions).length - 1 && (
                    <hr className="my-4" />
                  )}
                </div>
              ))}

            {/* Submit */}
            <div className="text-end">
              <button
                type="button"
                className="btn btn-success btn-lg"
                onClick={handleSubmit}
              >
                Submit
              </button>
            </div>
          </form>

          {/* Abacus Toolkit Placeholder */}
          <div className="abacus-toolkit-btn mt-3">
            <button className="abacus-btn">Abacus Toolkit</button>
          </div>
        </>
      )}
    </div>
  );
};

export default BookDetail;
