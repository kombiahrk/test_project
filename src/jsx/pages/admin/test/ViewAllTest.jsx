import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaRocket,
  FaSortAmountUp,
  FaQuestionCircle,
  FaRegClock,
  FaInfoCircle,
  FaEye,
  FaCalculator,
  FaVolumeUp,
} from "react-icons/fa";
import axios from "axios";
import { API_URLS } from "../../../constant/Constants";
import GoToTopButton from "../../../components/GoToTopButton";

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
        <div
          className="d-flex align-items-center justify-content-center"
          style={{ minWidth: "40px" }}
        >
          {icon}
        </div>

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
          API_URLS.VIEW_TEST,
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
  
  const sectionTitleMap = useMemo(() => {
    if (!testDetails) return {};

    const map = {};

    const expandRange = (rangeStr) => {
      if (!rangeStr || !rangeStr.includes("-")) return [];
      const [startChar, endChar] = rangeStr
        .split("-")
        .map((c) => c.trim().toUpperCase());
      if (!startChar || !endChar) return [];

      const start = startChar.charCodeAt(0);
      const end = endChar.charCodeAt(0);
      const result = [];
      for (let i = start; i <= end; i++) {
        result.push(String.fromCharCode(i));
      }
      return result;
    };

    const processCategory = (categoryString, title) => {
      if (
        !categoryString ||
        categoryString.trim().toUpperCase() === "N" ||
        categoryString.trim() === ""
      ) {
        return;
      }

      const parts = categoryString.split(",").map((p) => p.trim());
      parts.forEach((part) => {
        if (part.includes("-")) {
          const expanded = expandRange(part);
          expanded.forEach((letter) => {
            map[letter] = title;
          });
        } else if (part) {
          map[part.toUpperCase()] = title;
        }
      });
    };

    processCategory(testDetails.by_listening, "By Listening");
    processCategory(testDetails.by_seeing, "By Seeing");
    processCategory(testDetails.by_abacus, "By Abacus");

    return map;
  }, [testDetails]);
  // NEW CODE END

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
      label: testDetails.name.split("-")[1],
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

  if (testDetails.by_listening) {
    testInfoCards.push({
      id: 6,
      icon: <FaVolumeUp color="#28a745" size={24} />,
      label: testDetails.by_listening,
      value: "By Listening",
    });
  }
  if (testDetails.by_seeing) {
    testInfoCards.push({
      id: 7,
      icon: <FaEye color="#fd7e14" size={24} />,
      label: testDetails.by_seeing,
      value: "By Seeing",
    });
  }
  if (testDetails.by_abacus) {
    testInfoCards.push({
      id: 8,
      icon: <FaCalculator color="#6f42c1" size={24} />,
      label: testDetails.by_abacus,
      value: "By Abacus",
    });
  }

  return (
    <div
      className="container-fluid bg-lite min-vh-100"
      style={{ backgroundColor: "#f8f9fa" }}
    >
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom py-3">
        <div className="container">
          <span className="text-secondary" style={{ fontSize: "24px" }}>
            Test Details
          </span>
          <div className="ml-auto">
            <ol
              className="breadcrumb bg-white mb-0"
              style={{ fontSize: "15px" }}
            >
              <li className="breadcrumb-item">
                <Link to="/admin-dashboard" className="text-decoration-none">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link to="/get-all-test-data" className="text-decoration-none">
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

      <div className="container py-4">
        <div
          className="p-4"
          style={{
            backgroundColor: "#fff",
            borderRadius: "8px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Q & A : {testDetails.alias}</h4>
            <div>
              <Link to={"/get-all-test-data"}>
                <button
                  className="btn btn-outline-secondary btn-sm mr-2"
                  style={{ marginRight: "10px" }}
                >
                  <FaInfoCircle className="mr-1" /> Tests
                </button>
              </Link>
              <Link to={`/edit-test/${testDetails.id}`}>
                <button className="btn btn-primary btn-sm">
                  <i className="fas fa-edit mr-1"></i> Edit
                </button>
              </Link>
            </div>
          </div>

          <div className="d-flex flex-wrap mb-4">
            {quesIndexes.map((letter) => (
              <button
                key={letter}
                className={`btn ${
                  letter === "A" ? "btn-success" : "btn-primary"
                } mr-2 mb-2`}
                style={{
                  minWidth: "30px",
                  height: "30px",
                  padding: "0",
                  fontSize: "0.8rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#007bff",
                  borderColor: "#007bff",
                  marginRight: "8px",
                  marginBottom: "8px",
                }}
                onClick={() => scrollToSection(letter)}
              >
                {letter}
              </button>
            ))}
          </div>
          <hr style={{ borderColor: "grey", margin: "1rem 0 " }} />

          {Object.entries(questionsData).map(
            ([sectionLetter, sectionData], sectionIndex) => (
              <div
                key={sectionLetter}
                id={`section-${sectionLetter}`}
                className="mb-4"
              >
                {/* NEW CODE START: Display the section title */}
                {sectionTitleMap[sectionLetter] && (
                  <p
                    style={{
                      color: "white",
                      backgroundColor: "#29b6f6",
                      padding: "5px 10px",
                      borderRadius: "4px",
                      display: "inline-block",
                      margin: "0 0 20px 0",
                    }}
                  >
                    {sectionTitleMap[sectionLetter]}
                  </p>
                )}
                {/* NEW CODE END */}
                <div className="d-flex flex-wrap justify-content-start">
                  {" "}
                  {sectionData[0].map((header, colIndex) => (
                    <div
                      key={colIndex}
                      className="d-flex flex-column mb-3"
                      style={{ marginRight: "15px" }}
                    >
                      <div
                        className="d-flex align-items-center justify-content-center text-dark font-weight-bold border"
                        style={{
                          minWidth: "70px",
                          height: "35px",
                          fontSize: "0.9rem",
                          borderColor: "#dee2e6",
                          backgroundColor: "#f0f0f0",
                        }}
                      >
                        {header}
                      </div>

                      {sectionData.slice(1).map((row, rowIndex) => (
                        <div
                          key={rowIndex}
                          className={`d-flex align-items-center justify-content-center border p-2 ${
                            rowIndex === sectionData.length - 2
                              ? "bg-success text-white"
                              : ""
                          }`}
                          style={{
                            height: "35px",
                            minWidth: "70px",
                            fontSize: "0.9rem",
                            borderColor: "#dee2e6",
                            marginTop: "-1px",
                          }}
                        >
                          {row[colIndex]}{" "}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <hr style={{ borderColor: "grey", margin: "1.5rem 0" }} />
                <div style={{ marginBottom: "2rem" }}></div>
              </div>
            )
          )}
        </div>
      </div>
      <GoToTopButton />
    </div>
  );
};

export default ViewAllTest;
