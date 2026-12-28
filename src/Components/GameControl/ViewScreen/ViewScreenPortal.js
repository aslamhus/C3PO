import React, { useEffect } from "react";
import ViewScreenPortalProvider from "./Context/ViewScreenPortalProvider";
import useViewScreenPortal from "../hooks/useViewScreenPortal";
import { createPortal } from "react-dom";

const ViewScreenPortal = React.forwardRef(({ children, active }, ref) => {
  const { setActive } = useViewScreenPortal();

  useEffect(() => {
    setActive(active);
  }, [active]);

  return (
    active &&
    createPortal(
      <React.Fragment>{children}</React.Fragment>,
      document.querySelector(".control-view-screen .view-screen-portal"),
    )
  );
});

export default ViewScreenPortal;
