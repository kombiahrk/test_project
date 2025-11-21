import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookIssue, setBookIssue] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!TOKEN) {
        setError("Authorization token not found. Please log in.");
        setLoading(false);
        return;
      }
      try {
        const response = await axios.get(
         API_URLS.STUDENT_PROFILE,
          {
            headers: { Authorization: `Bearer ${TOKEN}` },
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
  }, [TOKEN]);

  useEffect(() => {
    const fetchBookIssue = async () => {
      if (profile) {
        try {
          const res = await axios.post(API_URLS.SHOW_BOOK_ISSUE, { user_id: profile.id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
          if (res.data.status) {
            setBookIssue(res.data.answers);
          }
        } catch (err) {
          console.error("Error fetching book issue:", err);
        }
      }
    };
    fetchBookIssue();
  }, [profile]);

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
          <div className="col-md-3"><strong>Slot 1:</strong><br />{profile.slot_1 || "-"}</div>
          <div className="col-md-3"><strong>Slot 2:</strong><br />{profile.slot_2 || "-"}</div>
          <div className="col-md-3"><strong>Slot 3:</strong><br />{profile.slot_3 || "-"}</div>
          <div className="col-md-3"><strong>Slot 4:</strong><br />{profile.slot_4 || "-"}</div>
        </div>

        {/* Book Issue Details */}
        {bookIssue && (
          <div className="row mb-4 fs-5" style={{ fontSize: "18px", marginTop: "40px" }}>
            <div className="col-md-12">
              <h5>Level Topper</h5>
            </div>

            {bookIssue.map((book, index) => 
              book.toper_rank !== null && (
                <div key={index} className="col-md-6 mb-3">
                  <div className="card card-body">
                    <strong>Exam Name:</strong> {book.test_level_name || "-"}<br />
                    <strong>Toper:</strong> {book.toper_rank || "-"}
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* Address */}
        <div className="row mb-4 fs-5"style={{fontSize: "18px" , marginTop: "40px"}} >
          <div className="col-md-12"><strong>Address:</strong><br />{profile.address || "-"}</div>
        </div>

        {/* Assigned Tests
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
        </div> */}
        <div className="col-lg-12 col-md-12 col-sm-12 mt-3">
  <h5>Downloads</h5>
  {profile.access_to_downloads === 1 && profile.access_to_download_one && (
    <div className="mb-2">
      <a
        href={profile.access_to_download_one}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-success"
      >
        Download File 1
      </a>
    </div>
  )}

  {profile.access_to_downloads2 === 1 && profile.access_to_download_two && (
    <div className="mb-2">
      <a
        href={profile.access_to_download_two}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-success"
      >
        Download File 2
      </a>
    </div>
  )}

  {profile.access_to_downloads3 === 1 && profile.access_to_download_three && (
    <div className="mb-2">
      <a
        href={profile.access_to_download_three}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-success"
      >
        Download File 3
      </a>
    </div>
  )}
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
