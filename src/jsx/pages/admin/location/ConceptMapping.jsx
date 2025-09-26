import React, { useState } from "react";

const ConceptMapping = () => {
  const [concepts, setConcepts] = useState({
    abacus: false,
    egrows: false,
    khushiSeekh: false,
    mathConcepts: false,
    vedicMaths: false,
  });

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setConcepts((prevConcepts) => ({
      ...prevConcepts,
      [name]: checked,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Selected Concepts:", concepts);
    alert("Form Submitted! Check console for values.");
  };

  return (
    <div className="concept-mapping-container">
      {/* Inline CSS styling */}
      <style>
        {`
          .concept-mapping-container {
            padding: 20px;
            background-color: #f9f9f9;
            min-height: 100vh; /* Ensure it takes full height */
          }

          .header-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 15px 20px;
            background-color: #fff;
            border-bottom: 1px solid #eee;
            border-radius: 8px 8px 0 0;
            margin-bottom: 20px; /* Space between header and content card */
          }

          .header-title {
            margin: 0;
            font-size: 1.5rem;
            color: #333;
          }

          .breadcrumb {
            font-size: 14px;
            color: #666;
            margin-bottom: 0px
          }

          .card {
            padding: 20px;
            border-radius: 8px;
            background-color: #fff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1); /* Optional: subtle shadow */
          }

          .form-group {
            margin-bottom: 20px;
          }

          .label {
            display: block;
            font-weight: bold;
            margin-bottom: 10px;
            color: #555;
          }

          .checkbox-group {
            display: flex;
            flex-wrap: wrap;
            gap: 15px; /* Increased gap for better spacing */
          }

          .checkbox-label {
            display: flex;
            align-items: center;
            font-size: 15px; /* Slightly larger font */
            cursor: pointer;
          }

          .checkbox-label input {
            margin-right: 8px;
            transform: scale(1.1); /* Slightly larger checkboxes */
          }

          .card-footer {
            margin-top: 30px; /* More space above buttons */
            text-align: right;
            padding-top: 20px;
            border-top: 1px solid #eee; /* Separator for footer */
          }

          .button {
            padding: 10px 22px; /* Adjusted padding */
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 15px;
            transition: background-color 0.2s ease;
          }

          .button-secondary {
            background-color: #7e4bf4;
            color: white;
            margin-right: 15px; /* Increased margin */
          }
          .button-secondary:hover {
            background-color: #6a3ddc;
          }

          .button-primary {
            background-color: #0d9e81;
            color: white;
          }
          .button-primary:hover {
            background-color: #0a846c;
          }
        `}
      </style>

      <div className="header-container">
        <h2 className="header-title">Concept Mappings</h2>
        <div className="breadcrumb">
          <span>Home</span> &gt; <span>Locations</span> &gt;{" "}
          <span>Concept Mappings</span>
        </div>
      </div>

      {/* Main content card */}
      <div className="card">
        <form onSubmit={handleSubmit}>
          <h4>Concept Mappings / AnnaNagar </h4>
          <div style={{ marginBottom: "1rem" }}></div>
          <div className="form-group">
            <div>
              <span style={{ color: "black" }}>Concepts</span>{" "}
              <span style={{ color: "red" }}>*</span>
            </div>
            <div style={{ marginBottom: "1rem" }}></div>

            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="abacus"
                  checked={concepts.abacus}
                  onChange={handleCheckboxChange}
                />
                ABACUS
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="egrows"
                  checked={concepts.egrows}
                  onChange={handleCheckboxChange}
                />
                eGROWS
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="khushiSeekh"
                  checked={concepts.khushiSeekh}
                  onChange={handleCheckboxChange}
                />
                KHUSHI SEEKH
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="mathConcepts"
                  checked={concepts.mathConcepts}
                  onChange={handleCheckboxChange}
                />
                MATH CONCEPTS
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="vedicMaths"
                  checked={concepts.vedicMaths}
                  onChange={handleCheckboxChange}
                />
                Vedic Maths
              </label>
            </div>
          </div>

          <div className="card-footer">
            <button
              type="button"
              className="button button-secondary"
              onClick={() => alert("Navigating to Locations")}
            >
              Locations
            </button>
            <button type="submit" className="button button-primary">
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConceptMapping;
