import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaRocket,
  FaSortAmountUp,
  FaQuestionCircle,
  FaRegClock,
  FaInfoCircle,
  FaMicrophone, // Icon for listening
  FaEye, // Icon for seeing
  FaCalculator, // Icon for abacus
  FaVolumeUp,
} from "react-icons/fa";
import axios from "axios";

// TestInfoCard component (from your original code)
const TestInfoCard = ({ icon, label, value }) => {
  return (
    <div className="col-lg-3 col-md-4 col-sm-6 mb-3">
      <div
        className="card border-0 shadow-lg rounded-lg d-flex align-items-center justify-content-between p-3"
        style={{
          height: "90px",
          backgroundColor: "white",
          flexDirection: "row",
          boxShadow: "0 8px 16px rgba(0, 0, 0, 0.1)",
        }}
      >
        {/* Icon on the left */}
        <div
          className="d-flex align-items-center justify-content-center"
          style={{ minWidth: "40px" }}
        >
          {icon}
        </div>

        {/* Text content on the right */}
        <div>
          <h6
            className="mt-0 mb-0 text-dark font-weight-bold text-right"
            style={{ fontSize: "1.25rem" }}
          >
            {label}
          </h6>
          <p
            className="text-muted text-sm mb-0 text-right"
            style={{ fontSize: "1.1rem" }}
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );
};

