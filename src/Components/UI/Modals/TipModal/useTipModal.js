import React, { useRef } from "react";
import { TipContext } from "./context/context";
import { TIP_ACTIONS } from "./Reducer";
import useControlPad from "../../../ControlPad/hooks/useControlPad";
import FocusAttributeManager from "../../../ControlPad/FocusAttributeManager";

export const useTipModal = () => {
  const [state, dispatch] = React.useContext(TipContext);

  const tipRef = useRef();
  /**
   *Show tip
   * @param {React.Component} component - optional component to set as content
   */
  const showTip = (
    component,
    options = { style: {}, clickToHide: false, hideTimeout: 1500 },
  ) => {
    dispatch({ type: TIP_ACTIONS.show, payload: { component, options } });
  };

  const hideTip = (options = { hasTimedOut: false }) => {
    dispatch({ type: TIP_ACTIONS.hide });
    if (options?.hasTimedOut) {
      dispatch({ type: TIP_ACTIONS.setHasTimedOut, payload: true });
    }
  };

  const setTipFocusContext = (value) =>
    dispatch({ type: TIP_ACTIONS.setFocusContext, payload: value });

  const getTipFocusContext = () => state.focusContext;

  return {
    state,
    showTip,
    hideTip,
    getTipFocusContext,
    setTipFocusContext,
  };
};
