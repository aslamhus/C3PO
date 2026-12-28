import React, { useContext, useEffect, useLayoutEffect, useState } from "react";
import { C3POContext } from "../context/context";
import { C3PO_ACTIONS } from "../context/Reducer";
import { useGameSound } from "../../../hooks/useGameSound";
import HealPowerUp from "../Components/PowerUps/Types/HealPowerUp";
import HintConsumable from "../Components/PowerUps/Types/HintConsumable";
import { getMessageHint } from "../../words";
import { getRandomInteger } from "../../../../utils/utils";
import { C3PO_GAME_MODE } from "./useC3PO";
import BinaryDecoder from "../../../GamePlayer/games/BinaryDecoder";
import usePowerUps from "../Components/PowerUps/hooks/usePowerUps";

export default function useC3POPowerUps({
  speak,
  isSpeaking,
  message,
  getAnimator,
  player,
}) {
  const [state, dispatch] = useContext(C3POContext);
  const [hintsUsed, setHintsUsed] = useState(0);
  const { energy } = state;

  const { cueSoundFx, fx } = useGameSound();

  const { disablePowerUpType, enablePowerUpType } = usePowerUps();

  const consumePowerUps = (event, type) => {
    switch (type) {
      case HealPowerUp.title:
        consumeHeal();
        break;
      case HintConsumable.title:
        consumeHint();

        break;
      default:
        throw new Error("Unknown power up, '" + type + "'");
    }
  };

  const consumeHeal = () => {
    cueSoundFx(fx.powerUpFast);
    dispatch({ type: C3PO_ACTIONS.setEnergy, payload: energy + 0.25 });
  };

  const consumeHint = async () => {
    cueSoundFx(fx.examine);
    const c3po = getAnimator();
    const randomPose = getRandomInteger(1, 2);
    await c3po.reset(0);
    c3po.look("straight");
    if (randomPose == 1) {
      c3po.proposeIdea();
    } else if (randomPose == 2) {
      c3po.think();
    }
    let hint = getMessageHint(message);
    if (!player.getHistory(BinaryDecoder).storyComplete) {
      hint = state?.storyHint;
    }
    if (!hint) {
      hint = "Oh dear, I haven't the foggiest. I'm terribly sorry.";
    }
    setHintsUsed(hintsUsed + 1);
    speak(hint, { tapToContinue: false });
  };

  useEffect(() => {
    // reset the hint count when a new message is added
    if (message) {
      setHintsUsed(0);
    }
  }, [state.message]);

  useLayoutEffect(() => {
    if (hintsUsed === 0) {
      enablePowerUpType(HintConsumable);
    } else {
      disablePowerUpType(HintConsumable);
    }
  }, [hintsUsed]);

  return {
    consumePowerUps,
    hintDisabled: hintsUsed >= 1, // not implemented yet
  };
}
