import React from "react";
import useControlPad from "../../ControlPad/hooks/useControlPad";
import Body from "../C3PO/Body/Body";
export default function ClickStart({ onClick }) {
  useControlPad(
    "ClickStart",
    {
      confirm(event) {
        event.preventDefault();
        event.stopPropagation();
        onClick();
      },
    },
    true,
  );
  return (
    <div className="click-to-start" onClick={onClick}>
      {/* <Body /> */}
      <h1>Click to start</h1>
    </div>
  );
}
