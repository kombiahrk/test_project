import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Form, InputGroup, Table, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { TOKEN } from "../../../constant/Token"; 
import { fetchStudentsApi, fetchLocationsApi, fetchConceptsApi } from "./FeesApi";
import { API_URLS } from "../../../constant/Constants";
 
const CreateReceipt = () => {
    const [students, setStudents] = useState([]);
    const [locations, setLocations] = useState([]);
    const [concepts, setConcepts] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedLocation, setSelectedLocation] = useState(""); 
    const [selectedConcept, setSelectedConcept] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); 
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); 
    const [searchText, setSearchText] = useState("");

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const payload = {
                month: selectedMonth,
                year: selectedYear,
                 search: searchText,
            };
            if (selectedLocation) payload.location = selectedLocation;
            if (selectedConcept) payload.concept_id = selectedConcept;
            

            const data = await fetchStudentsApi(payload);
            console.log("✅ Students API Response:", data);

            if (data && data.status) {
                setStudents(data.data.students);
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
        fetchLocations();
        fetchStudents();
    }, []);

useEffect(() => {
    const delayDebounce = setTimeout(() => {
        fetchStudents();
    }, 500); 
    return () => clearTimeout(delayDebounce);
}, [selectedMonth, selectedYear, selectedLocation, selectedConcept, searchText]);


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
                                                <th>Payment Mode</th>
                                                <th>Plan</th>
                                                <th>Start date</th>
                                                <th>End date</th>
                                                <th>Note</th>
                                                <th>Release</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.length > 0 ? students.map((s, i) => (
                                               <tr key={`${s.id}-${s.concept_id}-${i}`}>

                                                    <td>{i + 1}</td>
                                                    <td>{s.location}<br/>{s.concept_name}</td>
                                                    <td>
                                                        {s.name}<br/>{s.roll_no}<br/>{s.contact_1}
                                                    </td>
                                                    <td>{s.level}</td>
                                                    <td>{s.fees}</td>
                                                     <td>{s.payment_status}</td>
                                                    <td>
                                                        <input type="date" className="form-control"
                                                            value={s.receipt_date || ""}
                                                            onChange={(e) => {
                                                                const newDate = e.target.value;
                                                                setStudents(prev => prev.map(st =>
                                                                    st.id === s.id ? { ...st, receipt_date: newDate } : st
                                                                ));
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input type="number" className="form-control" style={{ minWidth: "100px" }}
                                                            value={s.amount || ""}
                                                            onChange={(e) => {
                                                                const newAmount = e.target.value;
                                                                setStudents(prev => prev.map(st =>
                                                                    st.id === s.id ? { ...st, amount: newAmount } : st
                                                                ));
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <select className="form-select"
                                                            value={s.mode || ""}
                                                            onChange={(e) => {
                                                                const newMode = e.target.value;
                                                                setStudents(prev => prev.map(st =>
                                                                    st.id === s.id ? { ...st, mode: newMode } : st
                                                                ));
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
                                                        <select className="form-select" value={s.plan_month || ""} style={{ minWidth: "100px" }}
                                                            onChange={(e) => {
                                                                const newPlan = e.target.value;
                                                                setStudents(prev => prev.map(st =>
                                                                    st.id === s.id ? { ...st, plan_month: newPlan } : st
                                                                ));
                                                            }}
                                                        >
                                                            <option value="">Select</option>
                                                            <option value="1">1</option>
                                                            <option value="2">2</option>
                                                            <option value="3">3</option>
                                                        </select>
                                                    </td>
                                                    <td>
                                                        <input type="date" className="form-control"
                                                            value={s.start_date || ""}
                                                            onChange={(e) => {
                                                                const newDate = e.target.value;
                                                                setStudents(prev => prev.map(st =>
                                                                    st.id === s.id ? { ...st, start_date: newDate } : st
                                                                ));
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input type="date" className="form-control"
                                                            value={s.end_date || ""}
                                                            onChange={(e) => {
                                                                const newDate = e.target.value;
                                                                setStudents(prev => prev.map(st =>
                                                                    st.id === s.id ? { ...st, end_date: newDate } : st
                                                                ));
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input type="text" className="form-control" style={{ minWidth: "200px" }}
                                                            value={s.notes || ""}
                                                            onChange={(e) => {
                                                                const newNote = e.target.value;
                                                                setStudents(prev => prev.map(st =>
                                                                    st.id === s.id ? { ...st, notes: newNote } : st
                                                                ));
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <div className="form-check form-switch d-flex justify-content-center align-items-center">
                                                            <input className="form-check-input" type="checkbox"
                                                                checked={s.release === 1}
                                                                disabled={s.release === 1}
                                                                onChange={async (e) => {
                                                                    const newRelease = e.target.checked ? 1 : 0;
                                                                    setStudents(prev => prev.map(st =>
                                                                        st.id === s.id ? { ...st, release: newRelease } : st
                                                                    ));

                                                                    const payload = {
                                                                        user_id: s.id,
                                                                        concept_id: s.concept_id,
                                                                        receipt_date: s.receipt_date,
                                                                          start_date: s.start_date,
                                                                        amount: s.amount,
                                                                        mode_of_payment: s.mode,
                                                                        plan_month: s.plan_month,
                                                                        notes: s.notes,
                                                                        release: newRelease,
                                                                    };

                                                                    try {
                                                                        const response = await fetch(
                                                                          API_URLS.UPDATE_STUDENT_PAYMENT,
                                                                            {
                                                                                method: "POST",
                                                                                headers: {
                                                                                    "Content-Type": "application/json",
                                                                                    "Authorization": `Bearer ${TOKEN}`,
                                                                                },
                                                                                body: JSON.stringify(payload),
                                                                            }
                                                                        );
                                                                        const data = await response.json();
                                                                        if (!data.status) {
                                                                            alert(data.message || "Something went wrong");
                                                                            setStudents(prev => prev.map(st =>
                                                                                st.id === s.id ? { ...st, release: s.release } : st
                                                                            ));
                                                                        } else {
                                                                            alert(data.message || "Release status saved successfully!");
                                                                            fetchStudents();
                                                                        }
                                                                    } catch (err) {
                                                                        console.error(err);
                                                                    }
                                                                }}
                                                            />
                                                        </div>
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
