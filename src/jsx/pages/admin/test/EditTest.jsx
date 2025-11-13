import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";

const EditTest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [calibre, setCalibre] = useState("");
  const [testType, setTestType] = useState("");
  const [testMode, setTestMode] = useState("");
  const [testName, setTestName] = useState("");
  const [testDuration, setTestDuration] = useState("");
  const [byListening, setByListening] = useState("");
  const [bySeeing, setBySeeing] = useState("");
  const [byAbacus, setByAbacus] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileNameFromAPI, setFileNameFromAPI] = useState("");
  const [calibreOptions, setCalibreOptions] = useState([]);
  const [testDataLevelId, setTestDataLevelId] = useState(null);



  const testModeOptions = ["Not-Editable", "Editable"];

  const [testTypes, setTestTypes] = useState([]);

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
    const fetchCalibres = async () => {
      try {
        const response = await axios.get(API_URLS.GET_CALIBRE, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.status) {
          setCalibreOptions(response.data.data || []);
        } else {
          Swal.fire("Error", "Failed to fetch calibres.", "error");
        }
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Network error while fetching calibres.", "error");
      }
    };
    fetchCalibres();
  }, [token]);

  useEffect(() => {
    const fetchTestData = async () => {
      try {
        const response = await axios.post(
          API_URLS.EDIT_TEST,
          { id: id },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.status) {
          const testData = response.data.data.test;

          setTestDataLevelId(testData.level_id);

          setTestType(testData.type);
          setTestMode(
            testData.action === "editable" ? "Editable" : "Not-Editable"
          );

          setTestName(testData.alias);
          setTestDuration(testData.duration);
          setByListening(testData.by_listening || "");
          setBySeeing(testData.by_seeing || "");
          setByAbacus(testData.by_abacus || "");

          if (testData.questions) {
            setFileNameFromAPI(testData.questions);
          }
        }

        const fetchedTestTypes = ["Assessment","Speed"];
        setTestTypes(fetchedTestTypes);
      } catch (error) {
        console.error("Error fetching test data:", error);
        Swal.fire("Error", "Failed to fetch test data.", "error");
      }
    };

    fetchTestData();
  }, [id, token]);

  useEffect(() => {
    if (calibreOptions.length > 0 && testDataLevelId != null) {
      const foundCalibre = calibreOptions.find(
        (option) => Number(option.id) === Number(testDataLevelId)
      );

      if (foundCalibre) {
        setCalibre(Number(foundCalibre.id));
      }
    }
  }, [calibreOptions, testDataLevelId]);



  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("id", id);

    const selectedCalibreOption = calibreOptions.find(
      (option) => Number(option.id) === Number(calibre)
    );

    if (selectedCalibreOption) {
      formData.append("test_level", Number(selectedCalibreOption.id)); // ensure it's integer
    } else {
      Swal.fire("Error", "Please select a valid Calibre.", "error");
      return;
    }


    formData.append("test_type", testType);
    formData.append(
      "test_mode",
      testMode === "Editable" ? "editable" : "non-editable"
    );
    formData.append("test_name", testName);
    formData.append("test_duration", testDuration);
    formData.append("by_listening", byListening);
    formData.append("by_seeing", bySeeing);
    formData.append("by_abacus", byAbacus);


    if (selectedFile) {
      formData.append("test_questions", selectedFile);
    } else if (fileNameFromAPI) {
      formData.append("test_questions_filename", fileNameFromAPI);
    }

    try {
      const response = await axios.post(
        API_URLS.UPDATE_TEST,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.status) {
        Swal.fire("Success", response.data.message, "success");
        navigate("/get-all-test-data");
      } else {
        Swal.fire(
          "Error",
          response.data.message || "Failed to update test.",
          "error"
        );
      }
    } catch (error) {
      console.error("Error updating test:", error);
      Swal.fire(
        "Error",
        error.response?.data?.message || "An error occurred during update.",
        "error"
      );
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const displayFileName = selectedFile
    ? selectedFile.name
    : fileNameFromAPI || "No file chosen";

  return (
    <>
      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <Card.Title className="mb-0">Edit Test</Card.Title>
              <Col>
                <div className="d-flex justify-content-end align-items-center">
                  <nav aria-label="breadcrumb">
                    <ol
                      className="breadcrumb bg-transparent mb-0"
                      style={{
                        padding: "0.25rem 0.5rem",
                        fontSize: "15px",
                      }}
                    >
                      <li className="breadcrumb-item">
                        <Link to="/admin-dashboard">Home</Link>
                      </li>
                      <li className="breadcrumb-item">
                        <Link to="/get-all-test-data">Tests</Link>
                      </li>
                      <li
                        className="breadcrumb-item active"
                        aria-current="page"
                      >
                        Edit Test
                      </li>
                    </ol>
                  </nav>
                </div>
              </Col>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Row className="mb-3">
                  <Col md={4}>
                    <Form.Group controlId="formCalibre">
                      <Form.Label>
                        Calibre <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Select
                        value={calibre}
                        onChange={(e) => setCalibre(Number(e.target.value))}
                        required
                      >
                        <option value="">Select Calibre</option>
                        {calibreOptions.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="formTestType">
                      <Form.Label>
                        Test Type <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Select
                        value={testType}
                        onChange={(e) => setTestType(e.target.value)}
                        required
                      >
                        {testTypes.length > 0 ? (
                          testTypes.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))
                        ) : (
                          <option value="">Loading...</option>
                        )}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="formTestMode">
                      <Form.Label>
                        Test Mode <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Select
                        value={testMode}
                        onChange={(e) => setTestMode(e.target.value)}
                        required
                      >
                        {testModeOptions.map((mode, index) => (
                          <option key={index} value={mode}>
                            {mode}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group controlId="formTestName">
                      <Form.Label>
                        Test Name <span className="text-danger">*</span>
                      </Form.Label>
                      <Form.Control
                        type="text"
                        value={testName}
                        onChange={(e) => setTestName(e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                               <div className="mb-3">
                  <label className="form-label">Timing (in minutes)</label>
                  <input
                    type="number"
                    className="form-control"
                    name="test_duration"     // ✅ important!
                    value={testDuration || ""}
                    onChange={(e) => setTestDuration(e.target.value)}
                    required
                  />
                </div>
                  </Col>
                </Row>

                <Row className="mb-4">
                  <Col md={4}>
                    <Form.Group controlId="formByListening">
                      <Form.Label>By Listening</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g A-C"
                        value={byListening}
                        onChange={(e) => setByListening(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="formBySeeing">
                      <Form.Label>By Seeing</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g D-F"
                        value={bySeeing}
                        onChange={(e) => setBySeeing(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="formByAbacus">
                      <Form.Label>By Abacus</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g G-Z"
                        value={byAbacus}
                        onChange={(e) => setByAbacus(e.target.value)}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group controlId="formTestQuestions" className="mb-4">
                  <Form.Label>
                    Test Questions <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="file"
                    onChange={handleFileChange}
                    className="d-none"
                    id="fileUpload"
                    accept=".csv,.xlsx,.xls"
                  />
                  <div className="d-flex align-items-center">
                    <label
                      htmlFor="fileUpload"
                      className="btn btn-secondary me-2"
                    >
                      Choose file
                    </label>
                  </div>
                </Form.Group>

                <div className="d-flex justify-content-end">
                  <Button
                    variant="outline-secondary"
                    className="me-2"
                    onClick={() => navigate("/get-all-test-data")}
                  >
                    <i className="ri-list-check me-1"></i> Tests
                  </Button>
                  <Button variant="primary" type="submit">
                    <i className="ri-save-line me-1"></i> Update
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default EditTest;
