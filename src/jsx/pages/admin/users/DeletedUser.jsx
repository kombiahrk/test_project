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

const DeletedUser = () => {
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
        },
        footerContainer: {
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.5rem',
            paddingTop: '1rem',
        }
    };

    const deletedUsers = [
        { id: 'PR1000318SHER', name: 'sherwin', roll: 'PRODIGY 1000318', branch: 'Madambakkam' },
        { id: 'PR1000349JASN', name: 'JASNA ALICE. A', roll: 'PRODIGY 1000349', branch: 'Madambakkam' },
        { id: 'PR1000595SHRU', name: 'SHRUTHI. MS', roll: 'PRODIGY 1000595', branch: 'Madambakkam' },
    ];

    return (
         <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item"><Link to="/all-user">Users</Link></li>
                    <li className="breadcrumb-item active">Deleted Users</li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header>
                             <div style={styles.headerContainer}>
                                <Card.Title className="mb-0">Deleted Users</Card.Title>
                                <div style={styles.headerRightSection}>
                                    <Link to="/all-user" className="btn btn-secondary">Users</Link>
                                    <Link to="/blocked-user" className="btn btn-warning">Blocked Users</Link>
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
                                    {deletedUsers.map((user, index) => (
                                        <tr key={index}>
                                            <td>{user.id}</td>
                                            <td>{user.name}</td>
                                            <td>{user.roll}</td>
                                            <td>{user.branch}</td>
                                            <td>
                                                {/* Image-la irukkura maathiri action buttons */}
                                                <div style={styles.actionButtons}>
                                                    <Button variant="primary" size="sm">
                                                        <i className="bi bi-eye-fill"></i>
                                                    </Button>
                                                    <Button variant="info" size="sm">Restore</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                            {/* Footer Buttons */}
                            <div style={styles.footerContainer}>
                                <Link to="/all-user" className="btn btn-secondary">Users</Link>
                                <Link to="/blocked-user" className="btn btn-warning">Blocked Users</Link>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default DeletedUser;