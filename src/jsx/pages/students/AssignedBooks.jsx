import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Row, Card, Col, ListGroup, Badge } from "react-bootstrap";
import Skeleton from "@mui/material/Skeleton";
import PageTitle from "../../layouts/PageTitle";

const AssignedBooks = () => {
  const [assignedBooks, setAssignedBooks] = useState([]);
  const [testInstruction, setTestInsruction] = useState([]);
  const [loading, setLoading] = useState(true);

  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const token = tokenDetails ? tokenDetails.idToken : null;

  useEffect(() => {
    const assignedBooksData = async () => {
      try {
        const response = await fetch(
          "http://localhost/prodigy-academy/api/assigned-books",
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
        const data = await response.json();
        setAssignedBooks(data.assigned_books || []);
        setTestInsruction(data.instructions || []);
      } catch (error) {
        console.error("Error fetching assigned books data:", error);
      } finally {
        setLoading(false);
      }
    };
    assignedBooksData();
  }, [token]);

  if (loading) {
    return (
        <Row>
            <div className="col-xl-3 col-xxl-4 col-lg-4 col-md-6">
                <div className="card">
                    <div className="card-body">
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
                    <div className="card-body">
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
                    <div className="card-body">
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
      <PageTitle activeMenu={"Assigned Books"} motherMenu={"Students"} />
      <Row>
        {assignedBooks.length > 0 ? (
          assignedBooks.map((book) => (
            <div
              key={book.id}
              className="col-xl-3 col-xxl-4 col-lg-4 col-md-6"
            >
              <div className="card">
                <div className="card-body">
                  <h4 className="card-title">{book.name}</h4>
                  <p className="mb-2">
                    Questions:{" "}{book.total_questions}
                  </p>
                  <div className="card-content">
                    <div className="sweetalert">
                      <Link
                        to={`/books/${book.id}`}
                        className="btn btn-primary"
                      >
                        Start Book
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No assigned books found.</p>
        )}
      </Row>
      {/* Instructions Section */}
      {testInstruction.length > 0 && (
        <Row className="mt-4">
          <Col md={12}>
            <div className="card">
              <div className="card-body">
                <h4 className="card-title">Instructions</h4>
                <ListGroup>
                  {testInstruction.map((list, i) => (
                    <ListGroup.Item
                      className="d-flex gap-2 align-items-center"
                      key={i}
                    >
                        <Badge variant="primary" pill>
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
