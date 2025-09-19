import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Form, Button, InputGroup, Table, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { TOKEN } from "../../constant/Token";

const CreateReceipt = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);

const fetchStudents = async () => {
    setLoading(true);
    try {
        const token = localStorage.getItem("token");

        const res = await fetch(
            "https://darkviolet-sardine-199164.hostingersite.com/api/get-students-payments-data",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${TOKEN}`,
                    "Content-Type": "application/json",
                },
            }
        );

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log("✅ API Response:", data);

        if (data && data.status) {
            setStudents(data.data.students);
        } else {
            console.warn("⚠️ API returned unexpected structure:", data);
        }
    } catch (error) {
        console.error("Error fetching students:", error);
    } finally {
        setLoading(false);
    }
};


    useEffect(() => {
        fetchStudents(); // Call API initially or move inside Submit handler if you want filtered call
    }, []);

    return (
        <>
            {/* Page Title Header */}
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
                                    
                                    {/* Location Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Location</Form.Label>
                                            <Form.Select>
                                                <option>All Location</option>
                                                {/* Add other locations here */}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Concepts Dropdown */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Concepts</Form.Label>
                                            <Form.Select>
                                                <option>All Concepts</option>
                                                {/* Add other concepts here */}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Submit Button */}
                                    <Col xl={1} lg={2} md={2} sm={6} className="mb-3">
                                        <Button type="submit" variant="primary">Submit</Button>
                                    </Col>
                                    
                                    <Col xl={3} lg={4} md={6} sm={12} className="mb-3 ms-auto">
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
                                   <Table striped  hover responsive className="custom-table">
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
                                         <th>Note</th>
                                         <th>Release</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.length > 0 ? students.map((s, i) => (
                                        <tr key={s.id}>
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
                                                value={s.paymentDate ? s.paymentDate.substring(0, 10) : ""}
                                                onChange={(e) => {
                                                    const newDate = e.target.value; // always YYYY-MM-DD
                                                    setStudents(prev =>
                                                    prev.map(st =>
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
                                                <input
                                                        type="text"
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
                                                    <option value="Cash">Yes</option>
                                                    <option value="Card">No</option>
                                                </select>
                                                </td>
                                            </tr>
                                            )) : (
                                            <tr>
                                                <td colSpan="7" className="text-center">No students found</td>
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
