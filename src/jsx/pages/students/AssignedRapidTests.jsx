import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Row, Card, Col, ListGroup, Badge } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";
import { TOKEN } from "../../constant/Token";
import { API_URLS } from "../../constant/Constants";

const AssignedRapidTests = ({ isActive }) => {
  const [AssignedRapidTests, setAssignedRapidTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    if (isActive && !fetched) {
      const AssignedRapidTestsData = async () => {
        setLoading(true);
        try {
          const response = await fetch(
            API_URLS.RAPID_RAPID_TEST,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${TOKEN}`,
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
  }, [isActive, TOKEN, fetched]);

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
                      {(() => {
                        const isDisabled = !rapidTest.rapid_test_dur_per_ques || String(rapidTest.rapid_test_dur_per_ques).trim() === "" || Number(rapidTest.rapid_test_dur_per_ques) === 0;
                        return isDisabled ? (
                          <button
                            className="btn btn-secondary"
                            style={{
                              backgroundColor: "#cccccc", // Grey when disabled
                              borderColor: "#cccccc",
                              cursor: "not-allowed"
                            }}
                            disabled
                          >
                            Take Test
                          </button>
                        ) : (
                          <Link to={`/rapid-test-instructions/${rapidTest.id}`} className="btn btn-secondary">
                            Take Test
                          </Link>
                        );
                      })()}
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