// ViewAllTest component
const ViewAllTest = () => {
  const { id } = useParams();
  const [testDetails, setTestDetails] = useState(null);
  const [questionsData, setQuestionsData] = useState({});
  const [quesIndexes, setQuesIndexes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
    const fetchTestData = async () => {
      try {
        setLoading(true);
        const response = await axios.post(
          "https://darkviolet-sardine-199164.hostingersite.com/api/view-test",
          { id: id },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("API Response:", response.data);

        if (response.data.status) {
          const { test, questions, ques_indexes } = response.data.data;
          setTestDetails(test);
          setQuesIndexes(ques_indexes);

          const processedQuestions = {};
          if (questions && ques_indexes) {
            ques_indexes.forEach((letter, index) => {
              if (questions[index]) {
                const sectionData = questions[index].slice(1);

                console.log(`Section Data for ${letter}:`, sectionData);

                const transformedSection = [];
                const numRowsOriginal = sectionData.length;
                const numColumnsOriginal = sectionData[0]
                  ? sectionData[0].length
                  : 0;
                console.log(
                  `Rows: ${numRowsOriginal}, Columns: ${numColumnsOriginal}`
                );

                const columnHeaders = [];
                for (let i = 0; i < numRowsOriginal; i++) {
                  columnHeaders.push(`${letter}-${i + 1}`);
                }
                transformedSection.push(columnHeaders);
                for (
                  let colIndex = 0;
                  colIndex < numColumnsOriginal;
                  colIndex++
                ) {
                  const newRow = [];
                  for (
                    let rowIndex = 0;
                    rowIndex < numRowsOriginal;
                    rowIndex++
                  ) {
                    newRow.push(sectionData[rowIndex][colIndex]);
                  }
                  transformedSection.push(newRow);
                }
                processedQuestions[letter] = transformedSection;
              }
            });
          }

          setQuestionsData(processedQuestions);
        } else {
          setError(response.data.message || "Failed to retrieve test data.");
        }
      } catch (err) {
        console.error("Error fetching test data:", err);
        setError("Error fetching test data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTestData();
  }, [id, token]);

  const scrollToSection = (sectionLetter) => {
    const offset = 80;

    const section = document.getElementById(`section-${sectionLetter}`);
    if (section) {
      const elementPosition =
        section.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="sr-only">Loading...</span>
        </div>
        <p className="mt-2">Loading test details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5 text-center text-danger">
        <p>{error}</p>
      </div>
    );
  }

  if (!testDetails) {
    return (
      <div className="container py-5 text-center text-warning">
        <p>No test details found.</p>
      </div>
    );
  }

  // Prepare testData for TestInfoCard component
  const testInfoCards = [
    {
      id: 1,
      icon: <FaRocket color="#ff6b6b" size={24} />,
      label: testDetails.type,
      value: "Test Type",
    },
    {
      id: 2,
      icon: <FaSortAmountUp color="#f0b800" size={24} />,
      label: testDetails.name.split("-")[1], // This line extracts 'Adroit' from 'Speed-Adroit-Test2'
      value: "Calibre",
    },
    {
      id: 3,
      icon: <FaQuestionCircle color="#007bff" size={24} />,
      label: testDetails.total_questions || "N/A",
      value: "Questions",
    },
    {
      id: 4,
      icon: <FaRegClock color="#17a2b8" size={24} />,
      label: `${testDetails.duration} mins`,
      value: "Duration",
    },
    {
      id: 5,
      icon: <FaInfoCircle color="#5bc0de" size={24} />,
      label:
        testDetails.action === "non-editable" ? "Non Editable" : "Editable",
      value: "Category",
    },
  ];

  // Dynamically add "Question by" cards based on testDetails content
  if (testDetails.by_listening) {
    testInfoCards.push({
      id: 6,
      icon: <FaVolumeUp color="#28a745" size={24} />, // Green for listening
      label: testDetails.by_listening,
      value: "By Listening",
    });
  }
  if (testDetails.by_seeing) {
    testInfoCards.push({
      id: 7,
      icon: <FaEye color="#fd7e14" size={24} />, // Orange for seeing
      label: testDetails.by_seeing,
      value: "By Seeing",
    });
  }
  if (testDetails.by_abacus) {
    testInfoCards.push({
      id: 8,
      icon: <FaCalculator color="#6f42c1" size={24} />, // Purple for abacus
      label: testDetails.by_abacus,
      value: "By Abacus",
    });
  }

  return (
    <div
      className="container-fluid bg-lite min-vh-100"
      style={{ backgroundColor: "#f8f9fa" }}
    >
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom py-3">
        <div className="container">
          <span className="text-secondary" style={{ fontSize: "24px" }}>
            Test Details
          </span>
          <div className="ml-auto">
            <ol className="breadcrumb bg-white mb-0">
              <li className="breadcrumb-item">
                <Link to="#" className="text-decoration-none">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="#" className="text-decoration-none">
                  Tests
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                View All Tests
              </li>
            </ol>
          </div>
        </div>
      </nav>

      {/* Test Cards Section */}
      <div className="container py-4">
        <div className="row">
          {testInfoCards.map((item) => (
            <TestInfoCard
              key={item.id}
              icon={item.icon}
              label={item.label}
              value={item.value}
            />
          ))}
        </div>
      </div>

      {/* Q&A Section */}
      <div className="container py-4">
        <div
          className="p-4"
          style={{
            backgroundColor: "#fff",
            borderRadius: "8px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          }}
        >
          {/* Q&A : Test1 Header with Buttons */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Q & A : {testDetails.alias}</h4>
            <div>
              <button
                className="btn btn-outline-secondary btn-sm mr-2"
                style={{ marginRight: "10px" }}
              >
                <FaInfoCircle className="mr-1" /> Tests
              </button>
              <Link to={`/edit-test/${testDetails.id}`}>
                <button className="btn btn-primary btn-sm">
                  <i className="fas fa-edit mr-1"></i> Edit
                </button>
              </Link>
            </div>
          </div>
          {/* Letter Buttons for Q&A */}
          <div className="d-flex flex-wrap mb-4">
            {quesIndexes.map((letter) => (
              <button
                key={letter}
                className={`btn ${
                  letter === "A" ? "btn-success" : "btn-primary"
                } mr-2 mb-2`}
                style={{
                  minWidth: "30px", // Reduced width
                  height: "30px", // Reduced height
                  padding: "0",
                  fontSize: "0.8rem", // Slightly smaller font
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#007bff",
                  borderColor: "#007bff",
                  marginRight: "8px", // Added more space between buttons
                  marginBottom: "8px", // Added more space between rows
                }}
                onClick={() => scrollToSection(letter)} // Add the click handler
              >
                {letter}
              </button>
            ))}
          </div>
          <hr style={{ borderColor: "grey", margin: "1rem 0 " }} />
          {/* Q&A Tables - MODIFIED SECTION FOR VERTICAL DISPLAY WITH HEADERS */}
          {Object.entries(questionsData).map(
            ([sectionLetter, sectionData], sectionIndex) => (
              <div
                key={sectionLetter}
                id={`section-${sectionLetter}`} // Adding unique ID based on the section letter
                className="mb-4"
              >
                <div className="d-flex flex-wrap justify-content-start">
                  {" "}
                  {/* Use flex-wrap and justify-content-start */}
                  {sectionData[0].map(
                    (
                      header,
                      colIndex // Iterate through the column headers (e.g., A-1, A-2)
                    ) => (
                      <div
                        key={colIndex}
                        className="d-flex flex-column mb-3" // Make each 'A-X' a flex column
                        style={{ marginRight: "15px" }} // Space between 'A-X' containers
                      >
                        {/* Header (e.g., A-1) */}
                        <div
                          className="d-flex align-items-center justify-content-center text-dark font-weight-bold border"
                          style={{
                            minWidth: "70px", // Adjust width as needed
                            height: "35px",
                            fontSize: "0.9rem",
                            borderColor: "#dee2e6",
                            backgroundColor: "#f0f0f0", // Light background for headers
                          }}
                        >
                          {header}
                        </div>
                        {/* Data for this specific A-X */}
                        {sectionData.slice(1).map((row, rowIndex) => (
                          <div
                            key={rowIndex}
                            className={`d-flex align-items-center justify-content-center border p-2 ${
                              rowIndex === sectionData.length - 2 // This is for the last row (sums)
                                ? "bg-success text-white"
                                : ""
                            }`}
                            style={{
                              height: "35px",
                              minWidth: "70px", // Match header width
                              fontSize: "0.9rem",
                              borderColor: "#dee2e6",
                              marginTop: "-1px", // Overlap borders slightly for continuous look
                            }}
                          >
                            {row[colIndex]}{" "}
                            {/* Access the cell value for the current A-X */}
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
                <hr style={{ borderColor: "grey", margin: "1.5rem 0" }} />
                <div style={{ marginBottom: "2rem" }}></div> {/* Extra space */}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewAllTest;
