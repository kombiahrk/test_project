import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Form, InputGroup, Table, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { TOKEN } from "../../../constant/Token"; 
import { fetchStudentsApi, fetchLocationsApi, fetchConceptsApi } from "./FeesApi";
import { API_URLS } from "../../../constant/Constants";
import DatePicker from "react-datepicker";
import "bootstrap-icons/font/bootstrap-icons.css";

  
const CreateReceipt = () => {
    const [students, setStudents] = useState([]);
    const [locations, setLocations] = useState([]);
    const [concepts, setConcepts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedLocation, setSelectedLocation] = useState(""); 
    const [selectedConcept, setSelectedConcept] = useState("");
    const [selectedpaymentstatus, setselectedpaymentstatus] = useState("");
    const [selectedpaymentmode, setselectedpaymenmode] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); 
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); 
    const [searchText, setSearchText] = useState("");
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedfromDate, setSelectedfromDate] = useState(null);
    const [selectedtoDate, setSelectedtoDate] = useState(null);
    const [totalAmount, setTotalAmount] = useState(0);


    const fetchStudents = async () => {
        setLoading(true);
        try {
            const payload = {
                month: selectedMonth,
                year: selectedYear,
                search: searchText,
                payment_status: selectedpaymentstatus,
                payment_mode: selectedpaymentmode,
                receipt_from_date: selectedfromDate,
                receipt_to_date: selectedtoDate,
            };
            if (selectedLocation) payload.location = selectedLocation;
            if (selectedConcept) payload.concept_id = selectedConcept;
            

            const data = await fetchStudentsApi(payload);
            console.log("✅ Students API Response:", data);

            if (data && data.status) {
                 setStudents(data.data.students.map(st => ({ ...st })));
                 setTotalAmount(data.data.total_amount || 0);
            } else {
                setStudents([]);
            }
        } catch (error) {
            setStudents([]);
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchLocations = async () => {
        try {
            const locationsData = await fetchLocationsApi();
            console.log("✅ Locations API Response:", locationsData);
            if (locationsData && locationsData.status) {
                setLocations(locationsData.data);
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
         document.title = "Fee Info | Prodigy Academy";
        fetchLocations();
        fetchStudents();
    }, []);

    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            fetchStudents();
        }, 500); 
        return () => clearTimeout(delayDebounce);
    }, [selectedMonth, selectedYear, selectedLocation, selectedConcept,
        searchText, selectedpaymentstatus, selectedpaymentmode, selectedfromDate, selectedtoDate]);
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
                            <Form>
                                <Row className="align-items-end">
                                    {/* Month */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Month</Form.Label>
                                            <Form.Select 
                                                value={selectedMonth}
                                                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                                            >
                                                <option value={1}>Jan</option>
                                                <option value={2}>Feb</option>
                                                <option value={3}>Mar</option>
                                                <option value={4}>Apr</option>
                                                <option value={5}>May</option>
                                                <option value={6}>Jun</option>
                                                <option value={7}>Jul</option>
                                                <option value={8}>Aug</option>
                                                <option value={9}>Sep</option>
                                                <option value={10}>Oct</option>
                                                <option value={11}>Nov</option>
                                                <option value={12}>Dec</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Year */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Year</Form.Label>
                                            <Form.Select 
                                                value={selectedYear} 
                                                onChange={(e) => setSelectedYear(Number(e.target.value))}
                                            >
                                                <option>2023</option>
                                                <option>2024</option>
                                                <option>2025</option>
                                                <option>2026</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                   {/* Location */}
                                        <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                            <Form.Group>
                                                <Form.Label>All Location</Form.Label>
                                            <Form.Select
                                            value={selectedLocation}
                                            onChange={(e) => {
                                                const locName = e.target.value; 
                                                setSelectedLocation(locName);
                                                setSelectedConcept(""); 
                                                const locObj = locations.find(loc => loc.name === locName);
                                                if (locObj) fetchConcepts(locObj.id);
                                                else setConcepts([]);
                                            }}
                                        >
                                            <option value="">All Location</option>
                                            {locations.map((loc) => (
                                                <option key={loc.id} value={loc.name}>{loc.name}</option>
                                            ))}
                                        </Form.Select>
                                            </Form.Group>
                                        </Col>
                                    {/* Concept */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Concepts</Form.Label>
                                            <Form.Select
                                                value={selectedConcept}
                                                onChange={(e) => setSelectedConcept(e.target.value)}
                                            >
                                                <option value="">All Concepts</option>
                                                {concepts.map((concept) => (
                                                    <option key={concept.id} value={concept.id}>
                                                        {concept.name}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Payment mode</Form.Label>
                                            <Form.Select
                                                value={selectedpaymentmode}
                                                    onChange={(e) => setselectedpaymenmode(e.target.value)}
                                                >
                                               <option value="">All Mode</option>
                                               <option value="Cash">Cash</option>
                                               <option value="Card">Card</option>
                                               <option value="UPI">UPI</option>
                                              <option value="Bank Transfer">Bank Transfer</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                     <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Payment Status</Form.Label>
                                            <Form.Select
                                                value={selectedpaymentstatus}
                                                    onChange={(e) => setselectedpaymentstatus(e.target.value)}
                                                   
                                                >  
                                               <option value="">All Status</option>
                                               <option value="paid">Paid</option>
                                               <option value="unpaid">Unpaid</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                        <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                            <Form.Group>
                                                <Form.Label>Receipt From</Form.Label>
                                                <DatePicker
                                                selected={selectedfromDate}
                                                onChange={(date) => setSelectedfromDate(date)}
                                                dateFormat="yyyy-MM-dd"
                                                className="form-control"
                                                placeholderText="From date"
                                                />
                                            </Form.Group>
                                            </Col>

                                            <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                            <Form.Group>
                                                <Form.Label>Receipt To</Form.Label>
                                                <DatePicker
                                                selected={selectedtoDate}
                                                onChange={(date) => setSelectedtoDate(date)}
                                                dateFormat="yyyy-MM-dd"
                                                className="form-control"
                                                placeholderText="To date"
                                                />
                                            </Form.Group>
                                            </Col>
                                             <Col xl={2} lg={3} md={4} sm={6} className="mb-3 text-center">
                                                <div>
                                                    <div style={{ fontWeight: 'bold' }}>Total Amount:</div>
                                                    <div style={{ fontSize: '1.2rem', marginTop: '0.25rem' }}>
                                                    ₹{totalAmount.toLocaleString()}
                                                    </div>
                                                </div>
                                            </Col>
                                    {/* Search */}
                                      <Col xl={3} lg={4} md={6} sm={12} className="mb-3 ms-auto" style={{ width: "30%" }}>
                                        <InputGroup>
                                            <Form.Control
                                                type="text"
                                                placeholder="Search by Name or Roll No"
                                                value={searchText}
                                                onChange={(e) => setSearchText(e.target.value)}
                                            />
                                        </InputGroup>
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
                                                <th>Fees</th>
                                                <th>Status</th>
                                                <th>Receipt Date</th> 
                                                <th>Amount</th>
                                                <th>Balance Amount</th>
                                                <th>Payment Mode</th>
                                                <th>Plan</th>
                                                <th>Start date</th>
                                                <th>End date</th>
                                                <th>Note</th>
                                                <th>Release</th>
                                                 <th>WhatsApp</th>
                                            </tr>
                                        </thead>
                                       <tbody>
                                            {students.length > 0 ? students.map((s, i) => (
                                                <tr key={`${s.id}-${s.concept_id}-${i}`}>
                                                <td>{i + 1}</td>
                                                <td>{s.location}<br />{s.concept_name}</td>
                                                <td>
                                                    {s.name}<br />{s.roll_no}<br />{s.contact_1}
                                                </td>
                                                <td>{s.level}</td>
                                                <td>{s.fees}</td>
                                                <td>{s.payment_status}</td>

                                                {/* Receipt Date */}
                                                <td>
                                                    <input
                                                    type="date"
                                                    className="form-control"
                                                    value={s.receipt_date || new Date().toISOString().split('T')[0]}
                                                    onChange={(e) => {
                                                        const newDate = e.target.value;
                                                        setStudents(prev =>
                                                        prev.map((st, idx) =>
                                                            idx === i ? { ...st, receipt_date: newDate } : st
                                                        )
                                                        );
                                                    }}
                                                    />
                                                </td>

                                                {/* Amount */}
                                                <td>
                                                    <input
                                                    type="number"
                                                    className="form-control"
                                                    style={{ minWidth: "100px" }}
                                                    value={s.amount || ""}
                                                    onChange={(e) => {
                                                        const newAmount = e.target.value;
                                                        setStudents(prev =>
                                                        prev.map((st, idx) =>
                                                            idx === i ? { ...st, amount: newAmount } : st
                                                        )
                                                        );
                                                    }}
                                                    />
                                                </td>

                                                 <td>
                                                    <input
                                                    type="number"
                                                    className="form-control"
                                                    style={{ minWidth: "100px" }}
                                                    value={s.balance_amount || ""}
                                                   
                                                    />
                                                </td>

                                                {/* Payment Mode */}
                                                <td>
                                                    <select
                                                    className="form-select"
                                                    value={s.mode || ""}
                                                    onChange={(e) => {
                                                        const newMode = e.target.value;
                                                        setStudents(prev =>
                                                        prev.map((st, idx) =>
                                                            idx === i ? { ...st, mode: newMode } : st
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

                                                {/* Plan */}
                                                <td>
                                                    <select
                                                    className="form-select"
                                                    value={s.plan_month || ""}
                                                    style={{ minWidth: "100px" }}
                                                    onChange={(e) => {
                                                        const newPlan = e.target.value;
                                                        setStudents(prev =>
                                                        prev.map((st, idx) =>
                                                            idx === i ? { ...st, plan_month: newPlan } : st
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

                                                {/* Start Date */}
                                                <td>
                                                    <input
                                                    type="date"
                                                    className="form-control"
                                                    value={
                                                        s.start_date ||
                                                        `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-01`
                                                    }
                                                    onChange={(e) => {
                                                        const newDate = e.target.value;
                                                        setStudents(prev =>
                                                        prev.map((st, idx) =>
                                                            idx === i ? { ...st, start_date: newDate } : st
                                                        )
                                                        );
                                                    }}
                                                    />
                                                </td>

                                                {/* End Date */}
                                                <td>
                                                    <input
                                                    type="date"
                                                    className="form-control"
                                                    value={s.end_date || ""}
                                                    onChange={(e) => {
                                                        const newDate = e.target.value;
                                                        setStudents(prev =>
                                                        prev.map((st, idx) =>
                                                            idx === i ? { ...st, end_date: newDate } : st
                                                        )
                                                        );
                                                    }}
                                                    />
                                                </td>

                                                {/* Notes */}
                                                <td>
                                                    <input
                                                    type="text"
                                                    className="form-control"
                                                    style={{ minWidth: "200px" }}
                                                    value={s.notes || ""}
                                                    onChange={(e) => {
                                                        const newNote = e.target.value;
                                                        setStudents(prev =>
                                                        prev.map((st, idx) =>
                                                            idx === i ? { ...st, notes: newNote } : st
                                                        )
                                                        );
                                                    }}
                                                    />
                                                </td>

                                                {/* Release Button */}
                                                <td className="text-center">
                                                    <button
                                                    className="btn btn-success btn-sm"
                                                    onClick={async () => {
                                                        const payload = {
                                                        payment_id: s.payment_id,
                                                        user_id: s.id,
                                                        concept_id: s.concept_id,
                                                        receipt_date: s.receipt_date || new Date().toISOString().split('T')[0],
                                                        start_date: s.start_date || `${selectedYear}-${String(selectedMonth).padStart(2, "0")}-01`,
                                                        amount: s.amount,
                                                        mode_of_payment: s.mode,
                                                        plan_month: s.plan_month,
                                                        notes: s.notes,
                                                        release: 1,
                                                        };

                                                        try {
                                                        const response = await fetch(API_URLS.UPDATE_STUDENT_PAYMENT, {
                                                            method: "POST",
                                                            headers: {
                                                            "Content-Type": "application/json",
                                                            "Authorization": `Bearer ${TOKEN}`,
                                                            },
                                                            body: JSON.stringify(payload),
                                                        });

                                                        const data = await response.json();

                                                        if (!data.status) {
                                                            alert(data.message || "Something went wrong");
                                                        } else {
                                                            alert(data.message || "Release status saved successfully!");
                                                            fetchStudents();
                                                        }
                                                        } catch (err) {
                                                        console.error(err);
                                                        alert("Error updating release status");
                                                        }
                                                    }}
                                                    >
                                                    Confirm
                                                    </button>
                                                </td>
                                                    <td className="text-center">
                                                        {s.contact_1 ? (
                                                            <a
                                                            href={`https://wa.me/${s.contact_1.replace(/\D/g, "")}?text=${encodeURIComponent(
                                                                `Hello ${s.name},\n\n` +
                                                                `Here are your fee details:\n` +
                                                                `- Roll No: ${s.roll_no}\n` +
                                                                `- Location: ${s.location}\n` +
                                                                `- Concept: ${s.concept_name}\n` +
                                                                `- Fees: ₹${s.fees}\n` +
                                                                `- Paid Status: ${s.payment_status}\n` +
                                                                `- Balance: ₹${s.balance_amount || 0}\n` +
                                                                `- Receipt Date: ${s.receipt_date || "-"}`
                                                            )}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-success btn-sm"
                                                            >
                                                            <i className="bi bi-whatsapp"></i>
                                                            </a>
                                                        ) : (
                                                            <span>-</span>
                                                        )}
                                                        </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                <td colSpan="13" className="text-center">No students found</td>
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
