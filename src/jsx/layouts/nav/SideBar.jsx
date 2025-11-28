import React, { useReducer, useContext, useEffect, useState } from "react";
import { Collapse } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useMenuList } from "./Menu";
import { useScrollPosition } from "@n8tb1t/use-scroll-position";
import { ThemeContext } from "../../../context/ThemeContext";
import FullLoader from "../../components/FullLoader";
import axios from "axios";
import { API_URLS } from "../../constant/Constants";
import { TOKEN } from "../../constant/Token";

const reducer = (previousState, updatedState) => ({
  ...previousState,
  ...updatedState,
});

const initialState = {
  active: "",
  activeSubmenu: "",
};

const SideBar = () => {
  const { menuList, loading } = useMenuList();
  const {
    iconHover,
    sidebarposition,
    headerposition,
    sidebarLayout,
    ChangeIconSidebar,
  } = useContext(ThemeContext);

  const [state, setState] = useReducer(reducer, initialState);
  const [hideOnScroll, setHideOnScroll] = useState(true);
  const [pendingRequestCount, setPendingRequestCount] = useState(0);
  const [pendingLeavesCount, setPendingLeavesCount] = useState(0);

  useEffect(() => {
    const fetchPendingRequestCount = async () => {
      try {
        const response = await axios.get(API_URLS.GET_PENDING_PERMANENT_SLOT_REQUESTS_COUNT, {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        });
        if (response.data.status) {
          setPendingRequestCount(response.data.count);
        }
      } catch (error) {
        console.error("Error fetching pending permanent slot request count:", error);
      }
    };

    const fetchPendingLeavesCount = async () => {
        try {
            const response = await axios.get(API_URLS.GET_PENDING_LEAVES_COUNT, {
                headers: {
                    Authorization: `Bearer ${TOKEN}`,
                },
            });
            if (response.data.status) {
                setPendingLeavesCount(response.data.count);
            }
        } catch (error) {
            console.error("Error fetching pending leaves count:", error);
        }
    };

    fetchPendingRequestCount();
    fetchPendingLeavesCount();
  }, []);

  useScrollPosition(
    ({ prevPos, currPos }) => {
      const isShow = currPos.y > prevPos.y;
      if (isShow !== hideOnScroll) setHideOnScroll(isShow);
    },
    [hideOnScroll]
  );

  const handleMenuActive = (status) => {
    setState({ active: state.active === status ? "" : status });
  };

  const handleSubmenuActive = (status) => {
    setState({ activeSubmenu: state.activeSubmenu === status ? "" : status });
  };

  // Get current path
  let path = window.location.pathname;
  path = path.split("/");
  path = path[path.length - 1];

  useEffect(() => {
    let active = "";
    let activeSubmenu = "";

    menuList.forEach((menu) => {
      menu.content?.forEach((sub) => {
        if (path === sub.to) active = menu.title;
        sub.content?.forEach((child) => {
          if (path === child.to) {
            activeSubmenu = sub.title;
            active = menu.title;
          }
        });
      });
    });

    setState({ active, activeSubmenu });
  }, [path, menuList]);

  if (loading) {
    return <FullLoader />;
  }

  return (
    <div
      onMouseEnter={() => ChangeIconSidebar(true)}
      onMouseLeave={() => ChangeIconSidebar(false)}
      className={`dlabnav ${iconHover} ${
        sidebarposition.value === "fixed" &&
        sidebarLayout.value === "horizontal" &&
        headerposition.value === "static"
          ? hideOnScroll > 120
            ? "fixed"
            : ""
          : ""
      }`}
    >
      <div className="dlabnav-scroll">
        <ul className="metismenu" id="menu">
          {!loading &&
            menuList.map((menu, index) => {
              const menuClass = menu.classsChange;

              // Render Section Titles
              if (menuClass === "menu-title") {
                return (
                  <li
                    key={index}
                    className={`nav-label ${menuClass} ${menu.extraclass || ""}`}
                  >
                    {typeof menu.title === "string" ? menu.title : ""}
                  </li>
                );
              }

              // Render Menu Items
              return (
                <li
                  key={index}
                  className={`${
                    state.active === menu.title ? "mm-active" : ""
                  } ${menu.to === path ? "mm-active" : ""}`}
                >
                  {menu.content && menu.content.length > 0 ? (
                    <>
                      <Link
                        to="#"
                        className="has-arrow"
                        onClick={() => handleMenuActive(menu.title)}
                      >
                        {React.isValidElement(menu.iconStyle)
                          ? menu.iconStyle
                          : menu.iconStyle
                          ? <i className={menu.iconStyle}></i>
                          : null}
                        <span className="nav-text">
                        {typeof menu.title === "string" ? menu.title : ""}
                        {menu.title === "Time Slot & Docs" && pendingRequestCount > 0 && (
                          <span className="badge badge-primary ms-2">{pendingRequestCount}</span>
                        )}
                      </span>
                      </Link>

                      <Collapse in={state.active === menu.title}>
                        <ul>
                          {menu.content.map((sub, i) => (
                            <li
                              key={i}
                              className={`${
                                state.activeSubmenu === sub.title
                                  ? "mm-active"
                                  : ""
                              } ${sub.to === path ? "mm-active" : ""}`}
                            >
                              {sub.content && sub.content.length > 0 ? (
                                <>
                                  <Link
                                    to={sub.to}
                                    className={sub.hasMenu ? "has-arrow" : ""}
                                    onClick={() =>
                                      handleSubmenuActive(sub.title)
                                    }
                                  >
                                    {typeof sub.title === "string"
                                      ? sub.title
                                      : ""}
                                  </Link>

                                  <Collapse
                                    in={state.activeSubmenu === sub.title}
                                  >
                                    <ul>
                                      {sub.content.map((child, j) => (
                                        <li key={j}>
                                          <Link
                                            className={`${
                                              path === child.to
                                                ? "mm-active"
                                                : ""
                                            }`}
                                            to={child.to}
                                          >
                                            {typeof child.title === "string"
                                              ? child.title
                                              : ""}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  </Collapse>
                                </>
                              ) : (
                                <Link
                                  to={sub.to}
                                  className={`${
                                    sub.to === path ? "mm-active" : ""
                                  }`}
                                >
                                  {typeof sub.title === "string"
                                    ? sub.title
                                    : ""} 
                                    {sub.title === "Permanent Requests" && pendingRequestCount > 0 && (
                                      <span className="badge badge-primary ms-2">{pendingRequestCount}</span>
                                    )}
                                    {sub.title === "Leave Details" && pendingLeavesCount > 0 && (
                                        <span className="badge badge-warning ms-2">{pendingLeavesCount}</span>
                                    )}
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      </Collapse>
                    </>
                  ) : (
                    <Link
                      to={menu.to}
                      className={`${menu.to === path ? "mm-active" : ""}`}
                    >
                      {React.isValidElement(menu.iconStyle)
                        ? menu.iconStyle
                        : menu.iconStyle
                        ? <i className={menu.iconStyle}></i>
                        : null}
                      <span className="nav-text">
                        {typeof menu.title === "string" ? menu.title : ""}
                      </span>
                    </Link>
                  )}
                </li>
              );
            })}
        </ul>
      </div>
    </div>
  );
};

export default SideBar;
