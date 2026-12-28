import React from "react";
import HealPowerUp from "../Types/HealPowerUp";
import HintConsumable from "../Types/HintConsumable";

export const POWER_UPS_ACTIONS = {
  setPowerUps: "setPowerUps",
  setDisabledTypes: "setDisabledTypes",
};

export const initialState = {
  powerUps: {
    [HealPowerUp.title]: [HealPowerUp],
    [HintConsumable.title]: [
      HintConsumable,
      // <HintConsumable />,
      // <HintConsumable />,
    ],
  },
  disabledTypes: {},
};

export const reducer = (state = initialState, action) => {
  const { payload, type } = action;
  switch (type) {
    case POWER_UPS_ACTIONS.setPowerUps:
      return {
        ...state,
        powerUps: payload,
      };

    case POWER_UPS_ACTIONS.setDisabledTypes:
      return {
        ...state,
        disabledTypes: action.payload,
      };

    default:
      return initialState;
  }
};
