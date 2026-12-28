import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { getEnergyLevel, levels } from "./energy-levels";
import "./energy-bar.css";
import classNames from "classnames";
import { useGameSound } from "../../hooks/useGameSound";

export default function EnergyBar({
  now = 1,
  highlight = false,
  paused = false,
}) {
  const energyBarRef = useRef();
  const pulseSoundFxRef = useRef();
  const [energy, setEnergy] = useState(1);
  const { cueSoundFx, fx } = useGameSound();

  const energyBarClassname = classNames(
    `energy-bar energy-level-${getEnergyLevel(energy)}`,
    { "highlight-energy-bar": highlight },
  );

  const playPulseSoundEffect = async () => {
    if (!pulseSoundFxRef.current) {
      const pulseFx = await cueSoundFx(fx.imperialProbeSlow, { loop: true });
      pulseSoundFxRef.current = pulseFx;
    }
  };

  const stopPulseSoundEffect = async () => {
    if (pulseSoundFxRef.current) {
      pulseSoundFxRef.current.stop();
      pulseSoundFxRef.current = null;
    }
  };

  const parseEnergyValue = () => {
    let energy = now;
    if (now > 1) {
      energy = 1;
    } else if (now < 0) {
      energy = 0;
    }
    return energy;
  };

  const handleAnimations = () => {
    animateEnergyChange();
  };

  const animateEnergyChange = () => {
    let duration = 0.5;
    gsap.to(energyBarRef.current, {
      scaleX: energy,
      duration,
    });
  };

  useEffect(() => {
    if (energy != null && energy != undefined) {
      handleAnimations();
    }
  }, [energy]);

  useEffect(() => {
    // TODO: change length of energy animation
    // will have to cancel animation when multiple energy updates collide
    // durationRef.current = ((energy - now) * 100).toFixed(2);

    setEnergy(parseEnergyValue(now));
    if (now <= 0.3 && now > 0) {
      playPulseSoundEffect();
    } else {
      stopPulseSoundEffect();
    }
  }, [now]);

  useEffect(() => {
    if (paused) stopPulseSoundEffect();
  }, [paused]);

  useEffect(() => {
    if (highlight) {
      playPulseSoundEffect();
    } else {
      stopPulseSoundEffect();
    }
  }, [highlight]);

  useEffect(() => {
    return () => stopPulseSoundEffect();
  }, []);

  return (
    <div className="energy-bar-container">
      <div>
        <h3>C3PO Battery</h3>
        <EnergyPercent energy={energy} />
      </div>
      <div className={energyBarClassname}>
        <div
          ref={energyBarRef}
          className={`energy`}
          // style={{
          //   background: getEnergyBarBackground(),
          // }}
        ></div>
      </div>
    </div>
  );
}

const EnergyPercent = ({ energy }) => {
  const getEnergyColor = () => {
    switch (getEnergyLevel(energy)) {
      case levels.full:
      case levels.high:
        return "green";
      case levels.mid:
        return "yellow";
      case levels.low:
        return "orange";
      case levels.danger:
        return "red";
    }
  };

  return <h4 style={{ color: getEnergyColor() }}>{parseInt(energy * 100)}%</h4>;
};
