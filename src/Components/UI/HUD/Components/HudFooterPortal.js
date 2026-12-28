import React, { useEffect } from "react";
import { createPortal } from "react-dom";

const HudFooterPortal = ({ children, active }) => {
  return (
    active &&
    createPortal(
      <React.Fragment>{children}</React.Fragment>,
      document.querySelector(".hud-row.footer .hud-row-inner-container"),
    )
  );
};

export default HudFooterPortal;
