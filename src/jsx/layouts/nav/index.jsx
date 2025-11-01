import React, { Fragment, useState } from "react";
import { useLocation } from "react-router-dom";
import SideBar from "./SideBar";
import NavHader from "./NavHader";
import Header from "./Header";
import ChatBox from "../ChatBox";

const JobieNav = ({ title, onClick: ClickToAddEvent, onClick2, onClick3 }) => {
  const [toggle, setToggle] = useState("");
  const onClick = (name) => setToggle(toggle === name ? "" : name);
  const tokenDetailsString = localStorage.getItem("userDetails");
	const tokenDetails = JSON.parse(tokenDetailsString);
	const userType = tokenDetails ? tokenDetails.userType : null;

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const viewMode = queryParams.get("view-mode");

  return (
    <Fragment>
      {viewMode !== "on" ? <NavHader /> : null}
      <ChatBox onClick={() => onClick("chatbox")} toggle={toggle} />
      {viewMode !== "on" ? <Header
        onNote={() => onClick("chatbox")}
        onNotification={() => onClick("notification")}
        onProfile={() => onClick("profile")}
        toggle={toggle}
        title={title}
        onBox={() => onClick("box")}
        onClick={() => ClickToAddEvent()}
      />
      : null}
      {userType !== "student" && viewMode !== "on" ? <SideBar /> : null}
    </Fragment>
  );
};

export default JobieNav;
