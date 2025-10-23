import React, { Fragment, useState, useEffect } from "react";
import PageTitle from "../../layouts/PageTitle";
import { Row, Col, Card, Tab, Nav, Spinner } from "react-bootstrap";
import AssignedBooks from "./AssignedBooks";
import AssignedTests from "./AssignedTests";
import AssignedRapidTests from "./AssignedRapidTests";
import HomeWorkCalendar from "./HomeWorkCalendar";
import Performance from "./Performance";
import Upcomingslots from "./Upcomingslots";
import GoToTopButton from "../../components/GoToTopButton"; 
import FetchPaymentWrapper from "../../constant/FetchPaymentWrapper";
 
const tabData = [
  { name: "Assigned Books", icon: "book", component: <AssignedBooks /> },
  { name: "Assigned Tests", icon: "pen-fancy", component: <AssignedTests /> },
  { name: "Assigned Rapid Tests", icon: "pen-alt", component: <AssignedRapidTests /> },
  { name: "Homework", icon: "building", component: <HomeWorkCalendar /> },
  { name: "Performance", icon: "tachometer-alt", component: <Performance /> },
  { name: "Slots", icon: "calendar-alt", component: <Upcomingslots /> },
];

const Dashboard = () => {
  const [activeKey, setActiveKey] = useState(
    () => localStorage.getItem("activeTab") || tabData[0].name.toLowerCase()
  );
  const [tokenReady, setTokenReady] = useState(false);

useEffect(() => {
  const checkToken = () => {
    const tokenDetailsString = localStorage.getItem("userDetails");

    if (tokenDetailsString) {
      try {
        const tokenDetails = JSON.parse(tokenDetailsString);
        const token = tokenDetails?.idToken;

        if (token) {
          setTokenReady(true);
          return;
        }
      } catch (e) {
        console.error("Error parsing userDetails from localStorage", e);
      }
    }

    // Instead of window.location.reload(), redirect to login or clear state
    localStorage.removeItem("userDetails"); 
    setTokenReady(false); 
    // optionally redirect:
    window.location.href = "/login"; 
  };

  checkToken();
}, []);


  // ✅ whenever activeKey changes, persist it
  useEffect(() => {
    if (activeKey) {
      localStorage.setItem("activeTab", activeKey);
    }
  }, [activeKey]);

  if (!tokenReady) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" />
      </div>
    );
  }

  const activeTab = tabData.find(
    (tab) => tab.name.toLowerCase() === activeKey
  );

  return (
    <Fragment>
      <FetchPaymentWrapper />
      <PageTitle
        activeMenu={activeTab?.name || "Tab"}
        motherMenu="Student Dashboard"
        pageContent={activeTab?.name || "Tab"}
      />
      <Row>
        <Col xl={12}>
          <Card>
            <Card.Body className="shadow-lg">
              <div className="custom-tab-1">
                <Tab.Container activeKey={activeKey} onSelect={setActiveKey}>
                  <Nav as="ul" className="nav-tabs">
                    {tabData.map((data, i) => (
                      <Nav.Item as="li" key={i}>
                        <Nav.Link eventKey={data.name.toLowerCase()}>
                          <i className={`la la-${data.icon} me-2`} />
                          {data.name}
                        </Nav.Link>
                      </Nav.Item>
                    ))}
                  </Nav>
                  <Tab.Content className="pt-4">
                    {tabData.map((data, i) => (
                      <Tab.Pane eventKey={data.name.toLowerCase()} key={i}>
                        {React.cloneElement(data.component, {
                          isActive: activeKey === data.name.toLowerCase(),
                        })}
                      </Tab.Pane>
                    ))}
                  </Tab.Content>
                </Tab.Container>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <GoToTopButton />
    </Fragment>
  );
};

export default Dashboard;
