import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Card, Row, Col, Button } from 'react-bootstrap';
import { TOKEN } from "../../constant/Token";


const TestSubmissionSuccess = () => {
    const location = useLocation();
    const { answeredCount } = location.state || { answeredCount: 0 }; 

    const tokenDetailsString = localStorage.getItem("userDetails");
    
    let studentName = "Student"; 
    
    if (tokenDetailsString) {
        try {
            const tokenDetails = JSON.parse(tokenDetailsString);
            studentName = tokenDetails.name || tokenDetails.displayName || tokenDetails.userName || "Student";
        } catch (error) {
            console.error("Error parsing userDetails from localStorage:", error);
            studentName = "Student";
        }
    }

    return (
        <Row className="justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <Col md={8} lg={6}>
                <Card className="shadow-lg border-0 text-center">
                    <Card.Body className="p-5">
                        <svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            width="80" 
                            height="80" 
                            fill="currentColor" 
                            className="bi bi-check-circle-fill text-success mb-4" 
                            viewBox="0 0 16 16"
                        >
                            <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
                        </svg>
                        
                        <h2 className="mb-3">Hi {studentName},</h2>
                        <p className="lead" style={{ fontSize: '1.25rem' }}>
                            Thank you for submitting your answers.
                        </p>
                        <p className="mt-4" style={{ fontSize: '1.1rem' }}>
                            You have answered <strong className="text-primary">{answeredCount}</strong> questions.
                        </p>
                        
                        <Link to="/dashboard">
                            <Button variant="primary" size="lg" className="mt-4">
                                Back to Home
                            </Button>
                        </Link>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
};

export default TestSubmissionSuccess;