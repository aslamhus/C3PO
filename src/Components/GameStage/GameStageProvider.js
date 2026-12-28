import React, { useEffect, useReducer, useRef } from "react";
import { GameStageContext } from "./context";
import { reducer, initialState, GAME_STAGE_ACTIONS } from "./Reducer";
import isMobile from "is-mobile";

export default function GameStageProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const gameStageRef = useRef(null);

  useEffect(() => {
    dispatch({ type: GAME_STAGE_ACTIONS.setIsMobile, payload: isMobile() });
  }, []);
  return (
    <GameStageContext.Provider value={[state, dispatch, gameStageRef]}>
      {children}
    </GameStageContext.Provider>
  );
}
