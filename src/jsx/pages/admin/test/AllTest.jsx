import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Table, InputGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const useWindowSize = () => {
    const [windowSize, setWindowSize] = useState({
        width: undefined,
    });

    useEffect(() => {
        function handleResize() {
            setWindowSize({
                width: window.innerWidth,
            });
        }
        
        window.addEventListener("resize", handleResize);
        handleResize();
        
        return () => window.removeEventListener("resize", handleResize);
    }, []); 

    return windowSize;
};

const AllTest = () => {
    const { width } = useWindowSize();
    const isMobile = width <= 768;

    const styles = {
        headerContainer: {
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'stretch' : 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: '1rem',
        },
        headerRightSection: {
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'stretch' : 'center',
            gap: '0.5rem',
        },
        actionButtons: {
            display: 'flex',
            gap: '0.5rem', 
        }
    };

    const tests = [
        { id: 1, name: 'Speed-Nimble-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Nimble', questions: 240, duration: '5 mins' },
        { id: 2, name: 'Speed-Winner-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Winner', questions: 180, duration: '5 mins' },
        { id: 3, name: 'Speed-Proficient-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Proficient', questions: 160, duration: '5 mins' },
        { id: 4, name: 'Speed-Ace-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Ace', questions: 170, duration: '5 mins' },
        { id: 5, name: 'Speed-Master-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Master', questions: 100, duration: '5 mins' },
        { id: 6, name: 'Speed-Adroit-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Adroit', questions: 160, duration: '5 mins' },
        { id: 7, name: 'Speed-Wizard-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Wizard', questions: 190, duration: '5 mins' },
        { id: 8, name: 'Speed-Virtuoso-Test1', type: 'Speed', category: 'Non Editable', calibre: 'Virtuoso', questions: 210, duration: '5 mins' },
    ];

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active"><Link to="/all-tests">All Tests</Link></li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <div style={styles.headerContainer}>
                                <Card.Title className="mb-0">All Tests</Card.Title>
                                <div style={styles.headerRightSection}>
                                    <Link to="/create-test" className="btn btn-primary" style={{backgroundColor: '#0D9E81', borderColor: '#0D9E81'}}>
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
                                        <th>Category</th>
                                        <th>Calibre</th>
                                        <th>Questions</th>
                                        <th>Duration</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tests.map((test, index) => (
                                        <tr key={index}>
                                            <td>{test.id}</td>
                                            <td>{test.name}</td>
                                            <td>{test.type}</td>
                                            <td>{test.category}</td>
                                            <td>{test.calibre}</td>
                                            <td>{test.questions}</td>
                                            <td>{test.duration}</td>
                                            <td>
                                                <div style={styles.actionButtons}>
                                                    <Button variant="primary" size="sm">
                                                        <i className="bi bi-eye-fill"></i>
                                                    </Button>
                                                    <Button size="sm" style={{ backgroundColor: '#7E4BF4', borderColor: '#7E4BF4' }}>
                                                        <i className="bi bi-pencil-fill"></i>
                                                    </Button>
                                                    <Button variant="danger" size="sm">
                                                        <i className="bi bi-trash-fill"></i>
                                                    </Button>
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

export default AllTest;