import gsap from "gsap";
import React, { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import classNames from "classnames";
import { useGameSound } from "../../../../../hooks/useGameSound";

export default function Stat({
  id,
  title,
  value,
  previousRecord,
  className,
  onNewRecord,
  onAnimationComplete,
  animated,
}) {
  const [isNewRecord, setIsNewRecord] = useState(false);

  const reportStatClassNames = classNames("report-stat", className, {
    "stat-new-record": isNewRecord,
  });

  const { cueSoundFx, fx } = useGameSound();

  useEffect(() => {
    if (!value || previousRecord == null) return;
    if (id === "time" && previousRecord == 0) return;
    if (id === "time") {
      value *= -1;
    }
    if (value > previousRecord) {
      // startNewRecordAnimation()
      setIsNewRecord(true);
      cueSoundFx(fx.pazaakWin);
      if (onNewRecord instanceof Function) {
        onNewRecord(id, value, previousRecord);
      }
    }
  }, [value]);

  return (
    <div className={reportStatClassNames} data-id={id}>
      {isNewRecord && <NewRecord id={id} />}
      <span className="stat-title">{title}</span>
      <span className="stat-ellipsis"></span>
      <span className="stat-value">
        <NumberFlow
          animated={animated}
          trend={1}
          value={value}
          onAnimationsFinish={() => onAnimationComplete(id)}
          transformTiming={{ duration: 250 }}
          opacityTiming={{ duration: 250 }}
        />
      </span>
    </div>
  );
}

const NewRecord = ({ id }) => {
  const [isMounted, setIsMounted] = useState(false);
  const ref = useRef();
  const startNewRecordAnimation = () => {
    const tl = gsap.timeline();
    tl.fromTo(
      ref.current,
      { x: "-50%", y: "-100%", opacity: 0 },
      { x: "0", y: "-100%", opacity: 1, duration: 0.25, ease: "power1.in" },
    );
  };

  useEffect(() => {
    if (ref.current && !isMounted) {
      startNewRecordAnimation();
      setIsMounted(true);
    }
  }, [ref.current]);

  return (
    <div ref={ref} className="new-record score-text" style={{ opacity: 0 }}>
      New record!
    </div>
  );
};
