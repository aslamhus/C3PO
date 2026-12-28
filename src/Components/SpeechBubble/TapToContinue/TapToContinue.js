import React, { useEffect } from "react";
import tapGif from "@images/tap.gif";
import "./tap-to-continue.scss";

const TapToContinue = ({ focusContext }) => {
  useEffect(() => {
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, []);

  return (
    <div
      data-focus={0}
      data-focus-context={focusContext}
      className="tap-to-continue tap-gif-icon"
    >
      <img src={tapGif} />
    </div>
  );
};

export default TapToContinue;
