import React from "react";
import { Link } from "react-router-dom";
import {
  FaRocket,
  FaSortAmountUp,
  FaQuestionCircle,
  FaRegClock,
  FaInfoCircle,
} from "react-icons/fa";

// TestInfoCard component
const TestInfoCard = ({ icon, label, value }) => {
  return (
    <div className="col-lg-3 col-md-4 col-sm-6 mb-3">
      {" "}
      {/* Changed mb-4 to mb-3 for less vertical space */}
      <div
        className="card border-0 shadow-sm rounded-lg d-flex align-items-center justify-content-between p-3" // Added justify-content-between
        style={{
          height: "90px",
          backgroundColor: "white",
          flexDirection: "row",
        }} // Changed height and set flex-direction to row
      >
        {/* Icon on the left */}
        <div
          className="d-flex align-items-center justify-content-center" // Removed mr-3
          style={{ minWidth: "40px" }} // Reduced minWidth for icon spacing
        >
          {icon}
        </div>

        {/* Text content on the right */}
        <div>
          <h6 className="mt-0 mb-0 text-dark font-weight-bold text-right">
            {label}
          </h6>{" "}
          {/* Changed h5 to h6 and added text-right */}
          <p className="text-muted text-sm mb-0 text-right">{value}</p>{" "}
          {/* Added text-right */}
        </div>
      </div>
    </div>
  );
};

// ViewAllTest component
const ViewAllTest = () => {
  const testData = [
    {
      id: 1,
      icon: <FaRocket color="#ff6b6b" size={24} />, // Reduced icon size
      label: "Speed",
      value: "Test Type",
    },
    {
      id: 2,
      icon: <FaSortAmountUp color="#f0b800" size={24} />, // Reduced icon size
      label: "Winner",
      value: "Calibre",
    },
    {
      id: 3,
      icon: <FaQuestionCircle color="#007bff" size={24} />, // Reduced icon size
      label: "180",
      value: "Questions",
    },
    {
      id: 4,
      icon: <FaRegClock color="#17a2b8" size={24} />, // Reduced icon size
      label: "5 mins",
      value: "Duration",
    },
    {
      id: 5,
      icon: <FaInfoCircle color="#5bc0de" size={24} />, // Reduced icon size
      label: "Non Editable",
      value: "Category",
    },
    {
      id: 6,
      icon: <FaRegClock color="#17a2b8" size={24} />, // Reduced icon size
      label: "5 mins",
      value: "Category",
    },
  ];

  return (
    <div className="container-fluid bg-light min-vh-100">
      {/* Navbar - Kept as is, as it's not the primary focus of the change */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom py-3">
        <div className="container">
          <Link to="/" className="navbar-brand text-primary font-weight-bold">
            Test Details
          </Link>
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
          {testData.map((item) => (
            <TestInfoCard
              key={item.id}
              icon={item.icon}
              label={item.label}
              value={item.value}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ViewAllTest;
