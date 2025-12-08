import React, { useEffect, useState, useRef } from "react";
import { Col, Row, Alert } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";
import { IMAGES } from "../../constant/theme";
import { Link } from "react-router-dom";
import { FaCamera, FaPen } from "react-icons/fa";
import axios from "axios";
import { API_URLS } from "../../constant/Constants";
import { TOKEN } from "../../constant/Token";

const StudentSideBar = () => {
  const [userDetail, setUserDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  // start with null — so we DON'T show "Expired" until API or fallback decides.
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [events, setEvents] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [concepts, setConcepts] = useState([]);
  const [userSlots, setUserSlots] = useState([]);
  const [bookIssue, setBookIssue] = useState(null);

  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = tokenDetailsString ? JSON.parse(tokenDetailsString) : null;
  const token = tokenDetails ? tokenDetails.idToken : null;
  const parseTime = (timeStr) => {
    let [time, modifier] = timeStr.split(" ");
    let [hours, minutes] = time.split(":").map(Number);
    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;
    return { hours, minutes };
  };
  useEffect(() => {
    setSlotsLoading(true);
    if (selectedConcept) {
      const fetchUserSlots = async () => {
        try {
          const response = await axios.post(API_URLS.CHECK_USER_SLOTS, { concept_id: selectedConcept }, { headers: { Authorization: `Bearer ${TOKEN}` } });

          if (response.data.status) {
            const slotsData = response.data.slots;
            const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            const mappedEvents = [];
            const userSlotsList = [];
            Object.keys(slotsData).forEach((day) => {
              slotsData[day].forEach((slot) => {
                const today = new Date();
                const todayDay = today.getDay();
                const slotDay = dayMap[day];
                let diff = slotDay - todayDay;
                if (diff < 0) diff += 7;

                const slotDate = new Date(today);
                slotDate.setDate(today.getDate() + diff);
                const [startTimeStr, endTimeStr] = slot.time.split(" - ");
                const start = new Date(slotDate);
                const end = new Date(slotDate);
                const startTime = parseTime(startTimeStr);
                const endTime = parseTime(endTimeStr);
                start.setHours(startTime.hours, startTime.minutes);
                end.setHours(endTime.hours, endTime.minutes);
                mappedEvents.push({
                  id: slot.slot_id,
                  title: slot.time,
                  start,
                  end,
                  color: slot.on_leave ? "#dc3545" : slot.type === "temporary" ? "#ffc107" : slot.slot_type === "primary" ? "#28a745" : "#808080",
                  textColor: "#fff",
                  on_leave: slot.on_leave,
                  booked: slot.booked,
                  type: slot.type,
                  slot_type: slot.slot_type,
                });
                userSlotsList.push({ ...slot, day });
              });
            });

            const getSortPriority = (slot) => {
              if (slot.on_leave) {
                return 1; // Highest priority
              }
              if (slot.type === "temporary") {
                return 2; // Second priority
              }
              return 3; // Lowest priority (for 'permanent' and others)
            };

            // Sort the userSlotsList based on the priority
            userSlotsList.sort((a, b) => {
              const priorityA = getSortPriority(a);
              const priorityB = getSortPriority(b);

              // If priorities are different, sort by priority
              if (priorityA !== priorityB) {
                return priorityA - priorityB;
              }

              // Optional: If priorities are the same, sort by day
              const dayA = dayMap[a.day];
              const dayB = dayMap[b.day];
              return dayA - dayB;
            });

            setEvents(mappedEvents);
            setUserSlots(userSlotsList);
          } else {
            setEvents([]);
          }
        } catch (error) {
          console.error("Error fetching user slots:", error);
        } finally {
          setSlotsLoading(false);
        }
      };
      fetchUserSlots();
    }
  }, [selectedConcept]);

  useEffect(() => {
    const fetchBookIssue = async () => {
      if (userDetail) {
        try {
          const res = await axios.post(API_URLS.SHOW_BOOK_ISSUE, { user_id: userDetail.id }, { headers: { Authorization: `Bearer ${TOKEN}` } });
          if (res.data.status) {
            setBookIssue(res.data.answers);
          }
        } catch (err) {
          console.error("Error fetching book issue:", err);
        }
      }
    };
    fetchBookIssue();
  }, [userDetail]);

  useEffect(() => {
    const savedProfile = localStorage.getItem("studentProfile");
    if (savedProfile) {
      setUserDetail(JSON.parse(savedProfile));
      // keep overall loading false when we have cached profile,
      // but still fetch fresh payment info
      setLoading(false);
    }

    let isMounted = true;
    let attempts = 0;
    const maxAttempts = 0;

    const fetchSidebarData = async () => {
      if (!isMounted) return;
      if (!savedProfile) setLoading(true);

      try {
        const response = await fetch(`${API_URLS.STUDENT_SIDEBAR}?timestamp=${new Date().getTime()}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const responseData = await response.json();

        // update user detail if returned
        if (responseData?.data?.user_detail) {
          const freshData = responseData.data.user_detail;
          if (isMounted) {
            setUserDetail(freshData);
            localStorage.setItem("studentProfile", JSON.stringify(freshData));
          }
        }

        // Try to locate payment info in response (flexible)
        const paymentFromResponse =
          responseData?.data?.payment_status || responseData?.data?.user_detail?.payment_status || responseData?.data?.user_detail?.paid !== undefined
            ? {
                paid: !!(responseData?.data?.payment_status?.paid || responseData?.data?.user_detail?.paid),
                endDate: responseData?.data?.payment_status?.endDate || responseData?.data?.user_detail?.endDate || null,
              }
            : null;

        if (paymentFromResponse) {
          if (isMounted) {
            setPaymentStatus(paymentFromResponse);
            // persist to localStorage (store booleans as strings)
            localStorage.setItem("paid", paymentFromResponse.paid ? "true" : "false");
            localStorage.setItem("endDate", paymentFromResponse.endDate || "");
            setPaymentLoading(false);
          }
        } else {
          // payment info not present — retry a few times
          attempts++;
          if (attempts <= maxAttempts) {
            // wait 2s and try again
            setTimeout(fetchSidebarData, 2000);
          } else {
            // after retries, fallback to cached localStorage (if any) or empty
            const savedPaid = localStorage.getItem("paid");
            const savedEndDate = localStorage.getItem("endDate");
            if (isMounted) {
              if (savedPaid !== null || savedEndDate) {
                setPaymentStatus({
                  paid: savedPaid === "true",
                  endDate: savedEndDate || null,
                });
              } else {
                // fallback: keep null -> will render "N/A" but only after retries
                setPaymentStatus({ paid: false, endDate: null });
              }
              setPaymentLoading(false);
            }
          }
        }
      } catch (err) {
        console.error("Error fetching student sidebar:", err);
        attempts++;
        if (attempts <= maxAttempts) {
          setTimeout(fetchSidebarData, 2000);
        } else {
          // on repeated error fallback to cache / stop loading
          const savedPaid = localStorage.getItem("paid");
          const savedEndDate = localStorage.getItem("endDate");
          if (isMounted) {
            if (savedPaid !== null || savedEndDate) {
              setPaymentStatus({
                paid: savedPaid === "true",
                endDate: savedEndDate || null,
              });
            } else {
              setPaymentStatus({ paid: false, endDate: null });
            }
            setPaymentLoading(false);
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (token) {
      // reset paymentLoading each time we start fetching
      setPaymentLoading(true);
      fetchSidebarData();
    } else {
      // no token -> show fallback from cache (if any)
      const savedPaid = localStorage.getItem("paid");
      const savedEndDate = localStorage.getItem("endDate");
      if (savedPaid !== null || savedEndDate) {
        setPaymentStatus({
          paid: savedPaid === "true",
          endDate: savedEndDate || null,
        });
      } else {
        setPaymentStatus({ paid: false, endDate: null });
      }
      setPaymentLoading(false);
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    const fetchConcepts = async () => {
      try {
        const response = await axios.get(API_URLS.GET_USER_CONCEPTS, { headers: { Authorization: `Bearer ${TOKEN}` } });
        if (response.data.status) {
          setConcepts(response.data.concepts);
          if (response.data.concepts.length > 0) {
            setSelectedConcept(response.data.concepts[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching concepts:", error);
      }
    };
    fetchConcepts();
  }, []);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        if (!userDetail?.user_id) return;

        const res = await axios.get(API_URLS.PERFORMANCE_DATA, {
          params: { user_id: userDetail.user_id },
          headers: { Authorization: `Bearer ${token}` },
        });

        // console.log("Performance API Response:", res.data);
        const perfData = res.data?.data ? res.data.data : res.data;
        setPerformance(perfData);
      } catch (err) {
        console.error("Error fetching performance:", err);
      }
    };

    if (userDetail?.user_id) {
      fetchPerformance();
    }
  }, [userDetail, token]);

  // Handle file selection + upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show local preview immediately
    const imageURL = URL.createObjectURL(file);
    setPreview(imageURL);

    try {
      const formData = new FormData();
      formData.append("photo", file);

      // Use axios like your CreateUser.jsx
      const response = await axios.post(API_URLS.UPDATE_STUDENT_PHOTO, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
          Accept: "application/json",
        },
      });

      console.log("Photo upload response:", response.data);

      if (response.data.status && response.data.data?.photo_url) {
        const { photo_url, photo_name } = response.data.data;

        // Merge into existing cached profile
        const currentProfileString = localStorage.getItem("studentProfile");
        const currentProfile = currentProfileString ? JSON.parse(currentProfileString) : {};

        const updatedProfile = {
          ...currentProfile,
          photo_url,
          photo_name,
        };

        setUserDetail(updatedProfile);
        localStorage.setItem("studentProfile", JSON.stringify(updatedProfile));
        localStorage.setItem("studentPhoto", photo_url);
      } else {
        throw new Error(response.data.message || "Upload failed");
      }
    } catch (error) {
      console.error("Error uploading profile photo:", error);
      alert(error.response?.data?.message || error.message || "Error uploading photo");
      setPreview(null);
    }
  };
  useEffect(() => {
    const savedProfile = localStorage.getItem("studentProfile");
    const savedPhoto = localStorage.getItem("studentPhoto");

    if (savedProfile) {
      const profileData = JSON.parse(savedProfile);
      if (savedPhoto && !profileData.photo_url) {
        profileData.photo_url = savedPhoto;
      }
      setUserDetail(profileData);
      setLoading(false);
    }
  }, []);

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
          backgroundImage: `url(${userDetail.photo_url ? userDetail.photo_url : IMAGES.BigImg})`,
        }}
      >
        <div className="profile-photo position-relative d-inline-block">
          <img src={preview || userDetail.photo_url || IMAGES.Profile} width="100" height="100" className="img-fluid rounded-circle" alt="Profile" />

          {/* Camera Icon Overlay */}
          <div className="camera-icon position-absolute bottom-0 end-0 bg-dark rounded-circle p-2" style={{ cursor: "pointer" }} onClick={() => fileInputRef.current.click()}>
            {userDetail && userDetail.photo_name ? <FaPen className="text-white" /> : <FaCamera className="text-white" />}
          </div>

          {/* Hidden file input */}
          <input type="file" accept="image/*" ref={fileInputRef} style={{ display: "none" }} onChange={handleFileChange} />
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

        {/* Payment Status */}
        <li className="list-group-item d-flex justify-content-between align-items-center">
          <span className="mb-0">Payment Status</span>
          <div>{paymentLoading ? <Skeleton variant="text" width={80} /> : paymentStatus ? <strong className={`text-${paymentStatus.paid ? "success" : "danger"}`}>{paymentStatus.paid ? "Paid" : "Expired"}</strong> : <strong className="text-danger">Expired</strong>}</div>
        </li>

        {/* Paid upto */}
        <li className="list-group-item d-flex justify-content-between align-items-center">
          <span className="mb-0">Paid upto</span>
          <div>{paymentLoading ? <Skeleton variant="text" width={100} /> : paymentStatus && paymentStatus.endDate ? <strong className={paymentStatus.paid ? "text-dark" : "text-danger"}>{paymentStatus.endDate}</strong> : <strong className="text-danger">N/A</strong>}</div>
        </li>
        <li className="list-group-item d-flex justify-content-between align-items-center">
          <div>
            <h4 className="mb-0" style={{ textAlign: "center" }}>
              Current Slots
            </h4>
            {slotsLoading ? (
              <>
                <Skeleton variant="text" width={120} height={20} />
                <Skeleton variant="rectangular" height={30} className="mb-2" />
                <Skeleton variant="rectangular" height={30} className="mb-2" />
              </>
            ) : userSlots.length === 0 ? (
              <p>No slots assigned.</p>
            ) : (
              <ul className="list-group">
                {userSlots.map((slot, idx) => {
                  const isDisabled = slot.booked;
                  const onLeave = slot.on_leave;

                  let slotExtraInfo = "";
                  if (isDisabled) {
                    slotExtraInfo = ` (${slot.date} Booked)`;
                  } else if (slot.slot_type) {
                    slotExtraInfo = ` (${slot.slot_type})`;
                  }

                  if (onLeave) {
                    slotExtraInfo += " (On Leave)";
                  }

                  return (
                    <li
                      key={idx}
                      className="list-group-item"
                      onClick={() => !isDisabled && setSelectedUserSlot(slot)}
                      style={{
                        opacity: isDisabled ? 0.7 : 1,
                        border: "none",
                        color: isDisabled ? "#6c757d" : "inherit",
                        borderRadius: "5px",
                        marginBottom: "4px",
                      }}
                    >
                      {slot.day} - {slot.time} {slotExtraInfo}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </li>
        {bookIssue && (
          <li className="list-group-item">
            <div>
              <h4 className="mb-0" style={{ textAlign: "center" }}>
                Level Topper
              </h4>
              {bookIssue.length === 0 ? (
                <p>No records found.</p>
              ) : (
                <ul className="list-group">
                  {bookIssue.map(
                    (book, index) =>
                      book.toper_rank !== null && (
                        <li key={index} className="list-group-item" style={{ border: "none" }}>
                          {book.test_level_name || "-"} - {book.toper_rank || "-"}
                        </li>
                      )
                  )}
                </ul>
              )}
            </div>
          </li>
        )}
        {userDetail && userDetail.perfect_speed_tests && userDetail.perfect_speed_tests.length > 0 && (
          <li className="list-group-item d-flex justify-content-between">
            <span className="mb-0">🏆 Number of Century</span>
            <strong className="text-dark">
              {Array.isArray(performance?.speed_test_result)
                ? performance.speed_test_result.filter((item) => {
                    const score = item?.score || item?.total_score || item?.marks || 0;
                    return Number(score) >= 100;
                  }).length
                : "Loading..."}
            </strong>
          </li>
        )}
      </ul>
    </div>
  );
};

export default StudentSideBar;
