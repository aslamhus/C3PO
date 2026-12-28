import React, { useEffect, useState } from "react";
import classNames from "classnames";
import "./score-card.scss";
import Points from "./Components/Points";
import ElapsedTime from "./Components/ElapsedTime";
import Level from "./Components/Level";

const ScoreCard = React.forwardRef(
  ({ level = 1.0, points = 0, time = 0, children }, ref) => {
    return (
      <div
        ref={ref}
        className="score-card"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
        }}
      >
        <div>
          <ScoreColumn>
            <Level level={level} />
          </ScoreColumn>
          <ScoreColumn className="score-card-points">
            <Points points={points} />
          </ScoreColumn>
          {/* <ElapsedTime time={time} /> */}
          {children}
        </div>
      </div>
    );
  },
);

const ScoreColumn = ({ className, children }) => {
  const scoreColumnClassName = classNames("score-column", className);
  return <div className={scoreColumnClassName}>{children}</div>;
};

export default ScoreCard;
