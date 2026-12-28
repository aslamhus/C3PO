import React, { useState } from "react";
import NumberFlow from "@number-flow/react";
import classNames from "classnames";

export default function Level({ level }) {
  const [isAnimating, setIsAnimating] = useState(false);

  const levelClassNames = classNames("level", {
    "trend-up": isAnimating,
  });
  return (
    <>
      <h6>
        <strong>Level </strong>
      </h6>
      <p className="score-card-level">
        <NumberFlow
          format={{
            style: "decimal",
            trailingZeroDisplay: "auto",
            minimumFractionDigits: 1,
          }}
          value={level}
          // trend={(oldValue, value) => {
          //   if (oldValue > value) {
          //     setTrend(-1);
          //     return -1;
          //   } else if (oldValue < value) {
          //     setTrend(1);
          //     return 1;
          //   }
          //   setTrend(0);
          //   return 0;
          // }}
          onAnimationsStart={() => {
            setIsAnimating(true);
          }}
          onAnimationsFinish={() => {
            setIsAnimating(false);
          }}
          spinTiming={{ duration: 1050 }}
          className={levelClassNames}
          transformTiming={{ duration: 500, delay: 2 }}
        />
      </p>
    </>
  );
}
