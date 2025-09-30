import React, { useEffect, useState, useRef } from "react";
import { Col, Row, Alert } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";
import { IMAGES } from "../../constant/theme";
import { Link } from "react-router-dom";
import { FaCamera } from "react-icons/fa"; // camera icon

const StudentSideBar = () => {
  const [userDetail, setUserDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState({
    paid: localStorage.getItem("paid") === "true",
    endDate: localStorage.getItem("endDate") || null,
  });
  const fileInputRef = useRef(null); // ✅ added
  const [preview, setPreview] = useState(null); // ✅ added

  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = tokenDetailsString ? JSON.parse(tokenDetailsString) : null;
  const token = tokenDetails ? tokenDetails.idToken : null;

  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        const response = await fetch(
          "https://darkviolet-sardine-199164.hostingersite.com/api/student-sidebar",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const responseData = await response.json();
        setUserDetail(responseData.data.user_detail || null);

        localStorage.setItem(
          "studentProfile",
          JSON.stringify(responseData.data.user_detail)
        );
      } catch (error) {
        console.error("Error fetching student sidebar:", error);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchSidebarData();
  }, [token]);

  // Handle file selection + upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageURL = URL.createObjectURL(file);
      setPreview(imageURL);

      try {
        const formData = new FormData();
        formData.append("profile_photo", file);

        const response = await fetch(
          "https://darkviolet-sardine-199164.hostingersite.com/api/upload-profile-photo",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`, // don't set content-type manually
            },
            body: formData,
          }
        );

        if (!response.ok) {
          throw new Error("Failed to upload photo");
        }

        const data = await response.json();
        console.log("Upload success:", data);

        if (data.photo_url) {
          setUserDetail((prev) => ({
            ...prev,
            photo_url: data.photo_url,
          }));

          localStorage.setItem(
            "studentProfile",
            JSON.stringify({
              ...userDetail,
              photo_url: data.photo_url,
            })
          );
        }
      } catch (err) {
        console.error("Error uploading profile photo:", err);
      }
    }
  };

  if (loading) {
    return (
      <div className="card overflow-hidden">
        <div className="text-center p-3 overlay-box">
          <div className="profile-photo">
            <Skeleton variant="circular" width={100} height={100} animation="wave" />
          </div>
          <h3 className="mt-3 mb-1 text-white">
            <Skeleton width={160} animation="wave" />
          </h3>
          <p className="text-white mb-0">
            <Skeleton width={100} animation="wave" />
          </p>
        </div>
      </div>
    );
  }

  if (!userDetail) {
    return <div className="text-center py-5">No user details found.</div>;
  }

  return (
    <div className="card overflow-hidden shadow-lg">
      <div
        className="text-center p-3 overlay-box"
        style={{
          backgroundImage: `url(${
            userDetail.photo_url ? userDetail.photo_url : IMAGES.BigImg
          })`,
        }}
      >
        <div className="profile-photo position-relative d-inline-block">
          <img
            src={preview || userDetail.photo_url || IMAGES.Profile}
            width="100"
            height="100"
            className="img-fluid rounded-circle"
            alt="Profile"
          />

          {/* Camera Icon Overlay */}
          <div
            className="camera-icon position-absolute bottom-0 end-0 bg-dark rounded-circle p-2"
            style={{ cursor: "pointer" }}
            onClick={() => fileInputRef.current.click()}
          >
            <FaCamera className="text-white" />
          </div>

          {/* Hidden file input */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>

        <h3 className="mt-3 mb-1 text-white">{userDetail.name}</h3>
        <p className="text-white mb-0">{userDetail.level}</p>
      </div>

      <ul className="list-group list-group-flush">
        <li className="list-group-item d-flex justify-content-between">
          <span className="mb-0">Calibre</span>
          <strong className="text-muted">{userDetail.level}</strong>
        </li>
        <li className="list-group-item d-flex justify-content-between">
          <span className="mb-0">Roll Number</span>
          <strong className="text-muted">{userDetail.roll_no}</strong>
        </li>
        <li className="list-group-item d-flex justify-content-between">
          <span className="mb-0">User ID</span>
          <strong className="text-muted">{userDetail.user_id}</strong>
        </li>
        <li className="list-group-item d-flex justify-content-between">
          <span className="mb-0">Payment Status</span>
          <strong className={`text-${paymentStatus.paid ? "success" : "danger"}`}>
            {paymentStatus.paid ? "Paid" : "Expired"}
          </strong>
        </li>
        <li className="list-group-item d-flex justify-content-between">
          <span className="mb-0">Paid upto</span>
          <strong className={paymentStatus.paid ? "text-dark" : "text-danger"}>
            {paymentStatus.endDate || "N/A"}
          </strong>
        </li>
      </ul>
    </div>
  );
};

export default StudentSideBar;
