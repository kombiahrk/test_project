import React from 'react';
import { Row, Col, Card, Form, Button, Table, Badge } from 'react-bootstrap'; 
import { Link } from 'react-router-dom';

const AllUsers = () => {
    const users = [
        { id: 'admin', name: 'Prodigy Academy', role: 'admin', roll: 'PR10000', calibre: '', doj: '', branch: '', actions: ['view'] },
        { id: 'PR10000', name: 'My Prodigy 1', role: 'student', subrole: 'ABACUS', roll: 'Prodigy 10000', calibre: 'Nimble', doj: '2018-04-11', branch: 'Madambakkam', actions: ['view', 'edit', 'key', 'block', 'delete'] },
        { id: 'PR10001', name: 'My Prodigy 2', role: 'student', subrole: 'ABACUS', roll: 'Prodigy 10001', calibre: 'Nimble', doj: '2014-12-14', branch: 'Madambakkam', actions: ['view', 'edit', 'key', 'block', 'delete'] },
        { id: 'PRCMDADMIN', name: 'CMD ADMIN', role: 'admin', roll: 'Prodigy 10002', calibre: 'Prodigy', doj: '2014-12-14', branch: 'Madambakkam', actions: ['view', 'edit', 'key', 'block'] },
        { id: 'PR1000031MAAN', name: 'MAANASI. B', role: 'student', subrole: 'ABACUS', roll: 'PRODIGY 1000031', calibre: 'Genius', doj: '2016-04-25', branch: 'Madambakkam', actions: ['view', 'edit', 'key', 'block', 'delete'] },
    ];

    return (
        <>
            <div className="page-titles">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to="/dashboard">Home</Link></li>
                    <li className="breadcrumb-item active"><Link to="/users">Users</Link></li>
                </ol>
            </div>
            
            <Row>
                <Col lg={12}>
                    <Card>
                        <Card.Header className="d-flex flex-wrap justify-content-between align-items-center">
                            <div className="d-flex align-items-center mb-2 mb-lg-0">
                                <Card.Title className="mb-0 me-3">Users</Card.Title>
                                <div className="d-flex">
                                    <Form.Control type="search" placeholder="Search" className="me-2" style={{width: '150px'}}/>
                                    <Form.Select className="me-2" style={{width: '150px'}}>
                                        <option>Select type</option>
                                        <option>Admin</option>
                                        <option>Student</option>
                                    </Form.Select>
                                    <Button variant="primary">Search</Button>
                                </div>
                            </div>
                            <div>
                                <Button variant="primary" className="me-2" style={{ backgroundColor: '#6C42A1', borderColor: '#6C42A1' }}>
                                    <i className="bi bi-download me-1"></i>Download
                                </Button>
                                <Link to="/create-user" className="btn btn-primary me-2" style={{ backgroundColor: '#0D9E81', borderColor: '#0D9E81' }}>
                                    <i className="bi bi-plus-lg me-1"></i>User
                                </Link>
                                <Link to="/blocked-user" className="btn btn-warning me-2">Blocked Users</Link>
                                <Link to="/deleted-user" className="btn btn-danger">Deleted Users</Link>
                            </div>
                        </Card.Header>
                        <Card.Body>
                            <Table responsive striped>
                                <thead>
                                    <tr>
                                        <th>User ID</th>
                                        <th>Name</th>
                                        <th>Roll Number</th>
                                        <th>Calibre</th>
                                        <th>DOJ</th>
                                        <th>Branch</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user, index) => (
                                        <tr key={index}>
                                            <td>
                                                <div>{user.id}</div>
                                                <Badge bg={user.role === 'admin' ? 'info' : 'success'} text={user.role === 'admin' ? 'dark' : 'white'} >{user.role}</Badge>
                                            </td>
                                            <td>
                                                <div>{user.name}</div>
                                                {user.subrole && <Badge bg="primary">{user.subrole}</Badge>}
                                            </td>
                                            <td>{user.roll}</td>
                                            <td>{user.calibre}</td>
                                            <td>{user.doj}</td>
                                            <td>{user.branch}</td>
                                            <td>
                                                {user.actions.includes('view') && <Button variant="primary" size="sm" className="me-1"><i className="bi bi-eye-fill"></i></Button>}
                                                {user.actions.includes('edit') && <Button style={{ backgroundColor: '#7E4BF4', borderColor: '#7E4BF4' }} size="sm" className="me-1"><i className="bi bi-pencil-fill text-white"></i></Button>}
                                                {user.actions.includes('key') && <Button variant="dark" size="sm" className="me-1"><i className="bi bi-key-fill"></i></Button>}
                                                {user.actions.includes('block') && <Button variant="warning" size="sm" className="me-1"><i className="bi bi-slash-circle-fill text-white"></i></Button>}
                                                {user.actions.includes('delete') && <Button variant="danger" size="sm" className="me-1"><i className="bi bi-trash-fill"></i></Button>}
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

export default AllUsers;