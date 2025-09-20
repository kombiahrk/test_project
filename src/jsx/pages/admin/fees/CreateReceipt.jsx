import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Form, Button, InputGroup, Table, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { TOKEN } from "../../../constant/Token"; 
import { fetchStudentsApi, fetchLocationsApi, fetchConceptsApi } from "./FeesApi";

const CreateReceipt = () => {
    const [students, setStudents] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(false);
     const [concepts, setConcepts] = useState([]);  
    const [selectedLocation, setSelectedLocation] = useState(""); 
     const fetchStudents = async () => {
        setLoading(true);
        try {
            const data = await fetchStudentsApi();
            console.log("✅ Students API Response:", data);

            if (data && data.status) {
                setStudents(data.data.students);
            } else {
                setStudents([]);
            }
        } catch (error) {
            setStudents([]);
        } finally {
            setLoading(false);
        }
    };

 const fetchLocations = async () => {
        try {
            const locationsdata = await fetchLocationsApi();
            console.log("✅ Locations API Response:", locationsdata);

            if (locationsdata && locationsdata.status) {
                setLocations(locationsdata.data);
            } else {
                setLocations([]);
            }
        } catch (error) {
            setLocations([]);
        }
    };

 const fetchConcepts = async (locationId) => {
        try {
            const conceptsData = await fetchConceptsApi(locationId);
            console.log("✅ Concepts API Response:", conceptsData);

            if (conceptsData && conceptsData.status) {
                setConcepts(conceptsData.data);
            } else {
                setConcepts([]);
            }
        } catch (error) {
            setConcepts([]);
        }
    };

    useEffect(() => {
        console.log("🔄 useEffect triggered... fetching locations & students");
        fetchLocations();
        fetchStudents(); 
    }, []);

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active">Fee Info</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <Card.Title>Enter Fee Info</Card.Title>
                        </Card.Header>
                        <Card.Body>
                            <Form onSubmit={(e) => { e.preventDefault(); fetchStudents(); }}>
                                <Row className="align-items-end">
                                    {/* Month Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Month</Form.Label>
                                            <Form.Select defaultValue="Sep">
                                                <option>Jan</option>
                                                <option>Feb</option>
                                                <option>Mar</option>
                                                <option>Apr</option>
                                                <option>May</option>
                                                <option>Jun</option>
                                                <option>Jul</option>
                                                <option>Aug</option>
                                                <option>Sep</option>
                                                <option>Oct</option>
                                                <option>Nov</option>
                                                <option>Dec</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Year Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Year</Form.Label>
                                            <Form.Select defaultValue="2025">
                                                <option>2023</option>
                                                <option>2024</option>
                                                <option>2025</option>
                                                <option>2026</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                
                                  <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Location</Form.Label>
                                            <Form.Select
                                                value={selectedLocation}
                                                onChange={(e) => {
                                                    const locId = e.target.value;
                                                    setSelectedLocation(locId);
                                                    if (locId) {
                                                        fetchConcepts(locId); 
                                                    } else {
                                                        setConcepts([]);
                                                    }
                                                }}
                                            >
                                                <option value="">All Location</option>
                                                {locations.map((loc) => (
                                                    <option key={loc.id} value={loc.id}>
                                                        {loc.name}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Concepts</Form.Label>
                                            <Form.Select>
                                                <option value="">All Concepts</option>
                                                {concepts.map((concept) => (
                                                    <option key={concept.id} value={concept.id}>
                                                        {concept.name}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col xl={1} lg={2} md={2} sm={6} className="mb-3">
                                        <Button type="submit" variant="primary">Submit</Button>
                                    </Col>
                                    
                                    <Col xl={3} lg={4} md={6} sm={12} className="mb-3 ms-auto" style={{ width: "23%" }}>
                                        <Row className="align-items-center">
                                            <Col sm={8}>
                                                <InputGroup>
                                                    <Form.Control type="text" placeholder="Search table" />
                                                </InputGroup>
                                            </Col>
                                            <Col sm={4}>
                                                <Button variant="primary" className="w-100">
                                                    <i className="bi bi-download"></i>
                                                </Button>
                                            </Col>
                                        </Row>
                                    </Col>
                                </Row>
                            </Form>
                            <div className="mt-4" style={{ overflowX: "auto" }}>
                                {loading ? (
                                    <div className="text-center"><Spinner animation="border" /></div>
                                ) : (
                                   <Table striped hover responsive className="custom-table">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Branch</th>
                                            <th>Name</th>
                                            <th>Calibre</th>
                                            <th>Status</th>
                                            <th>Date</th> 
                                            <th>Amount</th>
                                            <th>Payment Mode</th>
                                             <th>Plan</th>
                                            <th>Note</th>
                                            <th>Release</th>
                                        </tr>
                                    </thead>
                                   <tbody>
                                        {students.length > 0 ? students.map((s, i) => (
                                       <tr key={`${s.id}-${i}`}>
                                            <td>{i + 1}</td>
                                            <td>{s.location}</td>
                                            <td>
                                                {s.name}
                                                <br />
                                                {s.roll_no}
                                                <br />
                                                {s.contact_1}
                                            </td>
                                            <td>{s.level}</td>
                                            <td>
                                                {s.payment?.amount && s.payment.amount > 0 
                                                    ? s.payment.amount 
                                                    : "Not Paid"}
                                            </td>
                                           <td>
                                            <input
                                                type="date"
                                                className="form-control"
                                            
                                                value={
                                                s.paymentDate && /^\d{4}-\d{2}-\d{2}$/.test(s.paymentDate)
                                                    ? s.paymentDate
                                                    : ""
                                                }
                                                onChange={(e) => {
                                                const newDate = e.target.value;
                                                setStudents((prev) =>
                                                    prev.map((st) =>
                                                    st.id === s.id ? { ...st, paymentDate: newDate } : st
                                                    )
                                                );
                                                }}
                                            />
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    value={s.enteredAmount || ""}
                                                    onChange={(e) => {
                                                    const newAmount = e.target.value;
                                                    setStudents(prev =>
                                                        prev.map(st =>
                                                        st.id === s.id ? { ...st, enteredAmount: newAmount } : st
                                                        )
                                                    );
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                <select
                                                    className="form-select"
                                                    value={s.paymentMode || ""}
                                                    onChange={(e) => {
                                                    const newMode = e.target.value;
                                                    setStudents(prev =>
                                                        prev.map(st =>
                                                        st.id === s.id ? { ...st, paymentMode: newMode } : st
                                                        )
                                                    );
                                                    }}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="Cash">Cash</option>
                                                    <option value="Card">Card</option>
                                                    <option value="UPI">UPI</option>
                                                    <option value="Bank Transfer">Bank Transfer</option>
                                                </select>
                                            </td>
                                              <td>
                                                <select
                                                    className="form-select"
                                                    value={s.paymentMode || ""}
                                                      style={{ minWidth: "100px" }} 
                                                    onChange={(e) => {
                                                    const newMode = e.target.value;
                                                    setStudents(prev =>
                                                        prev.map(st =>
                                                        st.id === s.id ? { ...st, paymentMode: newMode } : st
                                                        )
                                                    );
                                                    }}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="1">1</option>
                                                    <option value="2">2</option>
                                                    <option value="3">3</option>
                                                </select>
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                     style={{ minWidth: "200px" }} 
                                                    value={s.note || ""}
                                                    onChange={(e) => {
                                                        const newNote = e.target.value;
                                                        setStudents(prev =>
                                                            prev.map(st =>
                                                                st.id === s.id ? { ...st, note: newNote } : st
                                                            )
                                                        );
                                                    }}
                                                />
                                            </td>
                                            <td>
                                                <select
                                                    className="form-select"
                                                    value={s.release || ""}
                                                     style={{ minWidth: "100px" }} 
                                                    onChange={(e) => {
                                                        const newRelease = e.target.value;
                                                        setStudents(prev =>
                                                            prev.map(st =>
                                                                st.id === s.id ? { ...st, release: newRelease } : st
                                                            )
                                                        );
                                                    }}
                                                >
                                                    <option value="">Select</option>
                                                    <option value="Yes">Yes</option>
                                                    <option value="No">No</option>
                                                </select>
                                            </td>
                                        </tr>
                                        )) : (
                                        <tr>
                                            <td colSpan="10" className="text-center">No students found</td>
                                        </tr>
                                        )}
                                    </tbody>
                                    </Table>
                                )}
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default CreateReceipt;
