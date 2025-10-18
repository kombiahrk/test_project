import React, { useEffect, useState } from "react";
import "./GoToTopButton.css";

const GoToTopButton = () => {
  const [showScroll, setShowScroll] = useState(false);

  // Detect scroll 
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
 
  // Scroll to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {showScroll && (
        <button onClick={scrollToTop} className="go-top-btn">
          <i className="la la-arrow-up"></i>
        </button>
      )}
    </>
  );
};

export default GoToTopButton;
