import { useEffect, useRef, useState } from "react";

export default function useStopWatch() {
  const [time, _setTime] = useState();
  const [paused, setPaused] = useState(true);
  const timeRef = useRef(0);
  const timerIntervalRef = useRef(null);
  const setTime = (value) => {
    timeRef.current = value;
    _setTime(value);
  };

  const start = () => {
    if (timerIntervalRef.current) {
      clear();
    }
    setPaused(false);
    timerIntervalRef.current = setInterval(() => {
      setTime(timeRef.current + 1);
    }, [1000]);
  };

  const reset = () => {
    setTime(0);
  };

  const clear = () => clearInterval(timerIntervalRef.current);

  const stop = () => {
    setPaused(true);
    clear();
    // timerIntervalRef.current = null;
  };
  const getTime = () => timeRef.current;

  return { timeRef, time, start, stop, reset, getTime, paused };
}
