import React, { useState } from "react";
import { Card, Col, Row, Table, Form, Button, Badge } from "react-bootstrap";
import "bootstrap-icons/font/bootstrap-icons.css";

const SlotSchedule = () => {
  const [selectedLocation, setSelectedLocation] = useState("All Location");
  const [selectedConcept, setSelectedConcept] = useState("Abacus");
  const [selectedStaff, setSelectedStaff] = useState("");
  const [selectedDay, setSelectedDay] = useState("All Days");
  const [showTable, setShowTable] = useState(false);
  const [tableData, setTableData] = useState([]);

  const handleSearch = () => {
    if (
      selectedLocation === "Location 1" &&
      selectedConcept === "ABACUS" &&
      selectedStaff === "CMD" &&
      selectedDay === "All Days"
    ) {
      setTableData([
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Sunday",
          time: "04:00 PM - 05:00 PM",
          students: 14,
          details: [
            "ATHIRAN. S",
            "CHARAN. S",
            "HAREESHWAR. M",
            "HARSHAVARDHAN. R.S",
            "HRITHIKSHA.R. PA",
            "INESH ARAVIN.M",
            "JALANDHEESHWAR. M",
            "KRITHIK VINEETH. T. S",
            "KRITHYCK SHANMUGAVEL. V",
            "PRATITI PRAVEEN",
            "PRISHA PRAVEEN",
            "SRIDEVI. R",
            "TEJ PRAVAL. D",
            "VEESITHA. R",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Sunday",
          time: "05:00 PM - 06:00 PM",
          students: 15,
          details: [
            "AGARAMUDHALVAN. M",
            "ARPITA. R",
            "CHARAN. S",
            "HARSHAVARDHAN. R.S",
            "HRITHIKSHA.R. PA",
            "MOSHKAA. M",
            "NAACHIYAR.S",
            "PRANAV NARAYANAN",
            "PRATITI PRAVEEN",
            "PRISHA PRAVEEN",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Sunday",
          time: "06:00 PM - 07:00 PM", // New Sunday Slot
          students: 11,
          details: [
            "ADITYA RAJ",
            "ADITYA SADASIVAN",
            "DHIKSANT. R",
            "KARISHVI. V",
            "LAKSHMAN. K",
            "LEEWAA. B. M",
            "NAACHIYAR.S",
            "SHASHANK. G",
            "SHANMUGAKRITHYA. B",
            "SRIHITH NALAGARLA",
            "VIDHARSHANA. P",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Monday",
          time: "05:00 PM - 06:00 PM",
          students: 23,
          details: [
            "AJAY. M. C",
            "AKSHARAA. M.C",
            "ATHARVA. N. M",
            "DHAKSHIN DEV",
            "DUSHYANT KRISHNAA. K",
            "FABIHAN JO.J",
            "GIANNA.FB.J",
            "HARISHIHA. N.M",
            "KRISHIKA.SHANMUGAVEL",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Monday",
          time: "06:00 PM - 07:00 PM",
          students: 23,
          details: [
            "AAMYA BHARATH",
            "AARANYA. R. M",
            "ADISHRI. T",
            "ADITYA.S",
            "ADITYA. M",
            "DEEKSHITH. M",
            "DHAASIKAN. V",
            "DIVYASREE. P",
            "DUSHYANT KRISHNAA. K. S",
            "GAYAJITH. S",
            "JUDITYA ANNALISA. J",
            "LISHAAN",
            "MANSI. V",
            "LAKEESHA. V",
            "MAYINDRAN. N",
            "NAVYA SADASIVAN",
            "NITHRAN. R",
            "PRANEETH MANIKANDAN",
            "RIDA MANZOOR",
            "RUDHRA. S",
            "SAI GOWTHAM. U",
            "SAILAJA",
            "SIDDHARTH. U",
            "SWARSI. V",
            "VETHRI. I",
            "VIDYUTH MANIKANDAN",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Monday",
          time: "07:00 PM - 08:00 PM", // New Monday Slot
          students: 24,
          details: [
            "ADILAH FARZANA. S",
            "ARSHAD RAIYAN. H",
            "DANVIKA. G",
            "DHAASIKAN. V",
            "DHRUV. P. R",
            "DIYASREE. P",
            "GUGAN. S",
            "HARSHITHA. K",
            "INESH GURUMARAN",
            "JAISHVIK. M",
            "JAYA. M",
            "KEERTHANA. S. M",
            "KRITHIKSHANMUGAVEL. V",
            "MEERAA. R",
            "NANDITHA SADASIVAN",
            "PRANAV NARAYANAN",
            "PRANAVI. K",
            "PRATHIYAKSHA. P",
            "RISHIKA. S",
            "SADHANA. S",
            "SIVASHRI. V",
            "SWARNA SREE",
            "VARUNRAAM. N",
            "YASHWANTH. S",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Tuesday",
          time: "05:00 PM - 06:00 PM",
          students: 30,
          details: [
            "AHMED IFSRAAM. S",
            "AKSHARAA. M.C",
            "DEVANSH. S",
            "DIVYANSHI MOHAPATRA",
            "DIVYA. B",
            "GAYATRI GUPTA",
            "HARISHIHA. N.M",
            "HARSHAVARDHAN. R.S",
            "JALANDHEESHWAR. M",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Tuesday",
          time: "06:00 PM - 07:00 PM", // New Tuesday Slot
          students: 23,
          details: [
            "AAMYA BHARATH",
            "AARANYA. R. M",
            "ADISHRI. T",
            "ADITYA.S",
            "ADITYA. M",
            "DEEKSHITH. M",
            "DHAASIKAN. V",
            "DIVYASREE. P",
            "DUSHYANT KRISHNAA. K. S",
            "GAYAJITH. S",
            "JUDITYA ANNALISA. J",
            "LISHAAN",
            "MANSI. V",
            "LAKEESHA. V",
            "MAYINDRAN. N",
            "NAVYA SADASIVAN",
            "NITHRAN. R",
            "PRANEETH MANIKANDAN",
            "RIDA MANZOOR",
            "RUDHRA. S",
            "SAI GOWTHAM. U",
            "SAILAJA",
            "SIDDHARTH. U",
            "SWARSI. V",
            "VETHRI. I",
            "VIDYUTH MANIKANDAN",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Tuesday",
          time: "07:00 PM - 08:00 PM", // New Tuesday Slot
          students: 19,
          details: [
            "ADILAH FARZANA. S",
            "ARSHAD RAIYAN. H",
            "DANVIKA. G",
            "DHAASIKAN. V",
            "DHRUV. P. R",
            "DIYASREE. P",
            "GUGAN. S",
            "HARSHITHA. K",
            "INESH GURUMARAN",
            "JAISHVIK. M",
            "JAYA. M",
            "KEERTHANA. S. M",
            "KRITHIKSHANMUGAVEL. V",
            "MEERAA. R",
            "NANDITHA SADASIVAN",
            "PRANAV NARAYANAN",
            "PRANAVI. K",
            "PRATHIYAKSHA. P",
            "RISHIKA. S",
            "SADHANA. S",
            "SIVASHRI. V",
            "SWARNA SREE",
            "VARUNRAAM. N",
            "YASHWANTH. S",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Wednesday",
          time: "05:00 PM - 06:00 PM",
          students: 22,
          details: [
            "ADITYA SINGH",
            "AJAY. M. C",
            "ATHARVA. N. M",
            "BENEEL GODSON",
            "DHAKSHIN DEV",
            "DIVYA. B",
            "DUSHYANT KRISHNAA. K. S",
            "FABIHAN JO.J",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Wednesday",
          time: "06:00 PM - 07:00 PM", // New Wednesday Slot
          students: 20,
          details: [
            "AAMYA BHARATH",
            "ADISHRI. T",
            "ADITYA.S",
            "AKSHARAA. M.C",
            "DEEKSHITH. M",
            "DHAASIKAN. V",
            "DIVYASREE. P",
            "GAYAJITH. S",
            "HARSHITHA. G",
            "JUDITYA ANNALISA. J",
            "KARISHVI. V",
            "LAKEESHA. V",
            "MANSI. V",
            "MAYINDRAN. N",
            "NANDITHA SADASIVAN",
            "NAVYA SADASIVAN",
            "NITHRAN. R",
            "PRANAVI. K",
            "PRATHIYAKSHA. P",
            "ROOPESH. S",
            "RUDHRA. S",
            "SANJANA MATCHA",
            "SAILAJA",
            "SHANMUGAKRITHYA. B",
            "SRIKUMAR. K",
            "VARUNRAAM. N",
            "VEESITHA. R",
            "VETHRI. I",
            "YUVASHRI. A",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Wednesday",
          time: "07:00 PM - 08:00 PM", // New Wednesday Slot
          students: 18,
          details: [
            "ADITYA RAJ",
            "DAKSHAA. A",
            "GAVITHRI. S",
            "HRITHIKSHI. P. A",
            "INESH JAYARAMAN",
            "ISHWIK GUPTA",
            "JAYSHAN. S",
            "KARISHVI. V",
            "KEERTHANA. S. M",
            "KRITHIKSHANMUGAVEL. V",
            "MEERAA. R",
            "PRABHAV. K",
            "RUBINA FRANCY. A",
            "SADHANA. S",
            "SAHITH. G",
            "SENTHIL RAJ. V",
            "SHARMILA. S",
            "SHIVAASRI. V",
            "SUDISH ABHINAV. P",
            "SULOCHANA. G",
            "SWASTIK. S",
            "THANVIKA. S",
            "VARSHINI. M",
            "VIBISHA SRI. G",
            "VISWAJIT. S",
            "YASHWANTH. S",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Thursday",
          time: "05:00 PM - 06:00 PM",
          students: 30,
          details: [
            "AHMED IFSRAAM. S",
            "AKSHARAA. M.C",
            "DIVYANSHI MOHAPATRA",
            "DIVYA. B",
            "HARSHITHA. G",
            "INDIRA. M",
            "JALANDHEESHWAR. M",
            "KRITHIK VINEETH. T. S",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Thursday",
          time: "06:00 PM - 07:00 PM", // New Thursday Slot
          students: 26,
          details: [
            "AAMYA BHARATH",
            "ADISHRI. T",
            "ADITYA.S",
            "ADITYA. M",
            "DEEKSHITH. M",
            "DHAASIKAN. V",
            "DIVYASREE. P",
            "GAYAJITH. S",
            "HARSHITHA. G",
            "JUDITYA ANNALISA. J",
            "KARISHVI. V",
            "LAKEESHA. V",
            "MANSI. V",
            "MAYINDRAN. N",
            "NANDITHA SADASIVAN",
            "NAVYA SADASIVAN",
            "NITHRAN. R",
            "PRANAVI. K",
            "PRATHIYAKSHA. P",
            "ROOPESH. S",
            "RUDHRA. S",
            "SANJANA MATCHA",
            "SAILAJA",
            "SHANMUGAKRITHYA. B",
            "SRIKUMAR. K",
            "VARUNRAAM. N",
            "VEESITHA. R",
            "VETHRI. I",
            "YUVASHRI. A",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Thursday",
          time: "07:00 PM - 08:00 PM", // New Thursday Slot
          students: 19,
          details: [
            "ADITYA RAJ",
            "DAKSHAA. A",
            "GAVITHRI. S",
            "HRITHIKSHI. P. A",
            "INESH JAYARAMAN",
            "ISHWIK GUPTA",
            "JAYSHAN. S",
            "KARISHVI. V",
            "KEERTHANA. S. M",
            "KRITHIKSHANMUGAVEL. V",
            "MEERAA. R",
            "PRABHAV. K",
            "RUBINA FRANCY. A",
            "SADHANA. S",
            "SAHITH. G",
            "SENTHIL RAJ. V",
            "SHARMILA. S",
            "SHIVAASRI. V",
            "SUDISH ABHINAV. P",
            "SULOCHANA. G",
            "SWASTIK. S",
            "THANVIKA. S",
            "VARSHINI. M",
            "VIBISHA SRI. G",
            "VISWAJIT. S",
            "YASHWANTH. S",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Friday",
          time: "05:00 PM - 06:00 PM",
          students: 15,
          details: [
            "ADITYA SINGH",
            "ATHARVA. S",
            "BENEEL GODSON",
            "DAKSHITH. G",
            "DHEEKSHITH. M",
            "FABIHAN JO.J",
            "GIANNA.FB.J",
            "HARISHIHA. N.M",
            "INDIRA. M",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Friday",
          time: "06:00 PM - 07:00 PM", // New Friday Slot
          students: 18,
          details: [
            "AARANYA. R. M",
            "ABINAV SANTHOSH",
            "ADITI. T",
            "GURUJEEDA. A",
            "JUDITY ANNALISA. J",
            "KEERAN SINGH",
            "LISHAAN",
            "MAYINDRAN. M",
            "PRANAVI. K",
            "SHANMITHA. S. P",
            "VARSHINI. S",
            "VARUNRAM. N",
            "VETHATHRI",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Friday",
          time: "07:00 PM - 08:00 PM", // New Friday Slot
          students: 18,
          details: [
            "DANVIKA. G",
            "DHRUV PRATHAP",
            "DIVYAASREE. M",
            "GAVITHRI. S. R",
            "JEWAL. M. R",
            "JAYSHAN. M",
            "PRATHIYAKSHA. P",
            "ROSHNI. I. P",
            "SAI ABINAV. N",
            "SAI AKSHITH. P",
            "SAI VAY. P",
            "SAMYUKTHA. D",
            "SANJANA MATCHA",
            "SANIJAY MATCHA",
            "SHARA. G",
            "SHASHIKANTH. A",
            "THARUN KUMAR. S. N",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Saturday",
          time: "04:00 PM - 05:00 PM",
          students: 16,
          details: [
            "ADITYA SINGH",
            "ATHIRAN. S",
            "BENEEL GODSON",
            "DAKSHITH. G",
            "DHEEKSHITH. M",
            "FABIHAN JO.J",
            "GIANNA.FB.J",
            "HARISHIHA. N.M",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Saturday",
          time: "05:00 PM - 06:00 PM",
          students: 25,
          details: [
            "AGARAMUDHALVAN. M",
            "AMUDHAN. A",
            "DHEEKSHITH. B",
            "DIVYANSHI MOHAPATRA",
            "HARSHITHA. G",
            "INDIRA. M",
            "JALANDHEESHWAR. M",
            "KRITHIK VINEETH. T. S",
            "MOSHKAA. M",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Saturday",
          time: "06:00 PM - 07:00 PM", // New Saturday Slot
          students: 19,
          details: [
            "ABINAV SANTHOSH",
            "GUGAN. S",
            "HARISHITHA. A",
            "HANSITHA. A",
            "HARSHITHA. K",
            "JAYSHAN. S",
            "JAYSHANT. S",
            "LAKSHMAN. K",
            "LEEWAA. B. M",
            "PRABHAV SAMRAT. S. M",
            "PRANAVI. K",
            "RITHVIK. S",
            "RUBINA FRANCY. A",
            "SADHANA. S",
            "SHANMUGASREE. T",
            "SHRIRAM VARUN. K",
            "SIDDHARTH. S",
            "SUDISH ABHINAV. P",
            "SURABI. S",
          ],
        },
        {
          concept: "ABACUS",
          staff: "CMD",
          location: "Madambakkam",
          day: "Saturday",
          time: "07:00 PM - 08:00 PM", // New Saturday Slot
          students: 18,
          details: [
            "ADITYA SADASIVAN",
            "DANKA. G",
            "DHRUV PRATHAP",
            "DIYASREE. P",
            "HRITHVIK. K",
            "INESH JAYARAMAN",
            "JEWAL. M. R",
            "MITHRAN. J",
            "PRASHAANTH. M",
            "SAI RISHIK. P",
            "SANIJAY MATCHA",
            "SHARMILA. S",
            "SHIVAASRI. V",
            "SURABI. S",
            "SURYAA. R",
            "SWARNA SREE",
            "VARSHINI. M",
            "VIBISHA SRI. G",
          ],
        },
      ]);
      setShowTable(true);
    } else if (selectedLocation !== "All Location" && selectedConcept !== "") {
      setTableData([
        {
          concept: selectedConcept,
          staff: selectedStaff,
          location:
            selectedLocation === "Location 1"
              ? "Madambakkam"
              : selectedLocation,
          day: selectedDay,
          time: "Dynamic Time Slot",
          students: Math.floor(Math.random() * 20) + 5,
          details: ["Student A", "Student B", "Student C"],
        },
      ]);
      setShowTable(true);
    } else {
      setTableData([]);
      setShowTable(false);
    }
  };

  const handleReset = () => {
    setSelectedLocation("All Location");
    setSelectedConcept("");
    setSelectedStaff("");
    setSelectedDay("All Days");
    setTableData([]);
    setShowTable(false);
  };

  const renderStudentNames = (names) => (
    <div
      style={{
        maxHeight: "100px",
        overflowY: "auto",
        fontSize: "0.75rem",
        color: "black",
      }}
    >
      {names.map((name, i) => (
        <div key={i}>{name}</div>
      ))}
    </div>
  );

  const daysOrder = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const groupedData = tableData.reduce((acc, current) => {
    const day = current.day;
    if (!acc[day]) {
      acc[day] = [];
    }
    acc[day].push(current);
    return acc;
  }, {});

  // Calculate total students across all slots if data is shown
  const totalStudents = showTable
    ? tableData.reduce((sum, slot) => sum + slot.students, 0)
    : 0;

  // Define remaining slots for each day
  const remainingSlots = {
    Sunday: [
      "07:00 PM - 08:00 PM",
      "08:00 PM - 09:00 PM",
      "09:00 PM - 10:00 PM",
    ],
    Monday: ["08:00 PM - 09:00 PM", "09:00 PM - 10:00 PM"],
    Tuesday: ["08:00 PM - 09:00 PM", "09:00 PM - 10:00 PM"],
    Wednesday: ["08:00 PM - 09:00 PM", "09:00 PM - 10:00 PM"],
    Thursday: ["08:00 PM - 09:00 PM", "09:00 PM - 10:00 PM"],
    Friday: ["08:00 PM - 09:00 PM", "09:00 PM - 10:00 PM"],
    Saturday: ["08:00 PM - 09:00 PM", "09:00 PM - 10:00 PM"],
  };

  return (
    <div className="container-fluid mt-3" style={{ backgroundColor: "white" }}>
      {/* Filters and Buttons Section */}
      <Card
        className="mb-4"
        style={{
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", // Added box shadow
          borderRadius: "8px", // Optional: subtle rounded corners
        }}
      >
        <Card.Body className="py-4">
          <Row className="align-items-center g-1">
            {/* Slot Schedule Title */}
            <Col xs="auto" style={{ marginRight: "25px" }}>
              <h5
                className="mb-0"
                style={{
                  color: "#007bff",
                  fontSize: "1.5rem",
                  whiteSpace: "nowrap",
                }}
              >
                Slot Schedule
              </h5>
            </Col>

            {/* Filters */}
            <Col xs="auto">
              <div style={{ position: "relative", display: "inline-block" }}>
                <Form.Control
                  as="select"
                  size="sm"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  style={{
                    minWidth: "120px",
                    borderColor: "#ced4da",
                    boxShadow: "none",
                    paddingRight: "20px",
                    appearance: "none",
                    WebkitAppearance: "none",
                    MozAppearance: "none",
                    position: "relative",
                  }}
                >
                  <option value="All Location">All Location</option>
                  <option value="Location 1">Madambakkam</option>
                  <option value="Location 2">BLR ADONAI</option>
                  <option value="Location 3">PREJANS</option>
                </Form.Control>
                <i
                  className="las la-angle-down"
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                    color: "#6c757d",
                    fontSize: "14px",
                  }}
                ></i>
              </div>
            </Col>

            <Col xs="auto">
              <div style={{ position: "relative", display: "inline-block" }}>
                <Form.Control
                  as="select"
                  size="sm"
                  value={selectedConcept}
                  onChange={(e) => setSelectedConcept(e.target.value)}
                  style={{
                    minWidth: "120px",
                    borderColor: "#ced4da",
                    boxShadow: "none",
                    paddingRight: "20px",
                    appearance: "none",
                    WebkitAppearance: "none",
                    MozAppearance: "none",
                    position: "relative",
                  }}
                >
                  <option value="Abacus">Select Concept</option>
                  <option value="ABACUS">ABACUS</option>
                  <option value="KHUSHI SEEKH">KHUSHI SEEKH</option>
                  <option value="MATH CONCEPTS">MATH CONCEPTS</option>
                  <option value="Vedic Maths">Vedic Maths</option>
                </Form.Control>
                <i
                  className="las la-angle-down"
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                    color: "#6c757d",
                    fontSize: "14px",
                  }}
                ></i>
              </div>
            </Col>

            <Col xs="auto">
              <div style={{ position: "relative", display: "inline-block" }}>
                <Form.Control
                  as="select"
                  size="sm"
                  value={selectedStaff}
                  onChange={(e) => setSelectedStaff(e.target.value)}
                  style={{
                    minWidth: "120px",
                    borderColor: "#ced4da",
                    boxShadow: "none",
                    paddingRight: "20px",
                    appearance: "none",
                    WebkitAppearance: "none",
                    MozAppearance: "none",
                    position: "relative",
                  }}
                >
                  <option value="">Select Staff</option>
                  <option value="CMD">CMD</option>
                  <option value="FD">FD</option>
                  <option value="SIVARANJANI. S">SIVARANJANI. S</option>
                  <option value="RESHMI. G">RESHMI. G</option>
                  <option value="CMD - ADONAI">CMD - ADONAI</option>
                  <option value="CMD - ONLINE">CMD - ONLINE</option>
                </Form.Control>
                <i
                  className="las la-angle-down"
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                    color: "#6c757d",
                    fontSize: "14px",
                  }}
                ></i>
              </div>
            </Col>

            <Col xs="auto">
              <div style={{ position: "relative", display: "inline-block" }}>
                <Form.Control
                  as="select"
                  size="sm"
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  style={{
                    minWidth: "120px",
                    borderColor: "#ced4da",
                    boxShadow: "none",
                    paddingRight: "20px",
                    appearance: "none",
                    WebkitAppearance: "none",
                    MozAppearance: "none",
                    position: "relative",
                  }}
                >
                  <option value="All Days">All Days</option>
                  <option value="Sun">Sun</option>
                  <option value="Mon">Mon</option>
                  <option value="Tue">Tue</option>
                  <option value="Wed">Wed</option>
                  <option value="Thur">Thur</option>
                  <option value="Fri">Fri</option>
                  <option value="Sat">Sat</option>
                </Form.Control>
                <i
                  className="las la-angle-down"
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                    color: "#6c757d",
                    fontSize: "14px",
                  }}
                ></i>
              </div>
            </Col>

            {/* Buttons */}
            <Col xs="auto">
              <div style={{ display: "flex", gap: "0.3rem" }}>
                <Button
                  variant="success"
                  size="sm"
                  style={{
                    backgroundColor: "#6f42c1",
                    borderColor: "#28a745",
                  }}
                  onClick={handleSearch}
                >
                  Search
                </Button>
                <Button
                  variant="info"
                  size="sm"
                  style={{
                    backgroundColor: "#17a2b8",
                    borderColor: "#17a2b8",
                  }}
                >
                  Print
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  style={{
                    backgroundColor: "#dc3545",
                    borderColor: "#dc3545",
                  }}
                  onClick={handleReset}
                >
                  Reset
                </Button>
              </div>
            </Col>

            {/* Navigation Breadcrumbs */}
            <Col className="text-end">
              <small className="text-muted" style={{ fontSize: "1rem" }}>
                <span style={{ fontSize: "1rem" }}>Home</span> &gt;{" "}
                <span style={{ fontSize: "1rem" }}>Users</span> &gt;{" "}
                <span style={{ color: "#007bff", fontSize: "1rem" }}>
                  Slot Schedule
                </span>
              </small>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      <div
        style={{
          position: "absolute",

          backgroundColor: "#6f42c1",
          color: "white",
          padding: "5px 10px",
          borderRadius: "5px",
          fontSize: "0.9rem",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: "5px",
        }}
      >
        <span>{selectedConcept}</span>
        <span
          style={{
            backgroundColor: "white",
            color: "#6f42c1",
            padding: "2px 6px",
            borderRadius: "3px",
          }}
        >
          379
        </span>
      </div>

      <div
        style={{
          marginTop: "60px",
          marginBottom: "20px",
          borderBottom: "1px solid #ccc",
        }}
      ></div>

      {/* Slot Information Table or Message */}
      {showTable && Object.keys(groupedData).length > 0 ? (
        <div
          style={{
            display: "flex",
            flexWrap: "nowrap", // Ensure items stay in a single line
            overflowX: "auto", // Allow horizontal scrolling if necessary for very small screens
            paddingBottom: "1rem", // Add some padding for scrollbar
            maxHeight: "75vh", // Control the overall height of the schedule
          }}
        >
          {daysOrder.map((dayName) => {
            const dayAbbr = dayName.substring(0, 3);
            const dataForDay = groupedData[dayName];
            const totalStudentsForDay = dataForDay
              ? dataForDay.reduce((sum, slot) => sum + slot.students, 0)
              : 0;

            const shouldRenderDay =
              selectedDay === "All Days" || selectedDay === dayAbbr;

            if (!shouldRenderDay) {
              return null;
            }

            return (
              <div
                key={dayName}
                style={{
                  flex: "0 0 calc(100% / 7 - 1rem)", // Distribute space equally for 7 days
                  minWidth: "190px", // Minimum width for each day column
                  maxWidth: "200px", // Max width to control size on larger screens
                  marginRight: "0.5rem", // Space between columns
                  marginBottom: "1rem",
                }}
              >
                <Card style={{ height: "170%", border: "1px solid #dee2e6" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "0.75rem 1.25rem",
                      marginBottom: "0",
                      backgroundColor: "#f8f9fa",
                      borderBottom: "1px solid rgba(0,0,0,.125)",
                    }}
                  >
                    <strong
                      style={{
                        fontWeight: "bold",
                        color: "#343a40",
                        fontSize: "18px",
                      }}
                    >
                      {dayName}
                    </strong>
                    <Badge
                      bg="343a40"
                      style={{
                        backgroundColor: "#343a40",
                        color: "#fff",
                        padding: "0.35em 0.65em",
                        borderRadius: "0.25rem",
                      }}
                    >
                      {totalStudentsForDay}
                    </Badge>
                  </div>
                  <Card.Body
                    style={{
                      padding: "0.5rem",
                      //   overflowY: "auto",
                      //   maxHeight: "calc(75vh - 70px)", // Adjust based on card header height
                    }}
                  >
                    {dataForDay && dataForDay.length > 0 ? (
                      dataForDay.map((slot, index) => (
                        <div
                          key={index}
                          style={{
                            marginBottom: "0.75rem",
                            padding: "0.5rem",
                            border: "1px solid #c3e6cb",
                            borderRadius: "0.25rem",
                            // backgroundColor: "#e9f7ef",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              marginBottom: "0.25rem",
                            }}
                          >
                            <small
                              style={{
                                color: "#FFFFFF",
                                backgroundColor: "#1E73FF",
                                padding: "0.2em 0.3em",
                                borderRadius: "0.25rem",
                              }}
                            >
                              {slot.time}
                            </small>
                          </div>
                          <div
                            style={{
                              color: "#007bff",
                              fontWeight: "bold",
                              backgroundColor: "#ffb84d",
                              display: "flex",
                              justifyContent: "space-between",
                              padding: "0.2em 0.3em",
                              borderRadius: "0.25rem",
                            }}
                          >
                            {slot.staff}
                            <Badge
                              bg="secondary"
                              style={{
                                backgroundColor: "#007bff",
                                color: "#fff",
                                padding: "0.35em 0.65em",
                                borderRadius: "0.25rem",
                              }}
                            >
                              {slot.students}
                            </Badge>
                          </div>
                          {slot.details && renderStudentNames(slot.details)}
                        </div>
                      ))
                    ) : (
                      <div
                        style={{
                          textAlign: "center",
                          color: "#6c757d",
                          marginTop: "1rem",
                          fontSize: "0.85rem",
                        }}
                      >
                        No slots for this day.
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </div>
            );
          })}
        </div>
      ) : showTable ? (
        <div
          style={{
            textAlign: "center",
            marginTop: "2rem",
            color: "#6c757d",
          }}
        >
          No slots found for the selected criteria.
        </div>
      ) : (
        <div
          style={{
            textAlign: "center",
            marginTop: "2rem",
            color: "#dc3545",
          }}
        >
          Please select the location and concepts.
        </div>
      )}
    </div>
  );
};

export default SlotSchedule;
