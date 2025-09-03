 import React from "react";

const Footer = () => {
  var d = new Date();
  return (
    <div className="footer">
      <div className="copyright">
        <p>
          Copyright © {d.getFullYear()} <a href="/" target="_blank" rel="noreferrer">Prodigy Academy</a> All Rights Reserved. Developed by{" "}
          <a href="https://happycoders.in/" target="_blank" rel="noreferrer">
            Happycoders
          </a>{" "}
        </p>
      </div>
    </div>
  );
};

export default Footer;
