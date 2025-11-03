import React, { useState, useEffect } from "react";
import { Row, Col, Card, Form, Button, Spinner } from "react-bootstrap";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const EditBook = () => {
  const navigate = useNavigate();
  const { id } = useParams(); 

  // Form data state
  const [formData, setFormData] = useState({
    book_no: "",
    book_level: "", 
    book_lesson: "",
    book_name: "",
    show_beads: "",
    book: null, 
  });

  const [levels, setLevels] = useState([]);
  const [isLoading, setIsLoading] = useState(false); 
  const [isPageLoading, setIsPageLoading] = useState(true); 
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchPageData = async () => {
      if (!TOKEN || !id) {
        Swal.fire("Error", "Book ID or Session not found.", "error");
        setIsPageLoading(false);
        return;
      }
      try {
        const [bookRes, levelsRes] = await Promise.all([
          axios.post(
            API_URLS.GET_ONE_BOOK,
            { book_id: id },
            { headers: { Authorization: `Bearer ${TOKEN}` } }
          ),
          axios.get(API_URLS.GET_CALIBRE, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          }),
        ]);

          console.log("Levels API Response:", levelsRes.data); 

        let levelsData = [];
        if (levelsRes.data && levelsRes.data.status) {
          levelsData = levelsRes.data.data; 
        } else if (Array.isArray(levelsRes.data)) {
          levelsData = levelsRes.data; 
        }
        
        console.log("Levels Data:", levelsData);

        if (Array.isArray(levelsData)) {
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

          // Sort levels based on that order
          const sortedLevels = [...levelsData].sort((a, b) => {
            const indexA = customOrder.indexOf(a.name);
            const indexB = customOrder.indexOf(b.name);

            // Handle names not in customOrder by pushing them to the end alphabetically
            if (indexA === -1 && indexB === -1) return a.name.localeCompare(b.name);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
          });
          setLevels(sortedLevels);
        } else {
          console.error("Levels data is not an array:", levelsData);
          throw new Error("Could not fetch levels in the correct format.");
        }

        if (bookRes.data && bookRes.data.status) {
          const bookData = bookRes.data.data;
          setFormData({
            book_no: bookData.book_no,
            book_level: String(bookData.level_id), 
            book_lesson: bookData.book_lesson,
            book_name: bookData.alias,
            show_beads: bookData.show_beads || 0,
            book: null, 
          });
        } else {
          throw new Error(
            bookRes.data.message || "Could not fetch book details"
          );
        }
      } catch (error) {
        console.error("Failed to fetch page data:", error);
        Swal.fire(
          "Error",
          "Failed to load book data. Please go back and try again.",
          "error"
        );
        navigate("/all-books");
      } finally {
        setIsPageLoading(false);
      }
    };

    fetchPageData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
  };

  const handleFileChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      book: e.target.files[0],
    }));
  };

 const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    const data = new FormData();
   data.append("book_id", id);
    data.append("book_no", formData.book_no);
    data.append("book_level", formData.book_level);
    data.append("book_lesson", formData.book_lesson);
    data.append("book_name", formData.book_name);
    data.append("show_beads", formData.show_beads);

    if (formData.book) {
      data.append("book", formData.book);
    }

    try {
      const response = await axios.post(API_URLS.UPDATE_BOOK, data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${TOKEN}`,
        },
      });

      if (response.data && response.data.status) {
        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Book updated successfully.",
          timer: 2000,
          showConfirmButton: false,
        });
        navigate("/all-books");
      } else {
        throw new Error(response.data.message || "Something went wrong.");
      }
    }catch (error) {
      const errorData = error.response?.data;
      if (errorData && errorData.errors) {
        const formattedErrors = Object.keys(errorData.errors).reduce(
          (acc, key) => {
            acc[key] = errorData.errors[key][0];
            return acc;
          },
          {}
        );
        setErrors(formattedErrors);
        Swal.fire("Validation Error", "Please check the form fields.", "error");
      } else {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: errorData?.message || "Failed to update book.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isPageLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" /> <h4 className="ms-3">Loading Book...</h4>
      </div>
    );
  }

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/all-books">All Books</Link>
          </li>
          <li className="breadcrumb-item active">Edit Book</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
              <Card.Title>Edit Book: {formData.book_name}</Card.Title>
            </Card.Header>
            <Card.Body>
              <Form noValidate onSubmit={handleSubmit}>
                <Row className="mb-3">
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Calibre No *</Form.Label>
                      <Form.Control
                        type="number"
                        name="book_no"
                        value={formData.book_no}
                        onChange={handleChange}
                        isInvalid={!!errors.book_no}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.book_no}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                   <Col md={3}>
                    <Form.Group>
                      <Form.Label>Calibre (Level) *</Form.Label>
                      <Form.Select
                        name="book_level"
                        value={formData.book_level}
                        onChange={handleChange}
                        isInvalid={!!errors.book_level}
                      >
                        <option value="">Select Level</option>
                        {levels.map((level) => (
                          <option key={level.id} value={level.id}>
                            {level.name}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.book_level}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Lesson *</Form.Label>
                      <Form.Select
                        name="book_lesson"
                        value={formData.book_lesson}
                        onChange={handleChange}
                        isInvalid={!!errors.book_lesson}
                      >
                        <option value="">Select Lesson</option>
                        {[...Array(20).keys()].map((i) => (
                          <option key={i + 1} value={i + 1}>
                            Lesson {i + 1}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.book_lesson}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Show beads *</Form.Label>
                      <div
                        className="d-flex align-items-center gap-3"
                        style={{ height: "36px" }}
                      >
                        <Form.Check
                          inline
                          type="radio"
                          label="Yes"
                          name="show_beads"
                          value="1"
                          checked={formData.show_beads === "1"}
                          onChange={handleChange}
                        />
                        <Form.Check
                          inline
                          type="radio"
                          label="No"
                          name="show_beads"
                          value="0"
                          checked={formData.show_beads === "0"}
                          onChange={handleChange}
                        />
                      </div>
                      {errors.show_beads && (
                        <div className="invalid-feedback d-block">{errors.show_beads}</div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col>
                    <Form.Group>
                      <Form.Label>Book Name *</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter the book alias/name"
                        name="book_name"
                        value={formData.book_name}
                        onChange={handleChange}
                        isInvalid={!!errors.book_name}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.book_name}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col>
                    <Form.Group>
                      <Form.Label>Update Questions (Optional)</Form.Label>
                      <Form.Control
                        type="file"
                        name="book"
                        onChange={handleFileChange}
                        isInvalid={!!errors.book}
                        accept=".csv,.xlsx,.xls"
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.book}
                      </Form.Control.Feedback>
                      <Form.Text className="text-muted">
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>

                <div className="text-end">
                  <Button
                    variant="secondary"
                    className="me-2"
                    style={{ backgroundColor: "#6c757d" }}
                    onClick={() => navigate("/all-books")}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    type="submit"
                    disabled={isLoading}
                    style={{
                      backgroundColor: "#8dc143",
                      borderColor: "#8dc143",
                    }}
                  >
                    {isLoading ? (
                      <>
                        <Spinner as="span" size="sm" /> Updating...
                      </>
                    ) : (
                      "Update Book"
                    )}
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

export default EditBook;
