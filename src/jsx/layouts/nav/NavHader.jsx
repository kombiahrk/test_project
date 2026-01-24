import React, { Fragment, useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import { ThemeContext } from "../../../context/ThemeContext";
import { IMAGES, SVGICON } from "../../constant/theme";
import Logout from "../nav/Logout";

export function  NavMenuToggle(){
	setTimeout(()=>{	
		let mainwrapper = document.querySelector("#main-wrapper");
		if(mainwrapper.classList.contains('menu-toggle')){
			mainwrapper.classList.remove("menu-toggle");
		}else{
			mainwrapper.classList.add("menu-toggle");
		}
	},200);
}

const NavHader = () => {
  const [toggle, setToggle] = useState(false);
  const { navigationHader, openMenuToggle, background } = useContext(
    ThemeContext
  );
  const tokenDetailsString = localStorage.getItem("userDetails");
	const tokenDetails = JSON.parse(tokenDetailsString);
	const userType = tokenDetails ? tokenDetails.userType : null;
  const dashboardLink = userType === "student" ? "/dashboard" : userType === "staff" ? "/staff-dashboard" : "/admin-dashboard";
const logoStyle = {
  position: userType === "student" ? "absolute" : "fixed",

};

  return (
  <div className="nav-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 15px' }} >      <Link to={dashboardLink} className="brand-logo">
        {background.value === "dark" || navigationHader !== "color_1" ? (
          <Fragment>
          <img src={IMAGES.Logo} />
          <img src={IMAGES.LogoActive} className="active mobile-view-hide" />
          </Fragment>
        ) : (
        <Fragment>
          {/* SVG Logo */}
        </Fragment>
        )}
      </Link>

      {userType !== "student" ? (
        <>
          <div
            className="nav-control"
            onClick={() => {
              setToggle(!toggle);
              openMenuToggle();
              NavMenuToggle();
            }}
          >
            <div className={`hamburger ${toggle ? "is-active" : ""}`}>
              <span className="line"></span>
              <span className="line"></span>
              <span className="line"></span>
            </div>
          </div>

          <Dropdown as="div" className="header-profile d-md-none">
            <Dropdown.Toggle
              as="div"
              className="nav-link i-false p-0"
              style={{ cursor: "pointer" }}
            >
              <img
                src={IMAGES.Profile || IMAGES.ProfilePlaceholder}
                width="35"
                height="35"
                style={{
                  borderRadius: "50%",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
                alt="User Profile"
              />
            </Dropdown.Toggle>

            <Dropdown.Menu align="end" className="mt-2 shadow">
              <Logout />
            </Dropdown.Menu>
          </Dropdown>
        </>
      ) : (
         <Fragment>
    <Dropdown as="div" className="header-profile d-md-none ms-auto">
        <Dropdown.Toggle as="div" className="nav-link i-false p-0" style={{ cursor: "pointer" }}>
            <div className="nav-control">
                <div className={`hamburger ${toggle ? "is-active" : ""}`}>
                    <span className="line"></span>
                    <span className="line"></span>
                    <span className="line"></span>
                </div>
            </div>
        </Dropdown.Toggle>

        <Dropdown.Menu align="end" className="mt-2 shadow">
            <Link className="dropdown-item" to="/dashboard">Dashboard</Link>
            <Link className="dropdown-item" to="/book-results">Book Results</Link>
            <Link className="dropdown-item" to="/test-results">Test Results</Link>
            <Link className="dropdown-item" to="/rapid-test-results">Rapid Test Results</Link>
            <div className="dropdown-divider"></div>
            <Link to="/student-profile" className="dropdown-item ai-icon">
                <svg id="icon-user1" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-user">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span className="ms-2">Profile</span>
            </Link>
            <Logout />
        </Dropdown.Menu>
    </Dropdown>
    <div className="collapse navbar-collapse student-nav-mobile" id="studentNavbar">
        <ul className="navbar-nav ms-auto header-right">
            <li className="nav-item"><Link className="nav-link" to="/dashboard">Dashboard</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/book-results">Book Results</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/test-results">Test Results</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/rapid-test-results">Rapid Test Results</Link></li>
            
            <Dropdown as="li" className="nav-item header-profile">
                <Dropdown.Menu align="end">
                    <Link to="/student-profile" className="dropdown-item">Profile</Link>
                    <Logout />
                </Dropdown.Menu>
            </Dropdown>
        </ul>
    </div>
</Fragment>
      )}
    </div>
  );

};

export default NavHader;
