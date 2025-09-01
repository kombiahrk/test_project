import React from 'react';
import { Col, Row } from 'react-bootstrap';
import PageTitle from '../../layouts/PageTitle';

const AboutStudent = () => {
    return (
        <>
            <PageTitle activeMenu={"Assigned Books"} motherMenu={"Students"}/>
                <Row>
                    <Col xl="6">
                        <div className="card-body">
                            <div className="row text-center">
                                <div className="col-6">
                                    <div className="bgl-primary rounded p-3">
                                        <h4 className="mb-0">Female</h4>
                                        <small>Patient Gender</small>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="bgl-primary rounded p-3">
                                        <h4 className="mb-0">Age: 24</h4>
                                        <small>Years Old</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
        </>
    );
};

export default AboutStudent;