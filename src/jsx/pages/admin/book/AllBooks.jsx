import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { API_URLS } from "../../../constant/Constants";

const AllBooks = () => {
  const [books, setBooks] = useState([]); // Initialize as empty array
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true); // State for loading status
  const [error, setError] = useState(null); // State for error messages
  const token = useMemo(() => {
    const tokenDetailsString = localStorage.getItem("userDetails");
    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        return tokenDetails ? tokenDetails.idToken : null;
      } catch (e) {
        console.error("Error parsing userDetails from localStorage", e);
        return null;
      }
    }
    return null;
  }, []);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch(API_URLS.GET_ALL_BOOKS, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Check if the response is OK
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Parse the response to JSON
        const result = await response.json();

        // Check if data is correct
        if (result.status && Array.isArray(result.data)) {
          const formattedBooks = result.data.map((item) => ({
            bookNo: item.book_no, // Map to bookNo
            calibre: item.level_name, // Map to calibre
            name: item.name, // Map to name
            questions: item.total_questions || 0, // Map to questions (if available)
            id: item.id, // Assuming each book has a unique ID for routing
          }));

          setBooks(formattedBooks); // Set the state with fetched books
        } else {
          setError("API response data format is incorrect.");
        }
      } catch (e) {
        console.error("Failed to fetch books:", e);
        setError("Failed to load books. Please try again later.");
      } finally {
        setLoading(false); // Set loading to false after fetch completes
      }
    };

    fetchBooks(); // Call the fetchBooks function
  }, [token]); // Add token to dependency array to re-fetch if token changes

  // Filter books based on search term
  const filteredBooks = books.filter((book) =>
    book.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Loading state
  if (loading) {
    return <div style={styles.container}>Loading books...</div>;
  }

  // Error state
  if (error) {
    return (
      <div style={styles.container}>
        <p style={{ color: "red" }}>Error: {error}</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Top Navigation */}
      <div style={styles.topNav}>
        <div style={styles.topNavLeft}>
          <h2 style={styles.pageTitle}>Books</h2>
        </div>
        <div style={styles.topNavRight}>
          <span style={styles.breadcrumbItem}>Home</span>
          <span style={styles.breadcrumbSeparator}>&gt;</span>
          <span style={styles.breadcrumbItem}>Books</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={styles.mainContent}>
        <div style={styles.allBooksHeader}>
          <h3 style={styles.allBooksTitle}>All Books</h3>
          <div style={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search"
              style={styles.searchInput}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Link to="/create-book" style={{ textDecoration: "none" }}>
            <button style={styles.createButton}>
              <span style={styles.createButtonIcon}>+</span> Create
            </button>
          </Link>
        </div>

        {/* Books Table */}
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Book No</th>
                <th style={styles.th}>Calibre</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Questions</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBooks.map((book, index) => (
                <tr key={index} style={styles.tr}>
                  <td style={styles.td}>{book.bookNo}</td>
                  <td style={styles.td}>{book.calibre}</td>
                  <td style={styles.td}>{book.name}</td>
                  <td style={styles.td}>{book.questions}</td>
                  <td style={styles.td}>
                    <Link
                      to={`/view-books/${book.id}`}
                      style={{ textDecoration: "none" }}
                    >
                      <button style={styles.actionButtonView}>
                        <i className="bi bi-eye-fill"></i>
                      </button>
                    </Link>

                    <button style={styles.actionButtonPurple}>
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

// CSS styles as a JavaScript object
const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f8f9fa",
    minHeight: "100vh",
    padding: "20px",
  },
  topNav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: "10px 20px",
    borderRadius: "5px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    marginBottom: "20px",
  },
  topNavLeft: {},
  pageTitle: {
    margin: 0,
    fontSize: "24px",
    color: "#343a40",
  },
  topNavRight: {
    fontSize: "14px",
    color: "#6c757d",
  },
  breadcrumbItem: {},
  breadcrumbSeparator: {
    margin: "0 5px",
  },
  mainContent: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "5px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  allBooksHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  allBooksTitle: {
    margin: 0,
    fontSize: "20px",
    color: "#343a40",
  },
  searchContainer: {
    flexGrow: 1,
    margin: "0 20px",
    maxWidth: "300px", // Limit search input width
  },
  searchInput: {
    width: "100%",
    padding: "8px 12px",
    border: "1px solid #ced4da",
    borderRadius: "4px",
    fontSize: "14px",
  },
  createButton: {
    backgroundColor: "#28a745", // Green color
    color: "#fff",
    border: "none",
    padding: "8px 15px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
  },
  createButtonIcon: {
    fontSize: "18px",
    marginRight: "5px",
  },
  tableContainer: {
    overflowX: "auto", // For responsive tables
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginBottom: "10px",
  },
  th: {
    backgroundColor: "#f2f2f2",
    textAlign: "left",
    padding: "12px 15px",
    borderBottom: "1px solid #dee2e6",
    fontWeight: "bold",
    color: "#495057",
  },
  td: {
    padding: "12px 15px",
    borderBottom: "1px solid #dee2e6",
    verticalAlign: "middle",
    color: "#495057",
  },
  tr: {},
  actionButtonView: {
    // New style for the view button
    backgroundColor: "#007bff", // Blue color
    color: "#fff",
    border: "none",
    padding: "6px 10px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
    marginRight: "5px",
    display: "inline-flex", // To align icon and text
    alignItems: "center",
  },
  actionButtonPurple: {
    backgroundColor: "#6f42c1", // Purple color
    color: "#fff",
    border: "none",
    padding: "6px 10px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
    display: "inline-flex", // To align icon and text
    alignItems: "center",
  },
};

export default AllBooks;
