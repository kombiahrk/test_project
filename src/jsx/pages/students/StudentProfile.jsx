// src/jsx/pages/students/StudentProfile.jsx
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Get token from localStorage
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
    const fetchProfile = async () => {
      if (!token) {
        setError("Authorization token not found. Please log in.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-profile-details",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.status) {
          setProfile(response.data.data.user);
        } else {
          throw new Error(response.data.message || "Failed to fetch profile");
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  if (loading) return <div className="text-center py-5">Loading profile...</div>;
  if (error) return <div className="text-danger text-center">Error: {error}</div>;

  return (
    <>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Profile</h4>
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item"><a href="/">Home</a></li>
            <li className="breadcrumb-item active" aria-current="page">Profile</li>
          </ol>
        </nav>
      </div>

      {/* Profile Card */}
      <div className="card p-4 shadow-sm" style={{fontSize: "18px" , marginTop: "30px"}} >
        <h4 className="text-center my-5" style={{ fontSize: "25px" }}>
          {profile.name}
        </h4>

        {/* Row 1 */}
        <div className="row mb-4 fs-5" style={{fontSize: "18px" , marginTop: "30px"}} >
          <div className="col-md-3"><strong>User ID:</strong><br />{profile.user_id}</div>
          <div className="col-md-3"><strong>Roll Number:</strong><br />{profile.roll_no}</div>
          <div className="col-md-3"><strong>Date of Joining:</strong><br />{profile.doj}</div>
          <div className="col-md-3"><strong>Email:</strong><br />{profile.email || "-"}</div>
        </div>

        {/* Row 2 */}
        <div className="row mb-4 fs-5" style={{fontSize: "18px" , marginTop: "40px"}} >
          <div className="col-md-3"><strong>Location:</strong><br />{profile.location}</div>
          <div className="col-md-3">
            <strong>Calibre:</strong><br />
            {profile.level ? (
              <span className="badge bg-info text-dark">{profile.level}</span>
            ) : "-"}
          </div >
          <div className="col-md-3"><strong>Father's Name:</strong><br />{profile.father_name || "-"}</div>
          <div className="col-md-3"><strong>Sex:</strong><br />{profile.sex}</div>
        </div>

        {/* Row 3 */}
        <div className="row mb-4 fs-5" style={{fontSize: "18px" , marginTop: "40px"}} >
          <div className="col-md-3"><strong>Date of Birth:</strong><br />{profile.dob}</div>
          <div className="col-md-3"><strong>Contact:</strong><br />{profile.contact_1 || "-"}</div>
          <div className="col-md-3"><strong>Whatsapp:</strong><br />{profile.contact_2 || "-"}</div>
        </div>

        {/* Row 4 */}
        <div className="row mb-4 fs-5" style={{fontSize: "18px" , marginTop: "40px"}} >
          <div className="col-md-6"><strong>Slot 1:</strong><br />{profile.slot_1 || "-"}</div>
          <div className="col-md-6"><strong>Slot 2:</strong><br />{profile.slot_2 || "-"}</div>
        </div>

        {/* Address */}
        <div className="row mb-4 fs-5"style={{fontSize: "18px" , marginTop: "40px"}} >
          <div className="col-md-12"><strong>Address:</strong><br />{profile.address || "-"}</div>
        </div>

        {/* Assigned Tests */}
        <div className="mb-4 fs-5" style={{fontSize: "18px" , marginTop: "40px"}} >
          <strong>Assigned Tests:</strong><br />
          {profile.allowed_tests &&
            profile.allowed_tests.split(",").map((test, i) => (
              <span
                key={i}
                className="badge  me-2 mb-2"
                style={{ fontSize: "13px" , backgroundColor: "#1b68dbff" }}
              >
                {test.trim()}
              </span>
            ))}
        </div>

        {/* Change Password Button
        <div className="text-center" style={{fontSize: "18px" , marginTop: "30px"}} >
          <button
            className="btn text-white"
            style={{
              backgroundColor: "#5333aa",
              borderRadius: "15px",
              marginTop: "20px",
              fontSize: "12px",
            }}
          >
            <i className="bi bi-key-fill"></i> Change Password
          </button>
        </div> */}
      </div>
    </>
  );
};

export default StudentProfile;
