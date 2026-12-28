import React, { useState, useRef, useEffect } from "react";
import Stat from "./Stat";
import { createReportAnimation } from "../utils";
import { wait } from "../../../../../../utils/global-game-actions";

export default function Stats({
  time,
  stats,
  longestStreak,
  points,
  gameHistory,
  onNewRecord,
  onAnimationComplete,
}) {
  const [isMounted, setIsMounted] = useState(false);
  const [animated, setAnimated] = useState(true);
  const reportAnimationTimelineRef = useRef();
  const ref = useRef();
  const [reportStats, _setReportStats] = useState({
    time: 0,
    incorrectGuesses: 0,
    charsDecoded: 0,
    wordsDecoded: 0,
    longestStreak: 0,
    points: 0,
  });
  const reportStatsRef = useRef(reportStats);
  const setReportStats = (value) => {
    _setReportStats(value);
    reportStatsRef.current = value;
  };
  const [statsWillAnimate, _setStatsWillAnimate] = useState(false);
  const statsWillAnimateRef = useRef({});
  const setStatsWillAnimate = (value) => {
    statsWillAnimateRef.current = value;
    _setStatsWillAnimate(value);
  };

  const willStatAnimate = (statElement) => {
    const prop = statElement.dataset?.id;
    let value = 0;
    switch (prop) {
      case "time":
        value = time;
        break;

      case "longestStreak":
        value = longestStreak;
        break;

      case "points":
        value = points;
        break;

      default:
        value = stats[prop];
    }

    // if the value is non-zero, log it as a value that will animate
    if (value) {
      setStatsWillAnimate({
        ...statsWillAnimateRef.current,
        [prop]: false,
      });
    }
  };

  const setStat = async (statElement) => {
    const prop = statElement.dataset?.id;
    await wait(0.5);
    if (!prop) return;
    switch (prop) {
      case "time":
        setReportStats({ ...reportStatsRef.current, time });

        break;
      case "longestStreak":
        setReportStats({ ...reportStatsRef.current, longestStreak });
        break;

      case "points":
        setReportStats({ ...reportStatsRef.current, points });
        break;

      default:
        setReportStats({ ...reportStatsRef.current, [prop]: stats[prop] });
    }
  };
  const skipAnimations = () => {
    setAnimated(false);
    if (reportAnimationTimelineRef.current) {
      reportAnimationTimelineRef.current.progress(1);
    }
    onAnimationComplete();
  };

  const handleStatAnimationComplete = (id) => {
    setStatsWillAnimate({
      ...statsWillAnimateRef.current,
      [id]: true,
    });
  };

  const startReportAnimation = async () => {
    reportAnimationTimelineRef.current = createReportAnimation(ref.current, {
      beforeStart: willStatAnimate,
      onComplete: setStat,
    }).play();
    // console.log("will stat animate?", statsWillAnimateRef);
  };

  useEffect(() => {
    if (isMounted) return;
    if (ref.current) {
      startReportAnimation();
      setIsMounted(true);
    }
  }, [ref.current]);

  useEffect(() => {
    const animationsComplete = Object.values(statsWillAnimateRef.current);
    if (!animationsComplete.length) return;
    if (animationsComplete.every((value) => value === true)) {
      // console.log(animationsComplete, statsWillAnimateRef);
      onAnimationComplete();
    }
  }, [statsWillAnimate]);

  return (
    <div className="stats" ref={ref} onClick={skipAnimations}>
      <Stat
        id="time"
        title={"Time"}
        value={reportStats.time}
        previousRecord={gameHistory.getFastestTime()}
        onNewRecord={onNewRecord}
        onAnimationComplete={handleStatAnimationComplete}
      />
      <Stat
        // Note: data-id matches the stats property
        id="incorrectGuesses"
        title={"Incorrect Guesses"}
        value={reportStats.incorrectGuesses}
        className={
          reportStats.incorrectGuesses > 0 ? "had-incorrect-guesses" : ""
        }
        onNewRecord={onNewRecord}
        onAnimationComplete={handleStatAnimationComplete}
        animate={animated}
      />
      <Stat
        id="longestStreak"
        title={"Longest Streak"}
        value={reportStats?.longestStreak ?? 0}
        previousRecord={gameHistory.getLongestStreak()}
        onNewRecord={onNewRecord}
        onAnimationComplete={handleStatAnimationComplete}
        animated={animated}
      />
      {/* <Stat
        id="wordsDecoded"
        title={"Total Words Decoded"}
        value={reportStats.wordsDecoded}
        onNewRecord={onNewRecord}
        onAnimationComplete={handleStatAnimationComplete}
        animated={animated}
      />
      <Stat
        id="charsDecoded"
        title={"Total Characters Decoded"}
        value={reportStats.charsDecoded}
        onNewRecord={onNewRecord}
        onAnimationComplete={handleStatAnimationComplete}
        animated={animated}
      /> */}
      <Stat
        id="points"
        title={"Points"}
        value={reportStats.points}
        onNewRecord={onNewRecord}
        onAnimationComplete={handleStatAnimationComplete}
        animated={animated}
      />
    </div>
  );
}
