import React, { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";
import { IMAGES } from "../../constant/theme";
import { Link } from "react-router-dom";

const StudentSideBar = () => {
    const [userDetail, setUserDetail] = useState(null);
    const [loading, setLoading] = useState(true);

    const tokenDetailsString = localStorage.getItem("userDetails");
    const tokenDetails = JSON.parse(tokenDetailsString);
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
            localStorage.setItem("studentProfile", JSON.stringify(responseData.data.user_detail));
        } catch (error) {
            console.error("Error fetching student sidebar:", error);
        } finally {
            setLoading(false);
        }
        };
        fetchSidebarData();
    }, [token]);

    if (loading) {
        return (
            <div className="card overflow-hidden">
                <div className="text-center p-3 overlay-box">
                    <div className="profile-photo">
                    <Skeleton
                        variant="circular"
                        width={100}
                        height={100}
                        animation="wave"
                    />
                    </div>
                    <h3 className="mt-3 mb-1 text-white"><Skeleton width={160} animation="wave" /></h3>
                    <p className="text-white mb-0"><Skeleton width={100} animation="wave" /></p>
                </div>

                <ul className="list-group list-group-flush">
                    {[1, 2, 3].map((i) => (
                        <li
                        key={i}
                        className="list-group-item d-flex justify-content-between"
                        >
                        <Skeleton width={80} animation="wave" />
                        <Skeleton width={120} animation="wave" />
                        </li>
                    ))}
                </ul>

                <div className="card-footer border-0 mt-0">
                    <Skeleton
                        variant="rectangular"
                        height={40}
                        width="80%"
                        animation="wave"
                        className="mx-auto"
                    />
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
                <div className="profile-photo">
                <img
                    src={
                    userDetail.photo_url ? userDetail.photo_url : IMAGES.Profile
                    }
                    width="100"
                    height="100"
                    className="img-fluid rounded-circle"
                    alt="Profile"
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
            </ul>
            
            <div className="card-footer border-0 mt-0">
                {/* <Link className="mb-2 btn btn-info btn-rounded w-100" to="/book-results">
                    <i class="fa-solid fa-file-pen"></i> Book Results
                </Link>
                <Link className="mb-2 btn btn-secondary btn-rounded w-100" to="/test-results">
                    <i class="fa-solid fa-file-pen"></i> Test Results
                </Link>
                <Link className="mb-2 btn btn-secondary btn-rounded w-100" to="/rapid-test-results">
                    <i class="fa-solid fa-file-pen"></i> Rapid Test Results
                </Link> */}
                {/* <Link className="mb-2 btn btn-warning btn-rounded w-100" to="/abacustool-kit">
                    <i class="fa-solid fa-calculator"></i> Abacus Toolkit
                </Link>  */}
            </div>
           
        </div>
    );
};

export default StudentSideBar;
