import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import unserialize from "php-unserialize";

const BookDetail = () => {
  const { id } = useParams();
  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const token = tokenDetails ? tokenDetails.idToken : null;
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookDetail = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `http://localhost/prodigy-academy/api/assigned-books`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch book details");
        }

        const data = await response.json();

        if (data?.assigned_books) {
          // Find the matching book by id
          const rawBook = data.assigned_books.find(
            (b) => String(b.id) === String(id)
          );

          if (rawBook) {
            let parsedQuestions = {};
            try {
            parsedQuestions = unserialize(rawBook.questions);
            } catch (e) {
            console.error("Error unserializing questions:", e);
            }


            setBook({
              ...rawBook,
              questions: parsedQuestions,
            });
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

  return (
    <div>
      {loading && <p>Loading...</p>}
      {!loading && book && (
        <>
          <h2>{book.title}</h2>
          <pre>{JSON.stringify(book.questions, null, 2)}</pre>
        </>
      )}
    </div>
  );
};

export default BookDetail;
