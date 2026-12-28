import React, { useContext } from "react";

import { PowerUpsContext } from "../context/context";
import { POWER_UPS_ACTIONS } from "../context/Reducer";
import { categorizePowerUps } from "./utils";
import PowerUp from "../PowerUp";
export default function usePowerUps() {
  const [state, dispatch] = useContext(PowerUpsContext);

  /**
   * @param {Array<React.ReactElement} PowerUps
   */
  const setPowerUps = (PowerUps) => {
    dispatch({
      type: POWER_UPS_ACTIONS.setPowerUps,
      payload: PowerUps,
    });
  };

  /**
   * @param {Array<React.ReactElement>} PowerUp
   */
  const addPowerUp = (...PowerUps) => {
    if (!PowerUps.length) return;
    const newPowerUps = { ...state.powerUps };
    const categorized = categorizePowerUps(PowerUps, newPowerUps);
    setPowerUps(categorized);
  };

  const removePowerUp = (type) => {
    if (!state.powerUps[type]) {
      throw new Error(
        'Failed to remove power up, the power up type does not exist: "' +
          type +
          '"',
      );
    }
    let powerUpsOfType = [...state.powerUps[type]];
    powerUpsOfType.pop();

    const newPowerUps = {
      ...state.powerUps,
      [type]: powerUpsOfType,
    };
    setPowerUps(newPowerUps);
  };

  /**
   *
   * @param {PowerUp} PowerUp
   */
  const setDisabledPowerUpType = (PowerUp, disabled) => {
    dispatch({
      type: POWER_UPS_ACTIONS.setDisabledTypes,
      payload: {
        ...state.disabled,
        [PowerUp.title]: disabled,
      },
    });
  };

  const enablePowerUpType = (PowerUp) => setDisabledPowerUpType(PowerUp, false);
  const disablePowerUpType = (PowerUp) => setDisabledPowerUpType(PowerUp, true);

  const enableAllPowerUps = () =>
    dispatch({
      type: POWER_UPS_ACTIONS.setDisabledTypes,
      payload: {},
    });

  const disableAllPowerUps = () => {
    dispatch({
      type: POWER_UPS_ACTIONS.setDisabledTypes,
      payload: Object.keys(state.powerUps).reduce((acc, type) => {
        acc[type] = true;
        return acc;
      }, {}),
    });
  };

  return {
    setPowerUps,
    addPowerUp,
    removePowerUp,
    disablePowerUpType,
    enablePowerUpType,
    enableAllPowerUps,
    disableAllPowerUps,
    state,
  };
}
