import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createLevelUpAnimation, createReportAnimation } from "./utils";
import "./level-up.scss";
import HealPowerUp from "../PowerUps/Types/HealPowerUp";
import { getRandomArrayElement } from "../../../../../utils/utils";
import usePowerUps from "../PowerUps/hooks/usePowerUps";
import HintConsumable from "../PowerUps/Types/HintConsumable";
import GameButton from "../../../../UI/Buttons/GameButton";
import { AnimatePresence, motion } from "framer-motion";
import PowerUp from "../PowerUps/PowerUp";
import GetEquipped from "./GetEquipped";
import Stat from "./Components/Stat";
import { wait } from "../../../../../utils/global-game-actions";
import Stats from "./Components/Stats";
import LevelUpTitle from "./Components/LevelUpTitle";
import { useGameSound } from "../../../../hooks/useGameSound";

const VIEW_STATES = {
  LEVEL_UP: 1,
  STATS: 2,
  GET_EQUIPPED: 3,
};

const POWER_UPS = [HealPowerUp, HintConsumable];

export default function LevelUp({
  level,
  hidden,
  onLevelUp,
  onContinue,
  onNewRecord,
  time,
  stats,
  longestStreak,
  gameHistory,
  points,
}) {
  const [mounted, setMounted] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);

  const [viewState, setViewState] = useState(VIEW_STATES.LEVEL_UP);
  const [showContinue, setShowContinue] = useState(false);

  const [bonuses, setBonuses] = useState(null);
  const ref = useRef();

  const { setPowerUps, addPowerUp } = usePowerUps();

  const { cueSoundFx, fx } = useGameSound();

  const lastViewState = useMemo(() => {
    const values = Object.values(VIEW_STATES);
    return values[values.length - 1];
  }, []);

  /**
   * @returns {Array<PowerUp>}
   */
  const getBonuses = () => {
    // first level up get two bonuses
    if (parseInt(level) == 1) {
      return [HealPowerUp, HintConsumable];
    }
    const randomChance = Math.floor(Math.random() * 10);
    if (randomChance > 5) {
      let randomBonuses = [getRandomArrayElement(POWER_UPS)];
      if (Math.random() * 10 > 6) {
        randomBonuses.push(getRandomArrayElement(POWER_UPS));
      }

      return randomBonuses;
    }
    return [];
  };

  const levelUp = async () => {
    await startLevelUpAnimation();
    const levelBonus = getBonuses();
    console.log("levelBonus " + level, levelBonus);
    setBonuses([...levelBonus]);
    setViewState(VIEW_STATES.STATS);

    // if (onLevelUp instanceof Function) {
    //   onLevelUp([randomBonus]);
    // }
  };

  const handleGetBonus = (index, type, title, total, PowerUps) => {
    addPowerUp(...PowerUps);
  };

  /**
   * Continue to next level and reset level up
   */
  const handleContinue = () => {
    if (onContinue instanceof Function) {
      onContinue(level);
    }
    setViewState(VIEW_STATES.LEVEL_UP);
    setShowContinue(false);
    cueSoundFx(fx.process);
  };

  const pushNextState = (direction = 1) => {
    const nextStateIndex = parseInt(viewState) + parseInt(direction);
    if (nextStateIndex > Object.keys(VIEW_STATES).length) {
      return handleContinue();
    }

    const entry = Object.entries(VIEW_STATES).find(([name, index]) => {
      return index == nextStateIndex;
    });

    const [stateName, nextIndex] = entry || [];
    if (!stateName || nextIndex == null) {
      throw new Error("Failed to find next LevelUp view state entry");
    }
    if (stateName) {
      // each time a new state is pushed, we hide the continue button until animation is complete
      setShowContinue(false);
      setViewState(VIEW_STATES[stateName]);
    } else {
      throw new Error(
        "Failed to find next level up state for index" + nextStateIndex,
      );
    }
  };

  const startLevelUpAnimation = () => {
    const h1 = ref.current.querySelector("h1");
    const letters = h1.querySelectorAll("span");
    const tl = createLevelUpAnimation(h1, letters);
    return tl.play();
  };

  /*** Start the level up process */
  useEffect(() => {
    // don't level up on first mount
    if (!mounted) {
      setMounted(true);
      return;
    }
    if (hidden) return;
    setShowLevelUp(true);
    levelUp();
  }, [level, hidden]);

  useEffect(() => {
    if (!showLevelUp) return;
  }, [showLevelUp]);

  useLayoutEffect(() => {
    if (hidden) {
      setShowLevelUp(false);
    }
  }, [hidden]);

  useEffect(() => {
    if (viewState === VIEW_STATES.GET_EQUIPPED && !bonuses.length) {
      pushNextState(1);
    }
  }, [viewState]);

  // useEffect(() => {
  //   console.log("LEVEL UP -> ", {
  //     longestStreak,
  //     reportStats,
  //     time,
  //     gameHistory,
  //   });
  // }, [longestStreak, reportStats, time, gameHistory]);

  return (
    <div hidden={!showLevelUp} className="level-up" ref={ref}>
      <AnimatePresence>
        <LevelUpTitle />
        {viewState !== VIEW_STATES.LEVEL_UP && (
          <motion.div
            key="report"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="level-up-report animate-flex"
          >
            {viewState === VIEW_STATES.STATS && (
              <Stats
                time={time}
                stats={stats}
                points={points}
                longestStreak={longestStreak}
                gameHistory={gameHistory}
                onAnimationComplete={() => setShowContinue(true)}
              />
            )}
            {viewState === VIEW_STATES.GET_EQUIPPED && (
              <GetEquipped
                bonuses={bonuses}
                onAnimationComplete={() => setShowContinue(true)}
                onGetBonus={handleGetBonus}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        <div className="continue-container animate-flex">
          {showContinue && (
            <motion.div
              key="next-level-continue-button "
              initial={{ opacity: 0, y: "10%", height: "0" }}
              animate={{ opacity: 1, y: "0", height: "auto" }}
              transition={{ duration: 0.5 }}
            >
              <GameButton
                className="next-level-continue-button"
                onClick={() => pushNextState(1)}
                style={{ visibility: showContinue ? "visible" : "hidden" }}
              >
                {viewState === VIEW_STATES[lastViewState]
                  ? "Next Level"
                  : "Next"}
              </GameButton>
              {/* <a href="#" onClick={() => pushNextState(-1)}>
                Back
              </a> */}
            </motion.div>
          )}
        </div>
      </AnimatePresence>
    </div>
  );
}
