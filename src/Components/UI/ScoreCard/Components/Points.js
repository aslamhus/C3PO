import React, { useEffect, useState } from "react";
import NumberFlow from "@number-flow/react";
import classNames from "classnames";
export default function Points({ points }) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [trend, setTrend] = useState(0);
  const numberClassNames = classNames({
    "trend-up": isAnimating && trend == 1,
    "trend-down": isAnimating && trend == -1,
    "negative-points": points < 0,
  });
  return (
    <>
      <h6>Score</h6>
      <p className="points">
        <NumberFlow
          format={{
            minimumIntegerDigits: 3,
            trailingZeroDisplay: "stripIfInteger",
          }}
          value={points}
          trend={(oldValue, value) => {
            if (oldValue > value) {
              setTrend(-1);
              return -1;
            } else if (oldValue < value) {
              setTrend(1);
              return 1;
            }
            setTrend(0);
            return 0;
          }}
          spinTiming={{ duration: 250 }}
          className={numberClassNames}
          transformTiming={{ duration: 500 }}
          onAnimationsStart={() => {
            setIsAnimating(true);
          }}
          onAnimationsFinish={() => {
            setIsAnimating(false);
          }}
        />
      </p>
    </>
  );
}
