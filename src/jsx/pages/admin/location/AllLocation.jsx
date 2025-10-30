import React, { useState, useEffect, useCallback } from "react";
import {
  Row,
  Col,
  Card,
  Button,
  Table,
  InputGroup,
  Form,
} from "react-bootstrap";
import { Link,useLocation, useNavigate  } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import { API_URLS } from "../../../constant/Constants";
import { TOKEN } from "../../../constant/Token";

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
     document.title = "Locations | Prodigy Academy";
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

const AllLocations = () => {
  const isMobile = window.innerWidth <= 768;

  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  // const [paginationData, setPaginationData] = useState(null);
  // const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const location = useLocation();
  const navigate = useNavigate();

  const fetchLocations = useCallback(async () => {
    if (!TOKEN) {
      setLoading(false);
      return;
    }
    setLoading(true);

    // const url = `${API_URLS.GET_ALL_LOCATIONS}?page=${currentPage}&search=${debouncedSearchTerm}`;
    const url = `${API_URLS.GET_ALL_LOCATIONS}?search=${debouncedSearchTerm}`;

    try {
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${TOKEN}` },
      });
      const responseData = response.data.data;
      if (responseData && Array.isArray(responseData)) {
        setLocations(responseData);
        // setPaginationData(responseData);
      } else {
        setLocations([]);
        // setPaginationData(null);
      }
    } catch (error) {
      console.error("Locations edukum pothu error:", error);
      setLocations([]);
      // setPaginationData(null);
    } finally {
      setLoading(false);
    }
  // }, [currentPage, debouncedSearchTerm]);
  }, [debouncedSearchTerm]);

  useEffect(() => {
  //   fetchLocations(currentPage);
  // }, [fetchLocations,currentPage]);
    fetchLocations();
  }, [fetchLocations]);

  // useEffect(() => {
  //   if (debouncedSearchTerm) {
  //     setCurrentPage(1);
  //   }
  // }, [debouncedSearchTerm]);

 useEffect(() => {
    if (location.state && location.state.refresh) {
      console.log("Refresh signal received! Refetching locations...");
      fetchLocations();
      navigate(location.pathname, { replace: true, state: {} });
    }
  // }, [location.state, fetchLocations, navigate, currentPage]);
  }, [location.state, fetchLocations, navigate]);

  const handleDelete = (locationId, locationName) => {
    Swal.fire({
      title: `Are you sure?`,
      text: `Do you really want to delete "${locationName}"? This process cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await axios.post(
            API_URLS.DELETE_LOCATION,
            { id: locationId },
            {
              headers: { Authorization: `Bearer ${TOKEN}` },
            }
          );

          if (response.data && response.data.status) {
            Swal.fire(
              "Deleted!",
              "The location has been deleted permanently.",
              "success"
            ).then(() => {
              fetchLocations();
            });
          } else {
            Swal.fire(
              "Failed!",
              response.data.message || "Could not delete location.",
              "error"
            );
          }
        } catch (err) {
          const errorMessage =
            err.response?.data?.message || "An error occurred during deletion.";
          Swal.fire("Error!", errorMessage, "error");
        }
      }
    });
  };

  // const handlePageChange = (pageNumber) => {
  //   if (
  //     paginationData &&
  //     pageNumber > 0 &&
  //     pageNumber <= paginationData.last_page
  //   ) {
  //     setCurrentPage(pageNumber);
  //   }
  // };

  // const renderPaginationItems = () => {
  //   if (!paginationData) return null;
  //   const totalPages = paginationData.last_page;
  //   const items = [];
  //   const maxPagesToShow = 5;
  //   let startPage, endPage;
  //   if (totalPages <= maxPagesToShow) {
  //     startPage = 1;
  //     endPage = totalPages;
  //   } else {
  //     if (currentPage <= Math.ceil(maxPagesToShow / 2)) {
  //       startPage = 1;
  //       endPage = maxPagesToShow;
  //     } else if (currentPage + Math.floor(maxPagesToShow / 2) >= totalPages) {
  //       startPage = totalPages - maxPagesToShow + 1;
  //       endPage = totalPages;
  //     } else {
  //       startPage = currentPage - Math.floor(maxPagesToShow / 2);
  //       endPage = currentPage + Math.floor(maxPagesToShow / 2);
  //     }
  //   }
  //   const paginationButtonStyle = {
  //     color: "#000",
  //     padding: "0.5rem 0.75rem",
  //     textDecoration: "none",
  //   };
  //   const paginationButtonActiveStyle = {
  //     color: "#8dc143",
  //     fontWeight: "bold",
  //     padding: "0.5rem 0.75rem",
  //     textDecoration: "none",
  //   };
  //   items.push(
  //     <Button
  //       key="prev"
  //       variant="link"
  //       onClick={() => handlePageChange(currentPage - 1)}
  //       disabled={currentPage === 1}
  //       style={paginationButtonStyle}
  //     >
  //       &laquo;
  //     </Button>
  //   );
  //   if (startPage > 1) {
  //     items.push(
  //       <Button
  //         key={1}
  //         variant="link"
  //         onClick={() => handlePageChange(1)}
  //         style={paginationButtonStyle}
  //       >
  //         1
  //       </Button>
  //     );
  //     if (startPage > 2) {
  //       items.push(
  //         <span key="start-ellipsis" className="mx-1">
  //           ...
  //         </span>
  //       );
  //     }
  //   }
  //   for (let i = startPage; i <= endPage; i++) {
  //     items.push(
  //       <Button
  //         key={i}
  //         variant="link"
  //         onClick={() => handlePageChange(i)}
  //         style={
  //           i === currentPage
  //             ? paginationButtonActiveStyle
  //             : paginationButtonStyle
  //         }
  //       >
  //         {i}
  //       </Button>
  //     );
  //   }
  //   if (endPage < totalPages) {
  //     if (endPage < totalPages - 1) {
  //       items.push(
  //         <span key="end-ellipsis" className="mx-1">
  //           ...
  //         </span>
  //       );
  //     }
  //     items.push(
  //       <Button
  //         key={totalPages}
  //         variant="link"
  //         onClick={() => handlePageChange(totalPages)}
  //         style={paginationButtonStyle}
  //       >
  //         {totalPages}
  //       </Button>
  //     );
  //   }
  //   items.push(
  //     <Button
  //       key="next"
  //       variant="link"
  //       onClick={() => handlePageChange(currentPage + 1)}
  //       disabled={currentPage === totalPages}
  //       style={paginationButtonStyle}
  //     >
  //       &raquo;
  //     </Button>
  //   );
  //   return items;
  // };

  return (
    <>
      <div className="page-titles">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Home</Link>
          </li>
          <li className="breadcrumb-item active">Locations</li>
        </ol>
      </div>

      <Row>
        <Col lg={12}>
          <Card>
           <Card.Header className="d-flex flex-column flex-md-row justify-content-between align-items-center">
              {/* Left: Title + Search */}
              <div className="d-flex flex-wrap align-items-center gap-2">
                <Card.Title className="mb-2 mb-md-0">All Locations</Card.Title>
                <InputGroup style={{ width: "250px" }}>
                  <InputGroup.Text>
                    <i className="bi bi-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="search"
                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </div>

              {/* Right: Create Button */}
              <div>
                <Link
                  to="/create-location"
                  className="btn btn-primary"
                  style={{ backgroundColor: "#16A34A", borderColor: "#16A34A" }}
                >
                  <i className="bi bi-plus-lg me-1"></i>Create
                </Link>
              </div>
            </Card.Header>

            <Card.Body>
              <Table responsive striped>
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Students</th>
                    <th>Concepts</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center">
                        Loading...
                      </td>
                    </tr>
                  ) : locations.length > 0 ? (
                    locations.map((loc, index) => (
                      <tr key={loc.id}>
                        <td>{index + 1}</td>
                        <td>{loc.name}</td>
                        <td>{loc.type}</td>
                        <td>{loc.students_count}</td>
                       <td>{loc.concepts_count}</td>
                        <td>
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <Link to={`/edit-location/${loc.id}`}>
                              <Button
                                variant="primary"
                                size="sm"
                                style={{
                                  backgroundColor: "#8dc143",
                                  borderColor: "#8dc143",
                                }}
                              >
                                <i className="bi bi-pencil-fill"></i>
                              </Button>
                            </Link>
                            <Link to={`/concept-mapping/${loc.id}`}>
                              <Button
                                size="sm"
                                style={{
                                  backgroundColor: "#7E4BF4",
                                  borderColor: "#7E4BF4",
                                }}
                              >
                                <i className="bi bi-gear-fill"></i>
                              </Button>
                            </Link>
                            {/* <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDelete(loc.id, loc.name)}
                            >
                              <i className="bi bi-trash-fill"></i>
                            </Button> */}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No locations found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card.Body>

            {/* {!loading &&
              paginationData &&
              paginationData.total > paginationData.per_page && (
                <Card.Footer
                  className="d-flex justify-content-center align-items-center"
                  style={{ backgroundColor: "transparent", border: "none" }}
                >
                  {renderPaginationItems()}
                </Card.Footer>
              )} */}
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AllLocations;