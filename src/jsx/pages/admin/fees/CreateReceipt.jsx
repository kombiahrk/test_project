import React, { useEffect, useState, useRef } from 'react';
import { Row, Col, Card, Form, InputGroup, Table, Spinner, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { TOKEN } from "../../../constant/Token"; 
import { fetchStudentsApi, fetchLocationsApi, fetchConceptsApi } from "./FeesApi";
import { API_URLS } from "../../../constant/Constants";
import DatePicker from "react-datepicker";
import "bootstrap-icons/font/bootstrap-icons.css";
import GoToTopButton from "../../../components/GoToTopButton";
import { saveAs } from "file-saver";

const CreateReceipt = () => {
    const [students, setStudents] = useState([]);
    const [locations, setLocations] = useState([]);
    const [concepts, setConcepts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 25;

    const topScrollRef = useRef(null);
    const tableScrollRef = useRef(null);
    const tableContainerRef = useRef(null);
    const [tableWidth, setTableWidth] = useState(0);

    const [selectedLocation, setSelectedLocation] = useState(""); 
    const [selectedConcept, setSelectedConcept] = useState("");
    const [selectedPaymentStatus, setSelectedPaymentStatus] = useState("");
    const [selectedPaymentMode, setSelectedPaymentMode] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); 
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); 
    const [searchText, setSearchText] = useState("");
    const [selectedFromDate, setSelectedFromDate] = useState(null);
    const [selectedToDate, setSelectedToDate] = useState(null);
    const [totalAmount, setTotalAmount] = useState(0);
    const [bookissuetotal, setbookTotalAmount] = useState(0);
        const [finalamout, setfinalAmount] = useState(0);

    // Function to handle horizontal scroll with a smooth effect
    const scrollTable = (direction) => {
        const scrollAmount = 250; // Pixels to scroll per click
        if (tableScrollRef.current) {
            tableScrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    // Fetch students
     

const exportToCSV = () => {
    if (!students || students.length === 0) return;

    // Define CSV headers
    const headers = [
        "#",
        "Name",
        "Roll No",
        "Contact",
        "Concept",
        "Fees",
        "Status",
        "Receipt Date",
        "Collected Amount",
        "Balance Amount",
        "Card",
        "Cash",
        "UPI",
        "Plan",
        "Start Date",
        "End Date",
        "Note",
        "Release",
        "WhatsApp",
        "Branch",
        "Calibre"
    ];

    // Map rows
    const rows = students.map((s, idx) => [
        idx + 1,
        s.name,
        s.roll_no,
        s.contact_1,
        s.concept_name,
        s.fees,
        s.payment_status_payment || s.payment_status || "",
        s.receipt_date || "",
        s.amount || "",
        s.balance_amount || "",
        s.card || "",
        s.cash || "",
        s.upi || "",
        s.plan_month || "",
        s.start_date || "",
        s.end_date || "",
        s.notes || "",
        s.release || "",
        s.contact_1 ? `https://wa.me/${s.contact_1.replace(/\D/g,"")}` : "",
        s.location || "",
        s.level || ""
    ]);

    // Combine header + rows
    const csvContent = [
        headers.join(","), 
        ...rows.map(r => r.map(v => `"${v}"`).join(",")) 
    ].join("\n");

    // Download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `fee_info_${selectedMonth}_${selectedYear}.csv`);
};


    const fetchStudents = async () => {
        setLoading(true);
        try {
            const payload = {
                month: selectedMonth,
                year: selectedYear,
                search: searchText,
                payment_status: selectedPaymentStatus,
                payment_mode: selectedPaymentMode,
                // These are passed regardless of whether they are null/empty,
                // and the API handles the filtering if they contain values.
                receipt_from_date: selectedFromDate ? selectedFromDate.toISOString().split('T')[0] : null,
                receipt_to_date: selectedToDate ? selectedToDate.toISOString().split('T')[0] : null,
            };
            if (selectedLocation) payload.location = selectedLocation;
            if (selectedConcept) payload.concept_id = selectedConcept;

            const data = await fetchStudentsApi(payload);
            if (data && data.status) {
                setStudents(data.data.students.map(st => ({ ...st })));
                setTotalAmount(data.data.total_amount || 0);
                 setbookTotalAmount(data.data.book_issue_total_amount || 0);
               const finalamout = Number(data.data.total_amount) + Number(data.data.book_issue_total_amount);
                  setfinalAmount(finalamout);
                setCurrentPage(1);
            } else {
                setStudents([]);
            }
        } catch (error) {
            console.error(error);
            setStudents([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch locations
    const fetchLocations = async () => {
        try {
            const locationsData = await fetchLocationsApi();
            if (locationsData && locationsData.status) {
                setLocations(locationsData.data);
            } else {
                setLocations([]);
            }
        } catch {
            setLocations([]);
        }
    };

    // Fetch concepts based on location
    const fetchConcepts = async (locationId) => {
        try {
            const conceptsData = await fetchConceptsApi(locationId);
            if (conceptsData && conceptsData.status) {
                setConcepts(conceptsData.data);
            } else {
                setConcepts([]);
            }
        } catch {
            setConcepts([]);
        }
    };

    useEffect(() => {
        document.title = "Fee Info | Prodigy Academy";
        fetchLocations();
        // Initial fetch is needed to populate the table on load
        fetchStudents();
    }, []);

    // Sync horizontal scroll
    useEffect(() => {
        const topScroll = topScrollRef.current;
        const tableContainer = tableContainerRef.current;
        if (!topScroll || !tableScrollRef.current) return;

        const syncScroll = () => { tableScrollRef.current.scrollLeft = topScroll.scrollLeft; };
        topScroll.addEventListener('scroll', syncScroll);
        
        return () => topScroll.removeEventListener('scroll', syncScroll);
    }, []);

    // Fetch students when filters change
    useEffect(() => {
        const isDateFilterActive = selectedFromDate || selectedToDate;

        // If the user clears all filters (unlikely since month/year default), 
        // we'll still call the API to show default month/year data.
        // The condition below ensures that if anything in the dependencies changes, 
        // we debounce and fetch.
        const debounce = setTimeout(() => fetchStudents(), 500);
        return () => clearTimeout(debounce);

    }, [
        selectedMonth, 
        selectedYear, 
        selectedLocation, 
        selectedConcept, 
        searchText, 
        selectedPaymentStatus, 
        selectedPaymentMode, 
        selectedFromDate, 
        selectedToDate
    ]);

    // Pagination calculation
    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentStudents = students.slice(indexOfFirstRow, indexOfLastRow);
    const totalPages = Math.ceil(students.length / rowsPerPage);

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
                            {/* Filters */}
                            <Form>
                                <Row className="align-items-end">
                                    {/* Month */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Month</Form.Label>
                                            <Form.Select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
                                                {Array.from({ length: 12 }, (_, i) => (
                                                    <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('default', { month: 'short' })}</option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Year */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Year</Form.Label>
                                            <Form.Select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
                                                {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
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
                                                {locations.map(loc => <option key={loc.id} value={loc.name}>{loc.name}</option>)}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Concept */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>All Concepts</Form.Label>
                                            <Form.Select value={selectedConcept} onChange={(e) => setSelectedConcept(e.target.value)}>
                                                <option value="">All Concepts</option>
                                                {concepts.map(con => <option key={con.id} value={con.id}>{con.name}</option>)}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Payment Mode */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Payment mode</Form.Label>
                                            <Form.Select value={selectedPaymentMode} onChange={(e) => setSelectedPaymentMode(e.target.value)}>
                                                <option value="">All Mode</option>
                                                <option value="cash">Cash</option>
                                                <option value="card">Card</option>
                                                <option value="upi">UPI</option>
                                               
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Payment Status */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Payment Status</Form.Label>
                                            <Form.Select value={selectedPaymentStatus} onChange={(e) => setSelectedPaymentStatus(e.target.value)}>
                                                <option value="">All Status</option>
                                                <option value="paid">Paid</option>
                                                <option value="unpaid">Unpaid</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    {/* Receipt Date Range */}
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Receipt From</Form.Label>
                                            <DatePicker selected={selectedFromDate} onChange={setSelectedFromDate} dateFormat="yyyy-MM-dd" className="form-control" placeholderText="From date"/>
                                        </Form.Group>
                                    </Col>

                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3">
                                        <Form.Group>
                                            <Form.Label>Receipt To</Form.Label>
                                            <DatePicker selected={selectedToDate} onChange={setSelectedToDate} dateFormat="yyyy-MM-dd" className="form-control" placeholderText="To date"/>
                                        </Form.Group>
                                    </Col>

                                    {/* Total Amount */}
                                   {totalAmount > 0 && (
                                        <Col xl={2} lg={3} md={4} sm={6} className="mb-3 text-center">
                                            <div>
                                            <div style={{ fontWeight: 'bold' }}>Fees Amount:</div>
                                            <div style={{ fontSize: '1.2rem', marginTop: '0.25rem' }}>
                                                ₹{totalAmount.toLocaleString()}
                                            </div>
                                            </div>
                                        </Col>
                                    )}

                                 {bookissuetotal > 0 && (
                                     <Col xl={2} lg={3} md={4} sm={6} className="mb-3 text-center">
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>Book Issue Amount:</div>
                                            <div style={{ fontSize: '1.2rem', marginTop: '0.25rem' }}>₹{bookissuetotal.toLocaleString()}</div>
                                        </div>
                                    </Col>
                                     )}

                                  {finalamout > 0 && (
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3 text-center">
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>Total Amount:</div>
                                            <div style={{ fontSize: '1.2rem', marginTop: '0.25rem' }}>₹{finalamout.toLocaleString()}</div>
                                        </div>
                                    </Col>
                                      )}
                                    {/* Search and Scroll Buttons (Layout adjusted) */}
   
                                    <Col xl={2} lg={3} md={4} sm={6} className="mb-3 text-center">
                                            <Button 
                                        variant="secondary" 
                                        className="ms-2" 
                                        onClick={exportToCSV}
                                        title="Export to CSV"
                                    >
                                        <i className="bi bi-download me-1"></i>Export CSV
                                    </Button>
                                    </Col>

                                    <Col xl={3} lg={4} md={6} sm={12} className="mb-3 ms-auto" style={{ width: "30%" }}>
                                        <div className="d-flex align-items-end"> 
                                            
                                            {/* Left Scroll Button */}
                                            <Button 
                                                variant="outline-secondary" 
                                                className="me-2" 
                                                onClick={() => scrollTable('left')}
                                                title="Scroll Table Left"
                                            >
                                                <i className="bi bi-arrow-left"></i>
                                            </Button>

                                            {/* Right Scroll Button */}
                                            <Button 
                                                variant="outline-secondary" 
                                                className="me-3" 
                                                onClick={() => scrollTable('right')}
                                                title="Scroll Table Right"
                                            >
                                                <i className="bi bi-arrow-right"></i>
                                            </Button>
                                            
                                            {/* Search Input */}
                                            <InputGroup className="flex-grow-1">
                                                <Form.Control type="text" placeholder="Search by Name or Roll No" value={searchText} onChange={(e) => setSearchText(e.target.value)}/>
                                            </InputGroup>
                                        </div>
                                    </Col>
                                </Row>
                            </Form>

                            {/* Scrollable Header */}
                            <div ref={topScrollRef} style={{ overflowX: "auto", overflowY: "hidden", height: "16px", marginBottom: "5px" }} onScroll={e => tableScrollRef.current.scrollLeft = e.target.scrollLeft}>
                                <div style={{ width: `${tableWidth}px`, height: "1px" }}></div>
                            </div>

                            {/* Table */}
                            <div ref={tableScrollRef} style={{ overflowX: "auto" }} onScroll={e => topScrollRef.current.scrollLeft = e.target.scrollLeft}>
                                {/* FIX APPLIED: The table element below no longer uses the 'responsive' prop (removed in the <Table> tag) to ensure horizontal scrolling works on this parent div. */}
                                {loading ? (
                                    <div className="text-center"><Spinner animation="border" /></div>
                                ) : (
                                    // Syntax Fix: The comment has been moved outside the curly braces of the ternary result.
                                    <Table striped hover className="custom-table">
                                        <thead>
                                            <tr>
                                                <th>#</th>
                                              
                                                <th>Name</th>
                                               
                                                <th>Fees</th>
                                                <th>Status</th>
                                                <th>Receipt Date</th> 
                                                <th>Collected</th>
                                               
                                                <th>Card</th>
                                                <th>Cash</th>
                                                <th>UPI</th>
                                                <th>Plan</th>
                                                <th>Start date</th>
                                                 <th>Release</th>
                                                <th>WhatsApp</th>
                                                <th>End date</th>
                                                 <th>Balance</th>
                                                <th>Note</th>
                                               
                                                  <th>Branch</th>
                                                   <th>Calibre</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {currentStudents.length > 0 ? currentStudents.map((s, i) => (
                                                <tr key={`${s.id}-${s.concept_id}-${i}`}>
                                                    <td>{indexOfFirstRow + i + 1}</td>
                                                   
                                                    <td>{s.name}<br/>{s.roll_no}<br/>{s.contact_1}<br/>{s.concept_name}</td>
                                                   
                                                    <td>{s.fees}</td>
                                                     <td>
                                                        <select style={{ minWidth: "80px" }} className="form-select" value={s.payment_status_payment || ""} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, payment_status_payment:e.target.value}:st))}>
                                                            <option value="">Select</option>
                                                            <option value="Paid">Paid</option>
                                                            <option value="Unpaid">UnPaid</option>
        
                                                        </select>
                                                    </td> 
                                                   
                                                    <td><input  type="date" className="form-control" value={s.receipt_date || new Date().toISOString().split('T')[0]} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, receipt_date:e.target.value}:st))}/></td>
                                                    <td><input style={{ minWidth: "40px" }}  type="number" className="form-control" value={s.amount || ""} readOnly/></td>
                                                   
                                                   
                                                      <td><input style={{ minWidth: "70px" }}  type="number" className="form-control" value={s.card || ""} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, card:e.target.value}:st))}/></td>
                                                        <td><input style={{ minWidth: "70px" }}  type="number" className="form-control" value={s.cash || ""} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, cash:e.target.value}:st))}/></td>
                                                          <td><input style={{ minWidth: "70px" }}  type="number" className="form-control" value={s.upi || ""} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, upi:e.target.value}:st))}/></td>
                                                    <td>
                                                        <select  style={{ minWidth: "60px" }} className="form-select" value={s.plan_month || ""} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, plan_month:e.target.value}:st))}>
                                                            <option value="">Select</option>
                                                            <option value="1">1</option>
                                                            <option value="2">2</option>
                                                            <option value="3">3</option>
                                                        </select>
                                                    </td>
                                                    <td><input style={{ maxWidth: "100px" }}  type="date" className="form-control" value={s.start_date || `${selectedYear}-${String(selectedMonth).padStart(2,"0")}-01`} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, start_date:e.target.value}:st))}/></td>
                                                     <td className="text-center">
                                                        <Button size="sm" variant="success" onClick={async () => {
                                                            const payload = {payment_id: s.payment_id, user_id: s.id, concept_id: s.concept_id, receipt_date: s.receipt_date || new Date().toISOString().split('T')[0], start_date: s.start_date || `${selectedYear}-${String(selectedMonth).padStart(2,"0")}-01`, amount: s.amount, mode_of_payment: s.mode, plan_month: s.plan_month, notes: s.notes, release:1, payment_status:s.payment_status_payment,
                                                        card:s.card, cash:s.cash, upi:s.upi, };
                                                            try {
                                                                const response = await fetch(API_URLS.UPDATE_STUDENT_PAYMENT,{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${TOKEN}`},body:JSON.stringify(payload)});
                                                                const data = await response.json();
                                                                if(!data.status){alert(data.message || "Something went wrong");} else {alert(data.message || "Released successfully!"); fetchStudents();}
                                                            } catch(err){console.error(err); alert("Error updating release status");}
                                                        }}>Confirm</Button>
                                                    </td>
                                                    <td className="text-center">
                                                        {s.contact_1 ? (
                                                            <a href={`https://wa.me/${s.contact_1.replace(/\D/g,"")}?text=${encodeURIComponent(`Hello ${s.name}, Fee details:\n- Roll No: ${s.roll_no}\n- Location: ${s.location}\n- Concept: ${s.concept_name}\n- Fees: ₹${s.fees}\n- Status: ${s.payment_status}\n- Balance: ₹${s.balance_amount || 0}\n- Receipt Date: ${s.receipt_date || "-"}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-success btn-sm"><i className="bi bi-whatsapp"></i></a>
                                                        ) : "-"}
                                                    </td>
                                                    <td><input type="date" className="form-control" value={s.end_date || ""} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, end_date:e.target.value}:st))}/></td>
                                                     <td><input type="number" className="form-control" value={s.balance_amount || ""} readOnly/></td>
                                                    <td><input style={{ minWidth: "100px" }} type="text" className="form-control" value={s.notes || ""} onChange={e => setStudents(prev => prev.map((st, idx) => idx===i?{...st, notes:e.target.value}:st))}/></td>
                                                   
                                                     <td>{s.location}</td>
                                                      <td>{s.level}</td>
                                                </tr>
                                            )) : (
                                                <tr><td colSpan="16" className="text-center">No students found</td></tr>
                                            )}
                                        </tbody>
                                    </Table>
                                )}
                            </div>

                            {/* Pagination Controls */}
                            {students.length > rowsPerPage && (
                                <div className="d-flex justify-content-between align-items-center mt-2">
                                    <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)}>Previous</Button>
                                    <span>Page {currentPage} of {totalPages}</span>
                                    <Button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)}>Next</Button>
                                </div>
                            )}

                        </Card.Body>
                    </Card>
                      <GoToTopButton />
                </Col>
            </Row>
        </>
    );
};

export default CreateReceipt;