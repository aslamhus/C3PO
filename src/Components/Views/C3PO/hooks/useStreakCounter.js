import React, { useRef, useState } from "react";

export default function useStreakCounter({ onIncrement }) {
  const [streaks, _setStreaks] = useState([0]);
  const streaksRef = useRef(streaks);

  const setStreaks = (value) => {
    _setStreaks(value);
    streaksRef.current = value;
  };

  /**
   * Add a new streak to the streaks array (starting with zero)
   */
  const breakStreak = () => {
    if (getLatestStreak() > 0) {
      // create new streak
      setStreaks([...streaksRef.current, 0]);
    }
  };

  const incrementStreak = () => {
    const incremented = [...streaksRef.current];
    incremented[streaksRef.current.length - 1] += 1;
    setStreaks(incremented);
    if (onIncrement instanceof Function) {
      onIncrement(getLatestStreak());
    }
  };

  const getStreaks = () => streaksRef.current;

  /**
   * A streak only counts if it is greater than 1
   * @returns {Number}
   */
  const getLongestStreak = () => {
    const max = Math.max(...streaksRef.current);
    if (max <= 1) return 0;
    return max;
  };

  const getLatestStreak = () =>
    streaksRef.current[streaksRef.current.length - 1];

  const resetStreaks = () => setStreaks([0]);

  return {
    streaks,
    getStreaks,
    getLatestStreak,
    incrementStreak,
    breakStreak,
    getLongestStreak,
    resetStreaks,
  };
}
