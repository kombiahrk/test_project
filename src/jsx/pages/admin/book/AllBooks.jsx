import React, { useState, useEffect, useCallback } from "react";
import {
  Row,
  Col,
  Card,
  Button,
  Table,
  InputGroup,
  Form,
  Spinner,
  Alert,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
     document.title = "All Books | Prodigy Academy";
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

const AllBooks = () => {
  const isMobile = window.innerWidth <= 768;

  // States
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationData, setPaginationData] = useState(null);

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    setError("");
    if (!TOKEN) {
      setError("Login session not found. Please login again.");
      setIsLoading(false);
      return;
    }

    try {
      const url = new URL(API_URLS.GET_ALL_BOOKS);
      url.searchParams.append("page", currentPage);
      if (debouncedSearchTerm) {
        url.searchParams.append("search", debouncedSearchTerm);
      }

      const response = await axios.get(url.toString(), {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });

      if (response.data && response.data.status) {
        const responseData = response.data.data;
        const bookList = responseData?.data || [];
        
        setBooks(Array.isArray(bookList) ? bookList : []);
        setPaginationData(responseData);
        
        if (bookList.length === 0) {
          setError("No books found.");
        }
      } else {
        throw new Error(response.data.message || "Failed to fetch books.");
      }
    } catch (err) {
      setError("Failed to fetch data. Please check the API and try again.");
      console.error("Fetch Error:", err);
      setBooks([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearchTerm]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);
  
  useEffect(() => {
    if (debouncedSearchTerm) {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm]);

//   const handleDelete = (bookId, bookName) => {
//     Swal.fire({
//       title: "Are you sure?",
//       text: `Do you really want to delete "${bookName}"?`,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#d33",
//       cancelButtonColor: "#3085d6",
//       confirmButtonText: "Yes, delete it!",
//     }).then(async (result) => {
//       if (result.isConfirmed) {
//         try {
//           const response = await axios.post(
//             API_URLS.DELETE_BOOK,
//             { id: bookId },
//             { headers: { Authorization: `Bearer ${TOKEN}` } }
//           );
//           if (response.data && response.data.status) {
//             Swal.fire("Deleted!", "The book has been deleted.", "success").then(() => fetchBooks());
//           } else {
//             Swal.fire("Failed!", response.data.message || "Could not delete the book.", "error");
//           }
//         } catch (err) {
//           Swal.fire("Error!", err.response?.data?.message || "An error occurred.", "error");
//         }
//       }
//     });
//   };

  const handlePageChange = (pageNumber) => {
    if (paginationData && pageNumber > 0 && pageNumber <= paginationData.last_page) {
      setCurrentPage(pageNumber);
    }
  };

  const renderPaginationItems = () => {
    if (!paginationData || !paginationData.links) return null;
    return paginationData.links.map((link, index) => (
      <Button
        key={index}
        variant="link"
        onClick={() => link.url && handlePageChange(new URL(link.url).searchParams.get('page'))}
        disabled={!link.url}
        className={link.active ? 'fw-bold text-primary' : 'text-dark'}
        dangerouslySetInnerHTML={{ __html: link.label }}
      />
    ));
  };

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
          <li className="breadcrumb-item active">All Books</li>
        </ol>
        
      </div>

      <Row>
        <Col lg={12}>
          <Card>
            <Card.Header>
             <div
                style={{
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  alignItems: isMobile ? "stretch" : "center",
                  justifyContent: "space-between",
                  width: "100%",
                  gap: "1rem",
                }}
              >
                {/* Left side: Title + Search */}
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                  <Card.Title className="mb-0">All Books</Card.Title>
                  <InputGroup style={{ width: "250px" }}>
                    <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                    <Form.Control
                      type="search"
                      placeholder="Search books..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </div>

                {/* Right side: Create button */}
                <div style={{ display: "flex", justifyContent: isMobile ? "flex-start" : "flex-end" }}>
                  <Link
                    to="/create-book"
                    className="btn btn-primary"
                    style={{ backgroundColor: "#26c6da", borderColor: "#26c6da" }}
                  >
                    <i className="bi bi-plus-lg me-1"></i>Create
                  </Link>
                </div>
              </div>

            </Card.Header>
            <Card.Body>
              {error && !isLoading && books.length === 0 && (
                <Alert variant="info">{error}</Alert>
              )}
              <Table responsive striped>
                <thead>
                  <tr>
                    {/* <th>No</th> */}
                    <th>Calibre</th>
                    <th>Name</th>
                    <th>Calibre No</th>
                    <th>Lesson</th>
                    <th>Questions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan="7" className="text-center p-5"><Spinner animation="border" /></td></tr>
                  ) : books.length > 0 ? (
                    books.map((book, index) => (
                      <tr key={book.id}>
                        {/* <td>{paginationData.from + index}</td> */}
                        <td>{book.level_name}</td>
                        <td>{book.name}</td>
                        <td>{book.book_no}</td>
                        <td>{book.book_lesson}</td>
                        <td>{book.total_questions}</td>
                        <td>
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <Link to={`/admin/books/show/${book.id}`}>
                              <Button variant="primary" size="sm" style={{ backgroundColor: '#3f51b5', borderColor: '#3f51b5' }} title="View Book">
                                <i className="bi bi-eye-fill"></i>
                              </Button>
                            </Link>
                            <Link to={`/edit-book/${book.id}`}>
                              <Button variant="secondary" size="sm" style={{ backgroundColor: '#7e57c2', borderColor: '#7e57c2' }} title="Edit Book">
                                <i className="bi bi-pencil-fill"></i>
                              </Button>
                            </Link>
                            {/* <Button variant="danger" size="sm" onClick={() => handleDelete(book.id, book.name)} title="Delete Book">
                              <i className="bi bi-trash-fill"></i>
                            </Button> */}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    !isLoading && <tr><td colSpan="7" className="text-center p-5">No matching books found.</td></tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>

            {!isLoading && paginationData && paginationData.total > paginationData.per_page && (
              <Card.Footer className="d-flex justify-content-center align-items-center" style={{ backgroundColor: "transparent", border: "none" }}>
                {renderPaginationItems()}
              </Card.Footer>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllBooks;