import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, Row, Col, Button } from 'react-bootstrap';
import './TestSubmissionSuccess.css';

const TestSubmissionSuccess = () => {
    const [answeredCount, setAnsweredCount] = useState(0);
    const [score, setScore] = useState(0);
    const [totalQuestions, setTotalQuestions] = useState(0);
    const [studentName, setStudentName] = useState("Student");

    useEffect(() => {
        const userDetailsString = localStorage.getItem("userDetails");
        if (userDetailsString) {
            try {
                const userDetails = JSON.parse(userDetailsString);
                setStudentName(userDetails.name || userDetails.displayName || "Student");
            } catch (error) {
                console.error("userDetails parse failed:", error);
            }
        }

        const lastResultString = localStorage.getItem("lastTestResult");
        if (lastResultString) {
            try {
                const lastResult = JSON.parse(lastResultString);
                if (lastResult) {
                    setAnsweredCount(lastResult.answered || 0);
                    setScore(lastResult.score || 0);
                    setTotalQuestions(lastResult.total_questions || 0);
                }
            } catch (error) {
                console.error("lastTestResult parse failed:", error);
            }

            const audio = new Audio(`${import.meta.env.BASE_URL}sounds/success.mp3`);
            audio.play().catch(err => { 
                console.warn("Autoplay blocked:", err);
            });
        }

        // Paper shot animation setup
        const papers = document.querySelectorAll(".paper");
        papers.forEach(paper => {
            const randomX = Math.random();
            const randomDuration = 2 + Math.random() * 3;
            const randomDelay = Math.random() * 2;
            paper.style.setProperty("--randomX", randomX);
            paper.style.animationDuration = `${randomDuration}s`;
            paper.style.animationDelay = `${randomDelay}s`;
        });
    }, []);

    return (
        <div className="success-page">
            {/* Left and Right Balloons */}
            <div className="balloon left"></div>
            <div className="balloon right"></div>
            <div className="balloon left-1"></div>
            <div className="balloon right-1"></div>
            <div className="balloon left-2"></div>
            <div className="balloon right-2"></div>
             <div className="balloon left-3"></div>
            <div className="balloon right-3"></div>
             <div className="balloon left-4"></div>
            <div className="balloon right-4"></div>
             <div className="balloon left-5"></div>
            <div className="balloon right-5"></div>
             <div className="balloon left-6"></div>
            <div className="balloon right-6"></div>





            {/* Paper shot / confetti */}
            <div className="paper-container">
                {Array.from({ length: 200 }).map((_, i) => (
                    <div key={i} className="paper"></div>
                ))}
            </div>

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
                            
                            <h2 className="mb-3">Hi, {studentName}</h2>
                            
                            <p className="lead" style={{ fontSize: '1.25rem' }}>
                                Thank you for submitting your answers.
                            </p>
                            
                            <p className="mt-4" style={{ fontSize: '1.1rem' }}>
                                You have answered <strong className="text-primary">{answeredCount}</strong> questions.
                            </p>
                            
                            <p className="mt-3" style={{ fontSize: '1.2rem' }}>
                                Your Score is <strong className="text-success h4">{score}</strong>
                            </p>
                            
                            <Link to="/dashboard">
                                <Button variant="success" size="lg" className="mt-5">
                                    Back to Dashboard
                                </Button>
                            </Link>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default TestSubmissionSuccess;
