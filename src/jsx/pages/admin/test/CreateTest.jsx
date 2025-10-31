import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";

const CreateTest = () => {
  const [formData, setFormData] = useState({
    testLevel: "", 
    testType: "",
    testMode: "",
    testDuration: "",
    testName: "",
    listening: "",
    seeing: "",
    abacus: "",
    testFile: null,
  });

  const [options, setOptions] = useState({
    calibres: [],
    testTypes: [],
    testModes: [],
  });

  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOptionsLoading, setIsOptionsLoading] = useState(true);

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
     document.title = "Create Test | Prodigy Academy";
    const fetchAllOptions = async () => {
      setIsOptionsLoading(true);
      try {
        const calibreResponse = await axios.get(
         API_URLS.GET_CALIBRE
        );
        if (calibreResponse.data.status) {
          const data = calibreResponse.data.data;
          const customOrder = [
            "Bud Novice",
            "Bud Nimble",
            "Nimble",
            "Winner",
            "Proficient",
            "Ace",
            "Master",
            "Adroit",
            "Wizard",
            "Virtuoso",
            "Adept",
            "Genius",
            "Prodigy"
          ];
          const sortedData = [...data].sort(
            (a, b) => customOrder.indexOf(a.name) - customOrder.indexOf(b.name)
          );
          setOptions((prevState) => ({
            ...prevState,
            calibres: sortedData,
          }));
        } else {
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: calibreResponse.data.message || "Failed to fetch calibres.",
          });
        }

        const fetchedTestTypes = [
          { id: 1, name: "Assessment" },
          { id: 2, name: "Speed" },
        ];
        const fetchedTestModes = [
          { id: 1, name: "Editable" },
          { id: 2, name: "Non-Editable" },
        ];

        setOptions((prevState) => ({
          ...prevState,
          testTypes: fetchedTestTypes,
          testModes: fetchedTestModes,
        }));
      } catch (error) {
        console.error("Error fetching options:", error);
        Swal.fire({
          icon: "error",
          title: "Network Error",
          text: "Error occurred while fetching initial options. Please check your network.",
        });
      } finally {
        setIsOptionsLoading(false);
      }
    };

    fetchAllOptions();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === "file") {
      setFormData((prevState) => ({
        ...prevState,
        [name]: files[0],
      }));
    } else if (
      name === "testLevel" ||
      name === "testType" ||
      name === "testMode"
    ) {
      let selectedName = "";
      let collection = [];

      if (name === "testLevel") collection = options.calibres;
      if (name === "testType") collection = options.testTypes;
      if (name === "testMode") collection = options.testModes;

      const selectedOption = collection.find(
        (item) => String(item.id) === value
      );
      selectedName = selectedOption ? selectedOption.name : "";

      setFormData((prevState) => ({
        ...prevState,
        [name]: selectedName,
      }));
    } else {
      setFormData((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    if (!token) {
      Swal.fire({
        icon: "error",
        title: "Authentication Error",
        text: "Authentication token not found. Please log in again.",
      });
      setIsLoading(false);
      return;
    }

    const form = new FormData();
    form.append("test_level", formData.testLevel || "");
    form.append("test_type", formData.testType || "");
    form.append("test_mode", formData.testMode || "");
    form.append("test_duration", formData.testDuration || "");
    form.append("test_name", formData.testName || "");
    form.append("listening", formData.listening || "");
    form.append("seeing", formData.seeing || "");
    form.append("abacus", formData.abacus || "");

    if (formData.testFile) {
      form.append("test", formData.testFile);
    } else {
      Swal.fire({
        icon: "warning",
        title: "Missing File",
        text: "Please select a test questions file.",
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post(
       API_URLS.STORE_TEST,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.status) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response.data.message || "Test created successfully!",
          showConfirmButton: false,
          timer: 2000,
        });

        setFormData({
          testLevel: "",
          testType: "",
          testMode: "",
          testDuration: "",
          testName: "",
          listening: "",
          seeing: "",
          abacus: "",
          testFile: null,
        });
        if (e.target.elements.testFile) {
          e.target.elements.testFile.value = "";
        }
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text:
            response.data.message ||
            "Something went wrong on the server. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      let errorMessage = "An unexpected error occurred.";
      if (error.response) {
        errorMessage =
          error.response.data.message ||
          `Server Error: ${error.response.status} - Please check server logs.`;
      } else if (error.request) {
        errorMessage =
          "No response from server. Please check your network connection or server status.";
      } else {
        errorMessage = `Request setup failed: ${error.message}`;
      }

      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isOptionsLoading) {
    return (
      <Row>
        <Col lg={12}>
          <Card>
            <Card.Body>
              <Alert style={{ color: "black" }}>Loading test options...</Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    );
  }

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <Card.Header className="d-flex justify-content-between align-items-center">
            <Card.Title>Create Test</Card.Title>
            <div>
              <Link
                to="/get-all-test-data"
                className="btn btn-primary btn-sm me-2"
              >
                All Tests
              </Link>
              <Button
                variant="primary"
                type="submit"
                size="sm"
                form="create-test-form"
                disabled={isLoading}
              >
                {isLoading ? "Submitting..." : "Submit"}
              </Button>
            </div>
          </Card.Header>
          <Card.Body>
            {message && (
              <Alert variant={message.type} className="mb-3">
                {message.text}
              </Alert>
            )}
            <Form id="create-test-form" onSubmit={handleSubmit}>
              <Row>
                <Col md={4} className="mb-3">
                  <Form.Group>
                    <Form.Label>Calibre</Form.Label>
                    <Form.Select
                      name="testLevel"
                      value={
                        options.calibres.find(
                          (c) => c.name === formData.testLevel
                        )?.id || ""
                      }
                      onChange={handleChange}
                    >
                      <option value="">Select Calibre</option>
                      {options.calibres.map((calibre) => (
                        <option key={calibre.id} value={calibre.id}>
                          {calibre.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4} className="mb-3">
                  <Form.Group>
                    <Form.Label>Test Type *</Form.Label>
                    <Form.Select
                      name="testType"
                      value={
                        options.testTypes.find(
                          (t) => t.name === formData.testType
                        )?.id || ""
                      }
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Test Type</option>
                      {options.testTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4} className="mb-3">
                  <Form.Group>
                    <Form.Label>Test Mode</Form.Label>
                    <Form.Select
                      name="testMode"
                      value={
                        options.testModes.find(
                          (m) => m.name === formData.testMode
                        )?.id || ""
                      }
                      onChange={handleChange}
                    >
                      <option value="">Select Test Mode</option>
                      {options.testModes.map((mode) => (
                        <option key={mode.id} value={mode.id}>
                          {mode.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Test Name *</Form.Label>
                    <Form.Control
                      type="text"
                      name="testName"
                      value={formData.testName}
                      onChange={handleChange}
                      placeholder="Test Name"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Test Duration (mins) *</Form.Label>
                    <Form.Control
                      type="number"
                      name="testDuration"
                      value={formData.testDuration}
                      onChange={handleChange}
                      placeholder="Test Duration (mins)"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              {/* <Row>
                <Col md={4} className="mb-3">
                  <Form.Group>
                    <Form.Label>By Listening</Form.Label>
                    <Form.Control
                      type="text"
                      name="listening"
                      value={formData.listening}
                      onChange={handleChange}
                      placeholder="e.g A-C"
                    />
                  </Form.Group>
                </Col>
                <Col md={4} className="mb-3">
                  <Form.Group>
                    <Form.Label>By Seeing</Form.Label>
                    <Form.Control
                      type="text"
                      name="seeing"
                      value={formData.seeing}
                      onChange={handleChange}
                      placeholder="e.g D-F"
                    />
                  </Form.Group>
                </Col>
                <Col md={4} className="mb-3">
                  <Form.Group>
                    <Form.Label>By Abacus</Form.Label>
                    <Form.Control
                      type="text"
                      name="abacus"
                      value={formData.abacus}
                      onChange={handleChange}
                      placeholder="e.g G-Z"
                    />
                  </Form.Group>
                </Col>
              </Row> */}

              <Row>
                <Col md={12} className="mb-3">
                  <Form.Group>
                    <Form.Label>Test Questions *</Form.Label>
                    <Form.Control
                      type="file"
                      name="testFile"
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="text-end">
                <Button variant="primary" type="submit" disabled={isLoading}>
                  {isLoading ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default CreateTest;
