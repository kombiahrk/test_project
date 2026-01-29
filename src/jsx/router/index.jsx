import React, { useContext } from "react";
import { Routes, Route, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
/// Css
import "./../index.css";
import "./../chart.css";
import "./../step.css";
import "./../Abacus.css";
import "./../editlocation.css";

/// Layout
import Nav from "./../layouts/nav";
import Footer from "./../layouts/Footer";
import { ThemeContext } from "../../context/ThemeContext";

//Scroll To Top
import ScrollToTop from "./../layouts/ScrollToTop";

/// Dashboard
import Home from "./../pages/dashboard/Home";

import EmptyPage from "./../pages/dashboard/EmptyPage";
import Dashboard from "../pages/admin/dashboard/dashboard.jsx";

import FetchPaymentWrapper from "./../constant/FetchPaymentWrapper"; // import wrapper



//Professor
import AllProfessor from "./../pages/professors/AllProfessor";
import AddProfessor from "./../pages/professors/AddProfessor";
import EditProfessor from "./../pages/professors/EditProfessor";
import ProfileProfessor from "./../pages/professors/ProfileProfessor";

import AllStudent from "./../pages/students/AllStudent";
import AddStudent from "./../pages/students/AddStudent";
import EditStudent from "./../pages/students/EditStudent";
import AboutStudent from "./../pages/students/AboutStudent";
import TabView from "../pages/students/Dashboard";

//Attendance
import EnterAttendance from "./../pages/attendance/EnterAttendance";
import ViewAttendance from "./../pages/attendance/ViewAttendance";
import AttendanceHistory from "./../pages/attendance/AttendanceHistory";
import EditAttendance from "./../pages/attendance/EditAttendance";
import EditAttendanceEntry from "../pages/attendance/EditAttendanceEntry";
import LeaveDetails from "../pages/attendance/LeaveDetails.jsx";
import DeleteAttendance from "./../pages/attendance/DeleteAttendance";

//Test
import AllTest from "./../pages/admin/test/AllTest";
import ViewAllTest from "./../pages/admin/test/ViewAllTest";
import CreateTest from "./../pages/admin/test/CreateTest";
import ViewTest from "./../pages/admin/test/ViewTest";
import UpdateTest from "./../pages/admin/test/UpdateTest";
import EditTest from "./../pages/admin/test/EditTest";
import DeleteTest from "./../pages/admin/test/DeleteTest";

//Book Issue

//Time Slot
import AllTimeSlot from "./../pages/admin/timeslot/AllTimeSlot.jsx";
import CreateTimeSlot from "./../pages/admin/timeslot/CreateTimeSlot.jsx";
import DocumentUpload from "../pages/admin/timeslot/DocumentUpload.jsx";
import EditTimeSlot from "./../pages/admin/timeslot/EditTimeSlot.jsx";
import ViewTimeSlots from "./../pages/admin/timeslot/ViewTimeSlots.jsx";

import PermanentSlotRequest from "./../pages/admin/slotshedule/PermanentSlotRequest";

//rapid test
import AllRapidTest from "./../pages/admin/rapidtest/AllRapidTest";
import CreateRapidTest from "./../pages/admin/rapidtest/CreateRapidTest.jsx";
import EditRapidTest from "./../pages/admin/rapidtest/EditRapidTest";
import ViewRapidTest from "./../pages/admin/rapidtest/ViewRapidTest";

//Rapid Test Result
import RapidTestResult from "../pages/admin/rapidtestresult/RapidTestResult.jsx";

//website
import Banners from "./../pages/admin/banners/Banners.jsx";

//courses
import Courses from "./../pages/admin/courses/Courses.jsx";

//Gallery
import Gallery from "./../pages/admin/gallery/Gallery.jsx";

//Testimonials
import Testimonials from "./../pages/admin/testimonials/Testimonials.jsx";

//branches
import Branches from "./../pages/admin/branches/Branches.jsx";

//SocialMediaLinks
import SocialMediaLinks from "./../pages/admin/socialmedialinks/SocialMediaLinks.jsx";

//ContactRequests
import ContactRequests from "./../pages/admin/contactrequests/ContactRequests";

import BookResults from "../pages/books/BookResults";
import TestResults from "../pages/admin/test/TestResults";

import RapidTestResults from "./../pages/students/RapidTestResults";
import RapidTestInstructions from "./../pages/students/RapidTestInstructions";
import RapidTest from "./../pages/students/RapidTest";
import StudentProfile from "./../pages/students/StudentProfile";
import Abacus from "./../pages/students/AbacusToolkit";


//Staff
import AllStaff from "./../pages/staff/AllStaff";
import AddStaff from "./../pages/staff/AddStaff";
import EditStaff from "./../pages/staff/EditStaff";
import ProfileStaff from "./../pages/staff/ProfileStaff";



//Fees
import FeeCollection from "./../pages/fees/FeeCollection";
import AddFees from "./../pages/fees/AddFees";
import FeesReceipt from "./../pages/fees/FeesReceipt";

//Fees Info
import CreateReceipt from "../pages/admin/fees/CreateReceipt.jsx";

//Slot Shedule
import SlotSchedule from "../pages/admin/slotshedule/SlotShedule.jsx";
//Users
import AllUsers from "./../pages/admin/users/AllUsers";
import CreateUser from "./../pages/admin/users/CreateUser";
import BlockedUser from "./../pages/admin/users/BlockedUser";
import DeletedUser from "./../pages/admin/users/DeletedUser";
import ViewUser from "./../pages/admin/users/ViewUser";
import EditUser from "./../pages/admin/users/EditUser";
import TestView from "./../pages/admin/users/TestView";
import BookView from "./../pages/admin/users/BookView";
import RapidView from "./../pages/admin/users/RapidView";
import ShowHomework from "./../pages/admin/users/ShowHomework";

//Location
import AllLocations from "./../pages/admin/location/AllLocation";
import CreateLocation from "./../pages/admin/location/CreateLocation";
import EditLocation from "./../pages/admin/location/EditLocation";
import ConceptMapping from "./../pages/admin/location/ConceptMapping";

//Concepts
import AllConcepts from "./../pages/admin/concepts/AllConcepts.jsx";
import CreateConcept from "./../pages/admin/concepts/CreateConcepts";
import EditConcept from "./../pages/admin/concepts/EditConcepts";
import ManageConceptLevels from "./../pages/admin/concepts/ManageConceptLevels";
import EditConceptLevel from "./../pages/admin/concepts/EditConceptLevel";

//Books
import AllBooks from "./../pages/admin/book/AllBooks.jsx";
import CreateBook from "./../pages/admin/book/CreateBook.jsx";
import EditBook from "./../pages/admin/book/EditBook.jsx";
import ViewOneBook from "./../pages/admin/book/ViewOneBook.jsx";

/// Pages
import LockScreen from "./../pages/error/LockScreen";
import Error400 from "./../pages/error/Error400";
import Error403 from "./../pages/error/Error403";
import Error404 from "./../pages/error/Error404";
import Error500 from "./../pages/error/Error500";
import Error503 from "./../pages/error/Error503";

//Import our pages
import AssignedBooks from "./../pages/students/AssignedBooks";
import BookDetail from "./../pages/students/BookDetail";
import TestInstructions from "./../pages/students/TestInstructions.jsx";
import TestTakingPage from "./../pages/students/TestTakingPage.jsx";

import TestSubmissionSuccess from "./../pages/students/TestSubmissionSuccess";

import { Navigate } from "react-router-dom";

function RoleRedirect() {
  const userType =
    JSON.parse(localStorage.getItem("userDetails"))?.userType;

  if (userType === "student") {
    return <Navigate to="dashboard" replace />;
  }

  if (userType === "admin") {
    return <Navigate to="admin-dashboard" replace />;
  }

  if (userType === "staff") {
    return <Navigate to="staff-dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

const Markup = () => {
  const allroutes = [
    /// Dashboard
    { url: "dashboard", component: <Home /> },
    { url: "admin-dashboard", component: <Dashboard /> },
    { url: "staff-dashboard", component: <Dashboard /> },

   

    //Professors
    { url: "all-professors", component: <AllProfessor /> },
    { url: "add-professor", component: <AddProfessor /> },
    { url: "edit-professor", component: <EditProfessor /> },
    { url: "professor-profile", component: <ProfileProfessor /> },

    //Student
    { url: "all-students", component: <AllStudent /> },
    { url: "add-student", component: <AddStudent /> },
    { url: "edit-student", component: <EditStudent /> },
    { url: "about-student", component: <AboutStudent /> },

    { url: "rapid-test-results", component: <RapidTestResults /> },
    {
      url: "rapid-test-instructions/:id",
      component: <RapidTestInstructions />,
    },
    { url: "rapid-test/:id", component: <RapidTest /> },
    { url: "student-profile", component: <StudentProfile /> },
    { url: "abacustool-kit", component: <Abacus /> },

    //Attendance
    { url: "enter-attendance", component: <EnterAttendance /> },
    { url: "view-attendance", component: <ViewAttendance /> },
    { url: "leave-details", component: <LeaveDetails /> },
    { url: "attendance/history/:userId", component: <AttendanceHistory /> },
    { url: "edit-attendance", component: <EditAttendance /> },
    {
      url: "attendance/edit-entry/:attendanceId",
      component: <EditAttendanceEntry />,
    },
    { url: "deleted-attendance", component: <DeleteAttendance /> },

    //Test

    { url: "get-all-test-data", component: <AllTest /> },

    { url: "create-test", component: <CreateTest /> },
    { url: "view-test", component: <ViewTest /> },
    { url: "view-all-test/:id", component: <ViewAllTest /> },
    { url: "update-test", component: <UpdateTest /> },
    { url: "edit-test/:id", component: <EditTest /> },
    { url: "delete-test", component: <DeleteTest /> },

    //Book Issue

    //AllTimeSlot
    { url: "all-time-slot", component: <AllTimeSlot /> },
    { url: "permanent-slots-requests", component: <PermanentSlotRequest /> },
    { url: "create-time-slot", component: <CreateTimeSlot /> },
    { url: "upload-documents", component: <DocumentUpload /> },
    { url: "edit-time-slot/:id", component: <EditTimeSlot /> },
    { url: "view-time-slot/:id", component: <ViewTimeSlots /> },

    //RapidTest

    { url: "get-all-rapid-test-data", component: <AllRapidTest /> },
    { url: "create-rapid-test", component: <CreateRapidTest /> },
    { url: "edit-rapid-test/:id", component: <EditRapidTest /> },
    { url: "view-rapid-test/:id", component: <ViewRapidTest /> },

    //Rapid Test Result
    { url: "rapid-test-result", component: <RapidTestResult /> },

    //banners
    { url: "banners", component: <Banners /> },

    //courses
    { url: "courses", component: <Courses /> },

    //Gallery
    { url: "gallery", component: <Gallery /> },

    //Testimonials
    { url: "testimonials", component: <Testimonials /> },

    //branches
    { url: "branches", component: <Branches /> },

    //SocialMediaLinks
    { url: "social-media-links", component: <SocialMediaLinks /> },

    //ContactRequests
    { url: "contact-requests", component: <ContactRequests /> },

    //Books
    { url: "book-results", component: <BookResults /> },

    //Test
    { url: "test-results", component: <TestResults /> },

    //Staff
    { url: "all-staff", component: <AllStaff /> },
    { url: "add-staff", component: <AddStaff /> },
    { url: "edit-staff", component: <EditStaff /> },
    { url: "staff-profile", component: <ProfileStaff /> },



    //fees
    { url: "fees-collection", component: <FeeCollection /> },
    { url: "add-fees", component: <AddFees /> },
    { url: "fees-receipt", component: <FeesReceipt /> },

    //Slot Shedule
    { url: "slot-schedule", component: <SlotSchedule /> },

    // Fees Info
    { url: "create-receipt", component: <CreateReceipt /> },

    //Users
    { url: "all-user", component: <AllUsers /> },
    { url: "create-user", component: <CreateUser /> },
    { url: "blocked-user", component: <BlockedUser /> },
    { url: "deleted-user", component: <DeletedUser /> },
    { url: "view-user/:id", component: <ViewUser /> },
    { url: "edit-user/:id", component: <EditUser /> },
    { url: "book-results/:userId", component: <BookResults /> },
    { url: "test-results/:userId", component: <TestResults /> },
    { url: "test-view/:ansId/:userId", component: <TestView /> },
    { url: "book-view/:resultId", component: <BookView /> },
    { url: "rapid-view/:testId/:resultId", component: <RapidView /> },
    { url: "show-homework/:id", component: <ShowHomework /> },

    //Location
    { url: "all-location", component: <AllLocations /> },
    { url: "create-location", component: <CreateLocation /> },
    { url: "edit-location/:id", component: <EditLocation /> },
    { url: "concept-mapping/:id", component: <ConceptMapping /> },

    //Concepts
    { url: "all-concepts", component: <AllConcepts /> },
    { url: "create-concepts", component: <CreateConcept /> },
    { url: "edit-concept/:id", component: <EditConcept /> },
    {
      url: "manage-concept-levels/:conceptId",
      component: <ManageConceptLevels />,
    },
    { url: "edit-concept-level/:levelId", component: <EditConceptLevel /> },

    //Books
    { url: "all-books", component: <AllBooks /> },
    { url: "create-book", component: <CreateBook /> },
    { url: "edit-book/:id", component: <EditBook /> },
    { url: "admin/books/show/:id", component: <ViewOneBook /> },


    /// pages
    { url: "empty", component: <EmptyPage /> },
    // { url: 'todo', component: <Todo/> },

    //our edits
    { url: "assigned-books", component: <AssignedBooks /> },
    { url: "student/book/:id/show", component: <BookDetail /> },
    { url: "student/test/:testId/show", component: <TestInstructions /> },
    { url: "student/test/:id/start", component: <TestTakingPage /> },
    {
      url: "panel/test-submitted",
      component: <TestSubmissionSuccess />,
    },
  ];

  return (
    <>
      <Routes>
        <Route path="/page-lock-screen" element={<LockScreen />} />
        <Route path="/page-error-400" element={<Error400 />} />
        <Route path="/page-error-403" element={<Error403 />} />
        <Route path="/page-error-404" element={<Error404 />} />
        <Route path="/page-error-500" element={<Error500 />} />
        <Route path="/page-error-503" element={<Error503 />} />
        <Route element={<MainLayout />}>
        <Route path="" element={<RoleRedirect />} />
          {allroutes.map((data, i) => (
            <Route
              key={i}
              exact
              path={`${data.url}`}
              element={data.component}
            />
          ))}
        </Route>
        <Route path="*" element={<Error404 />} />
      </Routes>
      <ScrollToTop />
    </>
  );
};

function MainLayout() {
  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const userType = tokenDetails ? tokenDetails.userType : null;
  const { sidebariconHover } = useContext(ThemeContext);
  const sideMenu = useSelector((state) => state.sideMenu);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const viewMode = queryParams.get("view-mode");
  return (
    <>
      <div
        id="main-wrapper"
        className={`${userType + "-panel" || ""} show  ${
          sidebariconHover ? "iconhover-toggle" : ""
        } ${sideMenu ? "menu-toggle" : ""}`}
      >
        <Nav />
        <div className={`content-body ${viewMode === "on" ? "ml-0 pt-0" : ""}`}>
          <div className="container-fluid">
            <Outlet />
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
}

export default Markup;
