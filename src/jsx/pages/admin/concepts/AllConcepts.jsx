import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Table, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const useWindowSize = () => {
    const [windowSize, setWindowSize] = useState({ width: undefined });
    useEffect(() => {
        function handleResize() { setWindowSize({ width: window.innerWidth }); }
        window.addEventListener("resize", handleResize);
        handleResize();
        return () => window.removeEventListener("resize", handleResize);
    }, []);
    return windowSize;
};

const AllConcepts = () => {
    const { width } = useWindowSize();
    const isMobile = width <= 768;

    const styles = {
        headerContainer: {
            display: 'flex', flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between',
            width: '100%', gap: '1rem',
        },
        headerRightSection: {
            display: 'flex', flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'stretch' : 'center', gap: '0.5rem',
        },
        actionButtons: { display: 'flex', gap: '0.5rem' }
    };

    const concepts = [
        { id: 1, name: 'ABACUS', students: 1169 },
        { id: 2, name: 'eGROWS', students: 33 },
        { id: 3, name: 'KHUSHI SEEKH', students: 71 },
        { id: 4, name: 'MATH CONCEPTS', students: 52 },
        { id: 5, name: 'Vedic Maths', students: 11 },
    ];

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active">Concepts</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <div style={styles.headerContainer}>
                                <Card.Title className="mb-0">All Concepts</Card.Title>
                                <div style={styles.headerRightSection}>
                                    <Link to="/create-concept" className="btn btn-primary" style={{backgroundColor: '#0D9E81', borderColor: '#0D9E81'}}>
                                        <i className="bi bi-plus-lg me-1"></i>Create
                                    </Link>
                                    <InputGroup style={{width: '250px'}}>
                                        <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                                        <Form.Control type="search" placeholder="Search" />
                                    </InputGroup>
                                </div>
                            </div>
                        </Card.Header>
                        <Card.Body>
                            <Table responsive striped>
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Students</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {concepts.map((concept, index) => (
                                        <tr key={index}>
                                            <td>{concept.id}</td>
                                            <td>{concept.name}</td>
                                            <td>{concept.students}</td>
                                            <td>
                                                <div style={styles.actionButtons}>
                                                    <Button variant="primary" size="sm"><i className="bi bi-gear-fill"></i></Button>
                                                    <Button size="sm" style={{ backgroundColor: '#7E4BF4', borderColor: '#7E4BF4' }}><i className="bi bi-pencil-fill"></i></Button>
                                                    <Button variant="danger" size="sm"><i className="bi bi-trash-fill"></i></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default AllConcepts;