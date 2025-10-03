import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";

const CreateTest = () => {
  const [formData, setFormData] = useState({
    testLevel: "", // Will store the name now
    testType: "", // Will store the name now
    testMode: "", // Will store the name now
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
    const fetchAllOptions = async () => {
      setIsOptionsLoading(true);
      try {
        // Fetch Calibres
        const calibreResponse = await axios.get(
          "https://darkviolet-sardine-199164.hostingersite.com/api/get-calibre"
        );
        if (calibreResponse.data.status) {
          setOptions((prevState) => ({
            ...prevState,
            calibres: calibreResponse.data.data,
          }));
        } else {
          setMessage({
            type: "danger",
            text: calibreResponse.data.message || "Failed to fetch calibres.",
          });
        }

        // --- IMPORTANT: Replace with actual API calls for Test Types and Test Modes if available ---
        // If these are dynamic and come from your backend, fetch them similarly to calibres.
        // If they are static, you can keep them hardcoded.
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
        // --- END IMPORTANT ---
      } catch (error) {
        console.error("Error fetching options:", error);
        setMessage({
          type: "danger",
          text: "Error occurred while fetching initial options (Calibres, Test Types, Test Modes). Please check network.",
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
      // Find the corresponding name for the selected ID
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
        [name]: selectedName, // Store the name, not the ID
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
    setMessage(null); // Clear previous messages

    if (!token) {
      setMessage({
        type: "danger",
        text: "Authentication token not found. Please log in again.",
      });
      setIsLoading(false);
      return;
    }

    const form = new FormData();
    // Append all form data, using the names for testLevel, testType, testMode
    form.append("test_level", formData.testLevel || "");
    form.append("test_type", formData.testType || "");
    form.append("test_mode", formData.testMode || "");
    form.append("test_duration", formData.testDuration || "");
    form.append("test_name", formData.testName || "");
    form.append("listening", formData.listening || "");
    form.append("seeing", formData.seeing || "");
    form.append("abacus", formData.abacus || "");

    // Only append the file if it exists
    if (formData.testFile) {
      form.append("test", formData.testFile);
    } else {
      setMessage({
        type: "danger",
        text: "Please select a test questions file.",
      });
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "https://darkviolet-sardine-199164.hostingersite.com/api/store-test",
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.status) {
        setMessage({
          type: "success",
          text: response.data.message || "Test created successfully!",
        });
        // Optionally clear form here:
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
        // Clear the file input visually as well
        if (e.target.elements.testFile) {
          e.target.elements.testFile.value = "";
        }
      } else {
        // If the server returns a 'status: false' with a custom message
        setMessage({
          type: "danger",
          text:
            response.data.message ||
            "Something went wrong on the server. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error("Error data:", error.response.data);
        console.error("Error status:", error.response.status);
        console.error("Error headers:", error.response.headers);
        setMessage({
          type: "danger",
          text:
            error.response.data.message ||
            `Server Error: ${error.response.status} - Please check server logs.`,
        });
      } else if (error.request) {
        // The request was made but no response was received
        console.error("Error request:", error.request);
        setMessage({
          type: "danger",
          text: "No response from server. Please check your network connection or server status.",
        });
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error("Error message:", error.message);
        setMessage({
          type: "danger",
          text: `Request setup failed: ${error.message}`,
        });
      }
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
              <Alert variant="info">Loading test options...</Alert>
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
              <Link to="/all-test" className="btn btn-primary btn-sm me-2">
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
                      // Set value to the ID temporarily for the select, but formData.testLevel will store the name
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
                      // Set value to the ID temporarily for the select, but formData.testType will store the name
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
                      // Set value to the ID temporarily for the select, but formData.testMode will store the name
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

              <Row>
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
              </Row>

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
