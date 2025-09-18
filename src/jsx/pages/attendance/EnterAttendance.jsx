import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const EnterAttendance = () => {
  const [dateOfBirth, setDateOfBirth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState("Tuesday");

  const handleDateChange = (date) => {
    setDateOfBirth(date);
  };

  const handleDayChange = (e) => {
    setSelectedDay(e.target.value);
  };

  return (
    <div className="container mt-4">
      {/* Header and Breadcrumbs */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1>Enter Attendance</h1>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <a href="#">Home</a>
            </li>
            <li className="breadcrumb-item">
              <a href="#">Enter Attendance</a>
            </li>
          </ol>
        </nav>
      </div>

      {/* Filter Section */}
      <div className="card mb-4 filter-container">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-2">
              <label className="form-label mb-1">Date</label>
              <DatePicker
                selected={dateOfBirth}
                onChange={handleDateChange}
                className="form-control"
                dateFormat="dd-MM-yyyy"
              />
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">Day</label>
              <select
                className="form-select"
                value={selectedDay}
                onChange={handleDayChange}
              >
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label mb-1">All Location</label>
              <select className="form-select">
                <option value="All">All Location</option>
                <option value="Madambakkam">Madambakkam</option>
                <option value="BLR-ADONAI">BLR-ADONAI</option>
                <option value="PREJANS">PREJANS</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">All Concepts</label>
              <select className="form-select">
                <option value="All">All</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">All Staff</label>
              <select className="form-select">
                <option value="All">All</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label mb-1">All Days</label>
              <select className="form-select">
                <option value="All">All Days</option>
                <option value="Sun">Sun</option>
                <option value="Mon">Mon</option>
                <option value="Tue">Tue</option>
                <option value="Wed">Wed</option>
                <option value="Thur">Thur</option>
                <option value="Fri">Fri</option>
                <option value="Sat">Sat</option>
              </select>
            </div>
            <div className="col-md-3">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search table"
                />
                <button className="btn btn-info">Search</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="card table-container mb-4">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-striped table-hover border">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Roll Number</th>
                  <th>Name</th>
                  <th>Calibre</th>
                  <th>Present</th>
                  <th>Hours</th>
                  <th>Time</th>
                  <th>HW</th>
                  <th>Score</th>
                  <th>Adjust Score</th>
                </tr>
              </thead>
              <tbody>
                {/* Example Empty Row */}
                <tr>
                  <td colSpan="10" className="text-center text-muted py-4">
                    Please select the date, location, and concept
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="d-flex justify-content-end">
        <button className="btn btn-success">Save</button>
      </div>
    </div>
  );
};

export default EnterAttendance;
