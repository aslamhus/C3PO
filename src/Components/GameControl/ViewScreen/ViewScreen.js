import React, { useEffect } from "react";
import "./view-screen.scss";
import useViewScreenPortal from "../hooks/useViewScreenPortal";

export default function ViewScreen({ on, children }) {
  const portal = useViewScreenPortal();

  return (
    <div
      className={`
        control-view-screen shadow
        ${on ? "on" : ""}
        `}
    >
      {/* Portal for custom view screen components */}
      <div className="view-screen-portal" hidden={!portal.state.active}></div>
      {children}
    </div>
  );
}
