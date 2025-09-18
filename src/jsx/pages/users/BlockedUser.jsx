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

const BlockedUser = () => {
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

    const blockedUsers = [
        { id: 'PR1000001PRIT', name: 'PRITHIVIRAJ. S', roll: 'PRODIGY 100001', branch: 'Madambakkam' },
        { id: 'PR1000002JOHA', name: 'JOHAAN E FEJO', roll: 'PRODIGY 100002', branch: 'Madambakkam' },
        { id: 'PR1000003JAIS', name: 'JAISHNAV. R', roll: 'PRODIGY 100003', branch: 'KYTE Pallavaram' },
        { id: 'PR1000004RISH', name: 'RISHI ABISHEK', roll: 'PRODIGY 100004', branch: 'Madambakkam' },
        { id: 'PR1000005ABHI', name: 'ABHINAV PANWAR', roll: 'PRODIGY 100005', branch: 'Madambakkam' },
        { id: 'PR1000006RISH', name: 'RISHAB PANWAR', roll: 'PRODIGY 100006', branch: 'Madambakkam' },
        { id: 'PR1000007ABIS', name: 'ABISHEK. M', roll: 'PRODIGY 100007', branch: 'KYTE Pallavaram' },
    ];

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/all-user">Users</Link></li>
                    <li className="breadcrumb-item active">Blocked Users</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                            <div style={styles.headerContainer}>
                                <Card.Title className="mb-0">Blocked Users</Card.Title>
                                <div style={styles.headerRightSection}>
                                    <Link to="/all-user" className="btn btn-primary">Users</Link>
                                    <Link to="/deleted-user" className="btn btn-danger">Deleted Users</Link>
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
                                        <th>User ID</th>
                                        <th>Name</th>
                                        <th>Roll Number</th>
                                        <th>Branch</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {blockedUsers.map((user, index) => (
                                        <tr key={index}>
                                            <td>{user.id}</td>
                                            <td>{user.name}</td>
                                            <td>{user.roll}</td>
                                            <td>{user.branch}</td>
                                            <td>
                                                <div style={styles.actionButtons}>
                                                    <Button variant="primary" size="sm">
                                                        <i className="bi bi-eye-fill"></i>
                                                    </Button>
                                                    <Button variant="success" size="sm">
                                                        <i className="bi bi-unlock-fill"></i>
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

export default BlockedUser;