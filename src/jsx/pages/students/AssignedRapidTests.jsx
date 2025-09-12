import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Row, Card, Col, ListGroup, Badge } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";

const AssignedRapidTests = ({ isActive }) => {
  const [AssignedRapidTests, setAssignedRapidTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false); // prevent refetching every time

  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const token = tokenDetails ? tokenDetails.idToken : null;

  useEffect(() => {
    if (isActive && !fetched) {
      const AssignedRapidTestsData = async () => {
        setLoading(true);
        try {
          const response = await fetch(
            "https://darkviolet-sardine-199164.hostingersite.com/api/assigned-rapid-tests",
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) throw new Error("Failed to fetch data");

          const responseData = await response.json();
          setAssignedRapidTests(responseData.data.assigned_rapid_tests || []);
          setFetched(true); // only fetch once
        } catch (error) {
          console.error("Error fetching assigned rapidTests data:", error);
        } finally {
          setLoading(false);
        }
      };
      AssignedRapidTestsData();
    }
  }, [isActive, token, fetched]);

  if (loading) {
    return (
      <Row>
          <div className="col-xl-3 col-xxl-3 col-lg-3 col-md-6">
              <div className="card">
                  <div className="card-body shadow-lg">
                      <h4 className="card-title">
                          <Skeleton
                              variant="rectangular"
                              height={26}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </h4>
                      <p className="mb-2">
                          <Skeleton
                              variant="rectangular"
                              height={19}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </p>
                      <div className="card-content">
                          <div className="sweetalert">
                              <Skeleton
                              variant="rectangular"
                              height={36}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                              />
                          </div>
                      </div>
                  </div>
              </div>
          </div>
          <div className="col-xl-3 col-xxl-3 col-lg-3 col-md-6">
              <div className="card">
                  <div className="card-body shadow-lg">
                      <h4 className="card-title">
                          <Skeleton
                              variant="rectangular"
                              height={26}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </h4>
                      <p className="mb-2">
                          <Skeleton
                              variant="rectangular"
                              height={19}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </p>
                      <div className="card-content">
                          <div className="sweetalert">
                              <Skeleton
                              variant="rectangular"
                              height={36}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                              />
                          </div>
                      </div>
                  </div>
              </div>
          </div>
          <div className="col-xl-3 col-xxl-3 col-lg-3 col-md-6">
              <div className="card">
                  <div className="card-body shadow-lg">
                      <h4 className="card-title">
                          <Skeleton
                              variant="rectangular"
                              height={26}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </h4>
                      <p className="mb-2">
                          <Skeleton
                              variant="rectangular"
                              height={19}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </p>
                      <div className="card-content">
                          <div className="sweetalert">
                              <Skeleton
                              variant="rectangular"
                              height={36}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                              />
                          </div>
                      </div>
                  </div>
              </div>
          </div>
          <div className="col-xl-3 col-xxl-3 col-lg-3 col-md-6">
              <div className="card">
                  <div className="card-body shadow-lg">
                      <h4 className="card-title">
                          <Skeleton
                              variant="rectangular"
                              height={26}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </h4>
                      <p className="mb-2">
                          <Skeleton
                              variant="rectangular"
                              height={19}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                          />
                      </p>
                      <div className="card-content">
                          <div className="sweetalert">
                              <Skeleton
                              variant="rectangular"
                              height={36}
                              width="80%"
                              animation="wave"
                              className="mx-auto"
                              />
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </Row>
    );
  }

  return (
    <>
      <Row>
        {AssignedRapidTests.length > 0 ? (
          AssignedRapidTests.map((rapidTest) => (
            <div key={rapidTest.id} className="col-xl-3 col-xxl-3 col-lg-3 col-md-6">
              <div className="card custom-card-height">
                <div className="card-body shadow-lg bg-secondary-subtle">
                  <h4 className="card-title">{rapidTest.name}</h4>
                  {/* <p className="mb-2">Questions: {rapidTest.total_questions}</p> */}
                  <div className="card-content">
                    <div className="sweetalert">
                      <Link to={`/rapid-test-instructions/${rapidTest.id}`} className="btn btn-secondary">
                        Take Test
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          !loading && <p>Rapid tests not assigned.</p>
        )}
      </Row>
    </>
  );
};

export default AssignedRapidTests;
