import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useGameSound } from "../../../../hooks/useGameSound";
import { wait } from "../../../../../utils/global-game-actions";
import gsap from "gsap";
import { categorizePowerUps } from "../PowerUps/hooks/utils";
import PowerUps from "../PowerUps/PowerUps";
import PowerUpType from "../PowerUps/PowerUpType";
import { fx } from "../../../../hooks/useGameSound";

export default function GetEquipped({
  bonuses,
  onAnimationComplete,
  onGetBonus,
}) {
  const ref = useRef();
  const [showBonus, setShowBonus] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [bonusTitles, _setBonusTitles] = useState([]);
  const [animationComplete, setAnimationComplete] = useState(false);
  const bonusAnimationCountRef = useRef(0);

  const bonusTitlesRef = useRef(bonusTitles);
  const setBonusTitles = (value) => {
    bonusTitlesRef.current = value;
    _setBonusTitles(value);
  };

  const { cueSoundFx } = useGameSound();

  const startAnimation = () => {
    const tl = gsap.timeline({
      onStart: () => {
        cueSoundFx(fx.controlBoardBlip);
      },
      onComplete: () => {
        setShowBonus(true);
      },
    });
    const title = ref.current.querySelector(".get-equipped-title");
    const bonusBg = ref.current.querySelector(".bonus-background");
    tl.fromTo(
      title,
      { opacity: 0, y: "50%" },
      { opacity: 1, y: 0, duration: 0.25 },
    );

    tl.play();
  };

  const handleBonusAnimationComplete = (title, total) => {
    bonusAnimationCountRef.current += total;

    if (bonusAnimationCountRef.current >= bonuses.length) {
      setAnimationComplete(true);
    }
  };

  const handleGetBonus = (index, type, title, total, PowerUps) => {
    setBonusTitles([...bonusTitlesRef.current, { title, total }]);
    if (onGetBonus instanceof Function) {
      onGetBonus(index, type, title, total, PowerUps);
    }
  };

  useEffect(() => {
    if (ref.current && !isMounted) {
      setIsMounted(true);
      startAnimation();
    }
  }, [ref.current]);

  /**
   * Give a little delay before telling parent the animations are complete
   */
  useEffect(() => {
    if (animationComplete && onAnimationComplete instanceof Function) {
      onAnimationComplete();
    }
  }, [animationComplete]);

  if (!bonuses.length) return;
  return (
    <div className="get-equipped" ref={ref}>
      <h4 className="get-equipped-title">You got a bonus!</h4>
      <div className="bonuses">
        <div className="bonus-background"></div>
        <AnimatePresence>
          {showBonus && (
            <Bonuses
              bonuses={bonuses}
              onGetBonus={handleGetBonus}
              onAnimationComplete={onAnimationComplete}
              cueSoundFx={cueSoundFx}
            />
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {bonusTitles.length && (
          <div className="bonus-titles">
            <>
              {bonusTitles.map(({ title, total }) => {
                return (
                  <motion.p
                    initial={{ opacity: 0, x: "-20%" }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15 }}
                    key={`${title}-${total}`}
                    onAnimationComplete={() =>
                      handleBonusAnimationComplete(title, total)
                    }
                  >
                    {title} x {total}
                  </motion.p>
                );
              })}
            </>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

const Bonuses = ({ bonuses, onGetBonus, cueSoundFx }) => {
  const [delay] = useState(0.25);

  const powerUps = useMemo(() => {
    return categorizePowerUps(bonuses);
  }, [bonuses]);

  const powerUpTypes = useMemo(() => {
    return Object.keys(powerUps ?? []);
  }, [powerUps]);

  const playBonusSoundFx = async (index) => {
    await wait(delay * index);
    cueSoundFx(fx.controlBoardTransact);
  };

  /**
   * Wait for each bonus animation to finish
   */
  const bonusAnimationComplete = (index, type, title, total, PowerUps) => {
    playBonusSoundFx();
    onGetBonus(index, type, title, total, PowerUps);
  };

  return (
    <>
      {powerUpTypes?.length &&
        powerUpTypes.map((type, index) => {
          const PowerUps = powerUps[type] ?? [];

          const title = PowerUps[0].title;
          const total = PowerUps.length;
          if (!PowerUps.length) return;
          return (
            <motion.div
              initial={{ opacity: 0, y: "50%" }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: delay * index }}
              key={`${title}-${index}`}
              onAnimationComplete={() =>
                bonusAnimationComplete(index, type, title, total, PowerUps)
              }
            >
              <PowerUpType
                key={`power-up-type-${type}-${index}`}
                index={index}
                type={type}
                PowerUps={PowerUps}
              />
            </motion.div>
          );
        })}
    </>
  );
};
