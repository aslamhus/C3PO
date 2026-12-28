import React from "react";

export const VIEW_SCREEN_ACTIONS = {
  setActive: "setActive",
};

export const initialState = {
  active: false,
};

export const reducer = (state = initialState, action) => {
  const { payload, type } = action;
  switch (type) {
    case VIEW_SCREEN_ACTIONS.setActive:
      return {
        ...state,
        active: payload,
      };
    default:
      return initialState;
  }
};
