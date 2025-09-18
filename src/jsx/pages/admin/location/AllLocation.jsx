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

const AllLocations = () => {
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

    const locations = [
        { id: 1, name: 'ADHI Global', type: 'Associate', students: 0, concepts: 1 },
        { id: 2, name: 'ADONAI - BLR', type: 'Branch', students: 0, concepts: 2 },
        { id: 3, name: 'BLR - ADONAI', type: 'Corporate', students: 1, concepts: 2 },
        { id: 4, name: 'Kamarajapuram', type: 'Branch', students: 0, concepts: 1 },
        { id: 5, name: 'KYTE Pallavaram', type: 'Associate', students: 0, concepts: 1 },
        { id: 6, name: 'Madambakkam', type: 'Corporate', students: 342, concepts: 4 },
    ];

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active">Locations</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <div style={styles.headerContainer}>
                                <Card.Title className="mb-0">All Locations</Card.Title>
                                <div style={styles.headerRightSection}>
                                    <Link to="/create-location" className="btn btn-primary" style={{backgroundColor: '#0D9E81', borderColor: '#0D9E81'}}>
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
                                        <th>Type</th>
                                        <th>Students</th>
                                        <th>Concepts</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {locations.map((loc, index) => (
                                        <tr key={index}>
                                            <td>{loc.id}</td>
                                            <td>{loc.name}</td>
                                            <td>{loc.type}</td>
                                            <td>{loc.students}</td>
                                            <td>{loc.concepts}</td>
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

export default AllLocations;