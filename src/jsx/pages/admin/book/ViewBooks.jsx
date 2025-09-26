import React, { useState, useEffect } from "react";
import { TOKEN } from "../../../constant/Token";
import { API_URLS } from "../../../constant/Constants";

import {
  FaRocket,
  FaSortAmountUp,
  FaQuestionCircle,
  FaInfoCircle,
} from "react-icons/fa";
import axios from "axios";
import { useParams } from "react-router-dom";

const ViewBooks = () => {
  const [bookData, setBookData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { book_id } = useParams();
  const [qaFilters, setQaFilters] = useState([]);

  const fetchBookData = async () => {
    try {
      const response = await axios.post(
        API_URLS.VIEW_ALL_BOOKS,
        { book_id: book_id },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${TOKEN}`,
          },
        }
      );
      if (response.data.status) {
        setBookData(response.data.data);
        const filters = Object.keys(response.data.data.questions || {});
        setQaFilters(filters);
        setLoading(false);
      } else {
        console.error("API returned status false:", response.data.message);
        setLoading(false);
        setBookData(null);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
      setBookData(null);
    }
  };

  useEffect(() => {
    if (book_id && TOKEN) {
      fetchBookData();
    }
  }, [book_id]);

  if (loading) {
    return <div>Loading...</div>;
  }

  const renderSection = (sectionData, sectionKey, title) => {
    const sectionPrefix = sectionKey
      .replace("questions_", "")
      .replace(/_/g, " ");

    const columnHeaders = Object.keys(sectionData.answers);

    return (
      <div key={sectionKey} className="vt-mb-4">
        <div className="vt-abacusHeading">{title}</div>

        <div className="vt-dataGridRow">
          {columnHeaders.map((header, colIndex) => (
            <div key={colIndex} className="vt-dataGridColumn">
              {/* Column header */}
              <div className="vt-dataGridCellHeader">
                {`${sectionPrefix}-${header}`}
              </div>

              {/* Numbers inside column */}
              {sectionData.questions[header].map((num, rowIndex) => (
                <div key={rowIndex} className="vt-dataGridCell">
                  {num}
                </div>
              ))}

              {/* Grey sum row */}
              <div className="vt-dataGridCell vt-dataGridCellSum" style={{background:"gray"}}>
                {sectionData.answers[header]}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const { name, questions } = bookData;

  return (
    <div className="vt-container">
      {/* Header */}
      <div className="vt-headerContainer">
        <div className="vt-header">
          <h4 className="vt-bookheaderTitle">Book Details</h4>
          <div className="vt-breadcrumbs">
            <span className="vt-breadcrumbItem">Home</span>
            <span className="vt-breadcrumbSeparator">&gt;</span>
            <span className="vt-breadcrumbItem">Books</span>
            <span className="vt-breadcrumbSeparator">&gt;</span>
            <span className="vt-breadcrumbItem">Book Details</span>
          </div>
        </div>
      </div>

      {/* Top Cards */}
      <div className="vt-cardContainer">
        <div className="vt-card vt-firstCard">
          <div className="vt-cardContent">
            <span className="vt-cardIcon">
              <FaRocket color="#ff6b6b" size={30} />
            </span>
            <div>
              <h4 className="vt-cardTitle">{name}</h4>
              <p className="vt-cardDescription">Name</p>
            </div>
          </div>
        </div>
        <div className="vt-card vt-otherCards">
          <div className="vt-cardContent">
            <span className="vt-cardIcon">
              <FaSortAmountUp color="#007bff" size={30} />
            </span>
            <div>
              <h4 className="vt-cardTitle">Nimble</h4>
              <p className="vt-cardDescription">Calibre</p>
            </div>
          </div>
        </div>
        <div className="vt-card vt-otherCards">
          <div className="vt-cardContent">
            <span className="vt-cardIcon">
              <FaQuestionCircle color="#28a745" size={30} />
            </span>
            <div>
              <h4 className="vt-cardTitle">50</h4>
              <p className="vt-cardDescription">Questions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Q & A Section */}
      <div className="vt-mainContentArea">
        <div className="vt-qaSection">
          <div className="vt-qaHeader">
            <h4 className="vt-qaTitle">Q & A : Assessment</h4>
            <div className="vt-qaActions">
              <button className="vt-qaActionButton vt-testsButton">
                <FaInfoCircle className="vt-qaActionIcon" /> Tests
              </button>
              <button className="vt-qaActionButton vt-editButton">
                <span className="vt-qaActionIcon">✏️</span> Edit
              </button>
            </div>
          </div>
          <div className="vt-qaFilters">
            {qaFilters.map((filter, i) => (
              <button
                key={i}
                className={`vt-qaFilterButton ${
                  i === 0 ? "vt-qaFilterButtonActive" : ""
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Render question tables */}
        {Object.keys(questions).map((sectionKey) =>
          renderSection(
            questions[sectionKey],
            sectionKey,
            questions[sectionKey].title
          )
        )}
      </div>
    </div>
  );
};

export default ViewBooks;
