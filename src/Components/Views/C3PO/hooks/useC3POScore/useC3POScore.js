import { useState, useMemo, useEffect, useRef, useLayoutEffect } from "react";
import Player from "../../../../GamePlayer/Player";
import BinaryDecoder from "../../../../GamePlayer/games/BinaryDecoder";
import useScorePoint from "../useScorePoint";
import useStreakCounter from "../useStreakCounter";
import { createStreakAnimation } from "./utils";

/**
 * @typedef {Object} C3POScoreProps
 * @property {Player} player
 *
 * @param {C3POScoreProps} props
 */
export default function useC3POScore({ player, onStreak }) {
  /**
   * @type {BinaryDecoder} gameHistory
   */
  const gameHistory = player?.getHistory(BinaryDecoder);
  const [points, setPoints] = useState(gameHistory?.getPoints() ?? 0);
  const [level, setLevel] = useState(gameHistory?.getLevel());
  const [stats, _setStats] = useState({
    wordsDecoded: gameHistory?.getWordsDecodedCount() ?? 0,
    // charsDecoded: gameHistory?.getCharsDecodedCount() ?? 0,
    // incorrectGuesses: gameHistory?.getIncorrectGuesses() ?? 0,
    // fastestTime: gameHistory?.getFastestTime() ?? 0,
    charsDecoded: 0,
    incorrectGuesses: 0,
    messagesDecoded: gameHistory?.getMessagesDecoded() ?? 0,
    // streak: gameHistory?.getStreak() ?? 0,
    // longestStreak: gameHistory?.getLongestStreak() ?? 0,
  });
  const scoreCardRef = useRef();
  const statsRef = useRef(stats);
  const setStats = (value) => {
    _setStats(value);
    statsRef.current = value;
  };

  const addToStats = (prop, value) => {
    if (prop === "charsDecoded") {
      incrementStreak();
    }
    if (prop === "incorrectGuesses") {
      breakStreak();
    }
    setStats({
      ...statsRef.current,
      [prop]: parseInt(statsRef.current[prop]) + value,
    });
  };

  const resetStats = () => {
    // reset stats for this level
    setStats({
      ...stats,
      wordsDecoded: 0,
      charsDecoded: 0,
      incorrectGuesses: 0,
    });
    resetStreaks();
  };

  const { moveByteToScoreCard } = useScorePoint({ scoreCardRef });

  const {
    streaks,
    incrementStreak,
    getLatestStreak,
    breakStreak,
    getLongestStreak,
    resetStreaks,
  } = useStreakCounter({
    onIncrement: (streak) => {
      if (streak >= 3) {
        playStreakAnimation(streak);
        if (onStreak instanceof Function) {
          onStreak(streak);
        }
      }
    },
  });

  const playStreakAnimation = (streak) => {
    // create a streak animation
    const gameControl = scoreCardRef.current.closest(".game-control");
    const parent = gameControl.querySelector(".binary-message");
    const tl = createStreakAnimation(parent, streak);
    tl.play();
  };

  useLayoutEffect(() => {
    setStats({
      ...stats,
      streaks,
    });
  }, [streaks]);

  useEffect(() => {
    if (!gameHistory) return;
    gameHistory.score.setPoints(points);
    player.save();
  }, [points]);

  useEffect(() => {
    return () => {};
  }, [scoreCardRef.current]);

  /**
   * Calculate the score when stats are decoded
   */
  useEffect(() => {
    let score = 0;
    score += stats.wordsDecoded * 100 * parseInt(getLatestStreak() ?? 0);
    score += stats.charsDecoded * 10 * parseInt(getLatestStreak() ?? 0);
    score -= stats.incorrectGuesses * 10;
    setPoints(score);
  }, [stats]);

  return {
    level,
    points,
    stats,
    setStats,
    setLevel,
    setPoints,
    moveByteToScoreCard,
    scoreCardRef,
    addToStats,
    streaks,
    getLatestStreak,
    getLongestStreak,
    resetStats,
  };
}
