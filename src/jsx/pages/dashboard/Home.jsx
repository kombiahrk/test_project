import React from 'react';
import { Col, Row } from "react-bootstrap";
import Dashboard from '../students/Dashboard';
import StudentSideBar from '../../layouts/nav/StudentSideBar';

const Home = () => {
    return (
        <>
			<Row>
				<Col xl={3} lg={3} sm={3}>
					<StudentSideBar />
				</Col>
				<Col>
					<Dashboard />
				</Col>
			</Row>
        </>
    );
};

export default Home;
