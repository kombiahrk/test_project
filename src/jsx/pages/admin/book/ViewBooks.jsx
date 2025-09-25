import React, { useState, useEffect, useMemo } from "react";
import {
  FaRocket,
  FaSortAmountUp,
  FaQuestionCircle,
  FaInfoCircle,
} from "react-icons/fa"; // Import icons
import axios from "axios";
import { useParams } from "react-router-dom"; // Import useParams

const ViewBooks = () => {
  const [bookData, setBookData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { book_id } = useParams(); // Get the book_id from the URL
  const [transformedQuestions, setTransformedQuestions] = useState({});
  const [activeFilter, setActiveFilter] = useState("");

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

  // Dynamically generate qaFilters based on the questions data
  const [qaFilters, setQaFilters] = useState([]);

  // Fetch the book data dynamically from the API
  const fetchBookData = async () => {
    try {
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/view-book",
        { book_id: book_id },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.status) {
        setBookData(response.data.data);
        const filters = Object.keys(response.data.data.questions || {}); // Handle if questions is null
        setQaFilters(filters);
        setLoading(false);
      } else {
        console.error("API returned status false:", response.data.message);
        // You might want to display a user-friendly error message here
        setLoading(false);
        setBookData(null); // Explicitly set to null or an empty default
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      // Display an error message to the user
      setLoading(false);
      setBookData(null); // Explicitly set to null or an empty default
    }
  };

  useEffect(() => {
    if (book_id && token) {
      fetchBookData(); // Fetch book data based on the book_id
    }
  }, [book_id, token]);

  if (loading) {
    return <div>Loading...</div>;
  }

  const renderSection = (sectionData, sectionKey, title) => {
    const sectionPrefix = sectionKey
      .replace("questions_", "")
      .replace(/_/g, " ");

    // Dynamically generate column headers (use map to align horizontally)
    const columnHeaders = sectionData[0].map((header, colIndex) => {
      return `${sectionPrefix}-${header}`;
    });

    return (
      <div key={sectionKey} className="mb-4">
        <div style={styles.abacusHeading}>{title}</div>
        <div style={styles.dataGridRow}>
          {columnHeaders.map((header, colIndex) => (
            <div key={colIndex} style={styles.dataGridColumn}>
              <div
                style={{
                  ...styles.dataGridCellHeader,
                  ...(colIndex === 0 ? styles.dataGridCellHeaderLeft : {}),
                }}
              >
                {header}
              </div>
              {/* Render the data horizontally */}
              {sectionData.slice(1).map((row, rowIndex) => (
                <div
                  key={rowIndex}
                  style={{
                    ...styles.dataGridCell,
                    ...(row[colIndex] === "x" ? styles.dataGridCellX : {}),
                    ...(rowIndex === sectionData.length - 2
                      ? styles.dataGridCellSum
                      : {}),
                    backgroundColor:
                      rowIndex === sectionData.length - 2 ? "#4CAF50" : "#fff",
                    color:
                      rowIndex === sectionData.length - 2 ? "#fff" : "#333",
                  }}
                >
                  {row[colIndex]}
                </div>
              ))}
            </div>
          ))}
        </div>
        <hr style={{ borderColor: "grey", margin: "1.5rem 0" }} />
        <div style={{ marginBottom: "2rem" }}></div>
      </div>
    );
  };

  // Extract the necessary details from the API response
  const { name, questions } = bookData;

  return (
    <div style={styles.container}>
      <div style={styles.headerContainer}>
        <div style={styles.header}>
          <h4 style={styles.bookheaderTitle}>Book Details</h4>
          <div style={styles.breadcrumbs}>
            <span style={styles.breadcrumbItem}>Home</span>
            <span style={styles.breadcrumbSeparator}>&gt;</span>
            <span style={styles.breadcrumbItem}>Books</span>
            <span style={styles.breadcrumbSeparator}>&gt;</span>
            <span style={styles.breadcrumbItem}>Book Details</span>
          </div>
        </div>
      </div>

      <div style={styles.cardContainer}>
        <div style={{ ...styles.card, ...styles.firstCard }}>
          <div style={styles.cardContent}>
            <span style={styles.cardIcon}>
              <FaRocket color="#ff6b6b" size={30} />
            </span>
            <div>
              <h4 style={styles.cardTitle}>{name}</h4>
              <p style={styles.cardDescription}>Name</p>
            </div>
          </div>
        </div>
        <div style={{ ...styles.card, ...styles.otherCards }}>
          <div style={styles.cardContent}>
            <span style={styles.cardIcon}>
              <FaSortAmountUp color="#007bff" size={30} />
            </span>
            <div>
              <h4 style={styles.cardTitle}>Nimble</h4>
              <p style={styles.cardDescription}>Calibre</p>
            </div>
          </div>
        </div>
        <div style={{ ...styles.card, ...styles.otherCards }}>
          <div style={styles.cardContent}>
            <span style={styles.cardIcon}>
              <FaQuestionCircle color="#28a745" size={30} />
            </span>
            <div>
              <h4 style={styles.cardTitle}>50</h4>
              <p style={styles.cardDescription}>Questions</p>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.mainContentArea}>
        <div style={styles.qaSection}>
          <div style={styles.qaHeader}>
            <h4 style={styles.qaTitle}>Q & A : Test1</h4>
            <div style={styles.qaActions}>
              <button
                style={{ ...styles.qaActionButton, ...styles.testsButton }}
              >
                <FaInfoCircle style={styles.qaActionIcon} /> Tests
              </button>
              <button
                style={{ ...styles.qaActionButton, ...styles.editButton }}
              >
                <span style={styles.qaActionIcon}>✏️</span> Edit
              </button>
            </div>
          </div>
          <div style={styles.qaFilters}>
            {qaFilters.map((filter) => (
              <button
                key={filter}
                style={{
                  ...styles.qaFilterButton,
                  ...(filter === "A" && styles.qaFilterButtonActive),
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Render sections dynamically */}
        {Object.keys(questions).map((sectionKey) =>
          renderSection(
            [
              Object.keys(questions[sectionKey].answers),
              ...Object.values(questions[sectionKey].questions),
              Object.values(questions[sectionKey].answers),
            ],
            sectionKey,
            questions[sectionKey].title
          )
        )}
      </div>
    </div>
  );
};
const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f5f7fa",
    minHeight: "100vh",
    padding: "18px",
  },
  headerContainer: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
    marginBottom: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bookheaderTitle: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#007bff",
  },
  breadcrumbs: {
    fontSize: "14px",
    color: "#777",
  },
  breadcrumbItem: {
    margin: "0 5px",
  },
  breadcrumbSeparator: {
    color: "#ccc",
  },
  cardContainer: {
    display: "flex",
    gap: "20px",
    marginBottom: "30px",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.08)",
    padding: "20px",
    alignItems: "center",
  },
  firstCard: {
    flex: 2,
  },
  otherCards: {
    flex: 1,
  },
  cardIcon: {
    fontSize: "30px",
    marginRight: "15px",
  },
  cardContent: {
    display: "flex",
    alignItems: "center",
    flexGrow: 1,
  },
  cardTitle: {
    fontSize: "20px",
    fontWeight: "bold",
    marginBottom: "5px",
    color: "#333",
  },
  cardDescription: {
    fontSize: "18px",
    color: "#666",
    marginTop: "0",
    marginBottom: "0",
  },
  mainContentArea: {
    backgroundColor: "#fff",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.08)",
    padding: "20px",
    marginBottom: "30px",
  },
  qaSection: {
    paddingBottom: "20px",
  },
  qaHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  qaTitle: {
    fontSize: "20px",
    fontWeight: "bold",
    color: "#333",
  },
  qaActions: {
    display: "flex",
    gap: "10px",
  },
  qaActionButton: {
    border: "1px solid #ced4da",
    borderRadius: "5px",
    padding: "8px 15px",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  testsButton: {
    backgroundColor: "#e9ecef",
    color: "#495057",
    borderColor: "#e9ecef",
  },
  editButton: {
    backgroundColor: "#8a2be2", // Purple color
    color: "#fff",
    borderColor: "#8a2be2",
  },
  qaActionIcon: {
    fontSize: "16px",
  },
  qaFilters: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "20px",
  },
  qaFilterButton: {
    backgroundColor: "#007bff", // Default blue for inactive
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    padding: "8px 12px",
    minWidth: "35px",
    height: "35px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    cursor: "pointer",
  },
  qaFilterButtonActive: {
    backgroundColor: "#007bff",
    borderColor: "#007bff",
  },

  dataGridRow: {
    display: "flex",
    flexWrap: "nowrap",
    marginBottom: "10px",
    overflowX: "auto",
    paddingBottom: "10px",
  },
  dataGridColumn: {
    display: "flex",
    flexDirection: "column",
    minWidth: "70px",
    marginRight: "5px",
  },
  dataGridCellHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "35px",
    backgroundColor: "#e9ecef",
    color: "#333",
    fontWeight: "bold",
    fontSize: "0.9rem",
    border: "1px solid #dee2e6",
    borderBottom: "none",
  },
  dataGridCellHeaderLeft: {
    justifyContent: "flex-start",
    paddingLeft: "10px",
  },
  dataGridCell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "35px",
    backgroundColor: "#fff",
    color: "#333",
    fontSize: "0.9rem",
    border: "1px solid #dee2e6",
    borderTop: "none",
    marginTop: "-1px",
  },
  dataGridCellX: {
    color: "#6c757d",
    fontWeight: "bold",
  },
  dataGridCellSum: {
    fontWeight: "bold",
    height: "35px",
  },
  abacusHeading: {
    fontSize: "1rem",
    fontWeight: "bold",
    color: "#333",
    marginBottom: "10px",
    paddingLeft: "5px", // Align with the start of the grid
  },
};

export default ViewBooks;
