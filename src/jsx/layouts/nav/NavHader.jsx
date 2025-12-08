import React, { Fragment, useContext, useState } from "react";
/// React router dom
import { Link } from "react-router-dom";
import { ThemeContext } from "../../../context/ThemeContext";
import { IMAGES, SVGICON } from '../../constant/theme';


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
  <div className="nav-header" style={logoStyle}>
    <Link to={dashboardLink} className="brand-logo" >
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

    {userType !== "student" && (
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
    )}
  </div>
);

};

export default NavHader;
