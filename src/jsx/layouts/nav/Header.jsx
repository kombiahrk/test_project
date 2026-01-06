import React, { useContext } from "react";

import { Dropdown } from "react-bootstrap";
import { Link } from "react-router-dom";

/// Image
// import profile from "../../../assets/images/profile/education/pic1.jpg";
import profile from "../../../assets/images/avatar/logo.jpg";

import { ThemeContext } from "../../../context/ThemeContext";
import Logout from "../nav/Logout";

const Header = ({ onNote }) => {
  const { background, changeBackground } = useContext(ThemeContext);
  const handleThemeMode = () => {
    if (background.value === "dark") {
      changeBackground({ value: "light", label: "Light" });
    } else {
      changeBackground({ value: "dark", label: "Dark" });
    }
  };
  const tokenDetailsString = localStorage.getItem("userDetails");
  const tokenDetails = JSON.parse(tokenDetailsString);
  const userType = tokenDetails ? tokenDetails.userType : null;
  const userName = tokenDetails ? tokenDetails.displayName : null;

  const studentProfile = JSON.parse(localStorage.getItem("studentProfile"));
  const profileImg = studentProfile?.photo_url;

  return (
    <>
      {userType !== "student" ? (
        <div className="header">
          <div className="header-content">
            <nav className="navbar navbar-expand">
              <div className="collapse navbar-collapse justify-content-between">
                <div className="header-left">
                  <div className="search_bar dropdown"></div>
                </div>
                <ul className="navbar-nav header-right align-items-baseline">
                  <li className="nav-item dropdown notification_dropdown d-none d-lg-block">
                    <Link to={"#"} className={`nav-link bell dlab-theme-mode p-0 ${background.value === "dark" ? "active" : ""}`} onClick={() => handleThemeMode()}>
                      <i id="icon-light" className="fas fa-sun"></i>
                      <i id="icon-dark" className="fas fa-moon"></i>
                    </Link>
                  </li>

                  <Dropdown as="li" className="nav-item header-profile">
                    <Dropdown.Toggle to={"#"} className="nav-link i-false" as="div">
                      {profileImg ? <img src={profileImg} width="20" style={{ borderRadius: "50%" }} alt="" /> : <img src={profile} width="20" alt="" />}
                    </Dropdown.Toggle>
                    <Dropdown.Menu align="end" className="mt-3 dropdown-menu dropdown-menu-right ">
                      <Link to={"/student-profile"} className="dropdown-item ai-icon icon-bell-effect">
                        <svg id="icon-user1" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="feather feather-user">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                          <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        <span className="ms-2">Profile </span>
                      </Link>

                      <Logout />
                    </Dropdown.Menu>
                  </Dropdown>
                </ul>
              </div>
            </nav>
          </div>
        </div>
      ) : (
        <div className="header student-header">
          <div className="header-content">
            <nav className="navbar navbar-expand-lg navbar-light">
              {/* LEFT TITLE */}
              <h4 className="m-0">Welcome {userName ? userName : ""}</h4>

              {/* MOBILE TOGGLER BUTTON */}
              <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#studentNavbar" aria-controls="studentNavbar" aria-expanded="false" aria-label="Toggle navigation">
                <span className="navbar-toggler-icon"></span>
              </button>

              {/* COLLAPSIBLE MENU */}
              <div className="collapse navbar-collapse" id="studentNavbar">
                <ul className="navbar-nav ms-auto header-right">
                  <li className="nav-item">
                    <Link className="nav-link" to="/dashboard">
                      Dashboard
                    </Link>
                  </li>

                  <li className="nav-item">
                    <Link className="nav-link" to="/book-results">
                      Book Results
                    </Link>
                  </li>

                  <li className="nav-item">
                    <Link className="nav-link" to="/test-results">
                      Test Results
                    </Link>
                  </li>

                  <li className="nav-item">
                    <Link className="nav-link" to="/rapid-test-results">
                      Rapid Test Results
                    </Link>
                  </li>

                  <Dropdown as="li" className="nav-item header-profile">
                    <Dropdown.Toggle as="div" className="nav-link">
                      {profileImg ? <img src={profileImg} width="25" style={{ borderRadius: "50%" }} /> : <img src={profile} width="25" />}
                    </Dropdown.Toggle>

                    <Dropdown.Menu align="end">
                      <Link to="/student-profile" className="dropdown-item">
                        Profile
                      </Link>
                      <Logout />
                    </Dropdown.Menu>
                  </Dropdown>
                </ul>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
