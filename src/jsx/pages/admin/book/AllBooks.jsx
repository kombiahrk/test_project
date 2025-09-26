import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const AllBooks = () => {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch(API_URLS.GET_ALL_BOOKS, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        });
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        if (result.status && Array.isArray(result.data)) {
          const formattedBooks = result.data.map((item) => ({
            bookNo: item.book_no,
            calibre: item.level_name,
            name: item.name,
            questions: item.total_questions || 0,
            id: item.id,
          }));
          setBooks(formattedBooks);
        } else {
          setError("API response data format is incorrect.");
        }
      } catch (e) {
        setError("Failed to load books. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [TOKEN]);

  const filteredBooks = books.filter((book) =>
    book.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className=" v-container">Loading books...</div>;
  }

  if (error) {
    return (
      <div className=" v-container">
        <p style={{ color: "red" }}>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className=" v-container">
      <div className="v-topNav">
        <div className="v-topNavRight">
          <h2 className="v-pageTitle">Books</h2>
        </div>
        <div className="v-topNavRight">
          <span>Home</span>
          <span className="v-breadcrumbSeparator">&gt;</span>
          <span>Books</span>
        </div>
      </div>

      <div className="v-mainContent">
        <div className="v-allBooksHeader">
          <h3 className="v-allBooksTitle">All Books</h3>
          <div className="v-searchContainer">
            <input
              type="text"
              placeholder="Search"
              className="v-searchInput"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Link to="/create-book" style={{ textDecoration: "none" }}>
            <button className="v-createButton">
              <span className="v-createButtonIcon">+</span> Create
            </button>
          </Link>
        </div>

        {/* Books Table */}
        <div className="v-table">
          <table className="v-table">
            <thead>
              <tr>
                <th className="v-th">Book No</th>
                <th className="v-th">Calibre</th>
                <th className="v-th">Name</th>
                <th className="v-th">Questions</th>
                <th className="v-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBooks.map((book, index) => (
                <tr key={index}>
                  <td className="v-td">{book.bookNo}</td>
                  <td className="v-td">{book.calibre}</td>
                  <td className="v-td">{book.name}</td>
                  <td className="v-td">{book.questions}</td>
                  <td className="v-td">
                    <Link
                      to={`/view-books/${book.id}`}
                      style={{ textDecoration: "none" }}
                    >
                      <button className="v-actionButtonView">
                        <i className="bi bi-eye-fill"></i>
                      </button>
                    </Link>

                    <button className="v-actionButtonPurple">
                      <i className="bi bi-pencil-fill"></i>{" "}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AllBooks;
