import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Row, Card, Col, ListGroup, Badge } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";

const AssignedBooks = ({ isActive }) => {
  const [assignedBooks, setAssignedBooks] = useState([]);
  const [testInstruction, setTestInstruction] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false); // prevent refetching every time

  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const token = tokenDetails ? tokenDetails.idToken : null;

  useEffect(() => {
    if (isActive && !fetched) {
      const assignedBooksData = async () => {
        setLoading(true);
        try {
          const response = await fetch(
            "https://darkviolet-sardine-199164.hostingersite.com/api/assigned-books",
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
          setAssignedBooks(responseData.data.assigned_books || []);
          setTestInstruction(responseData.data.instructions || []);
          setFetched(true); // only fetch once
        } catch (error) {
          console.error("Error fetching assigned books data:", error);
        } finally {
          setLoading(false);
        }
      };
      assignedBooksData();
    }
  }, [isActive, token, fetched]);

  if (loading) {
    return (
      <Row>
          <div className="col-xl-3 col-xxl-4 col-lg-4 col-md-6">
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
          <div className="col-xl-3 col-xxl-4 col-lg-4 col-md-6">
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
          <div className="col-xl-3 col-xxl-4 col-lg-4 col-md-6">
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
        {assignedBooks.length > 0 ? (
          assignedBooks.map((book) => (
            <div key={book.id} className="col-xl-3 col-xxl-3 col-lg-3 col-md-6">
              <div className="card custom-card-height">
                <div className="card-body shadow-lg bg-info-subtle">
                  <h4 className="card-title">{book.name}</h4>
                  {/* <p className="mb-2">Questions: {book.total_questions}</p> */}
                  <div className="card-content">
                    <div className="sweetalert">
                      <Link to={`/student/book/${book.id}/show`} className="btn btn-info">
                        Start Book
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          !loading && <p>Books not assigned.</p>
        )}
      </Row>

      {testInstruction.length > 0 && (
        <Row className="mt-4">
          <Col md={12}>
            <div className="card">
              <div className="card-body shadow-lg">
                <h4 className="card-title">Instructions</h4>
                <ListGroup>
                  {testInstruction.map((list, i) => (
                    <ListGroup.Item key={i} className="d-flex gap-2 align-items-center">
                      <Badge bg="info" pill>
                        {i + 1}
                      </Badge>
                      {list}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </div>
            </div>
          </Col>
        </Row>
      )}
    </>
  );
};

export default AssignedBooks;
