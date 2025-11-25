import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Row, Card, Col, Button } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

const AssignedTests = ({ isActive }) => {
  const [AssignedTests, setAssignedTests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isActive) {
      const AssignedTestsData = async () => {
        setLoading(true);
        try {
          const response = await fetch(API_URLS.ASSIGNED_TESTS, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${TOKEN}`,
            },
          });

          if (!response.ok) throw new Error("Failed to fetch data");

          const responseData = await response.json();
          setAssignedTests(responseData.data.assigned_tests || []);
        } catch (error) {
          console.error("Error fetching assigned tests data:", error);
        } finally {
          setLoading(false);
        }
      };
      AssignedTestsData();
    }
  }, [isActive, TOKEN]);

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
        {AssignedTests.length > 0
          ? AssignedTests.map((test) => {
            // {console.log("test data", test);}
              return (
                <div
                  key={test.id}
                  className="col-xl-3 col-xxl-3 col-lg-3 col-md-6"
                >
                  <div className="card custom-card-height">
                    <div className="card-body shadow-lg bg-secondary-subtle">
                      <h4 className="card-title">{test.name}</h4>
                      <div className="card-content">
                        <div className="sweetalert">
                          {test.type === "Assessment" ? (
                            test.test_taken ? (
                              <Button
                                className="btn btn-secondary"
                                disabled
                                style={{ cursor: "not-allowed" }}
                              >
                                Completed
                              </Button>
                            ) : test.test_paused ? (
                              <Link
                                to={`/student/test/${test.id}/show`}
                                className="btn btn-warning"
                              >
                                Resume Test
                              </Link>
                            ) : test.expired ? (
                              <Button
                                className="btn btn-secondary"
                                disabled
                                style={{ cursor: "not-allowed", backgroundColor: "var(--bs-btn-disabled-bg)", borderColor: "var(--bs-btn-disabled-border-color)" }}
                              >
                                Expired
                              </Button>
                            ) : (
                              <Link
                                to={`/student/test/${test.id}/show`}
                                className="btn btn-secondary"
                              >
                                Start Test
                              </Link>
                            )
                          ) : test.type === "Speed" ? (
                            test.test_taken_today ? (
                              <Button
                                className="btn btn-secondary"
                                disabled
                                style={{ cursor: "not-allowed" }}
                              >
                                Disable
                              </Button>
                            ) : (
                              <Link
                                to={`/student/test/${test.id}/show`}
                                className="btn btn-secondary"
                              >
                                Take test
                              </Link>
                            )
                          ) : (
                            <Link
                              to={`/student/test/${test.id}/show`}
                              className="btn btn-secondary"
                            >
                              Take test
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          : !loading && <p>Tests not assigned.</p>}
      </Row>
    </>
  );
};

export default AssignedTests;
