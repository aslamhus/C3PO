import React, { useEffect, useReducer, useRef } from "react";
import { GameControlContext } from "./context";
import { initialState, reducer } from "./Reducer";
import ViewScreenPortalProvider from "../ViewScreen/Context/ViewScreenPortalProvider";

export default function GameControlContextProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const gameControlRef = useRef(null);
  const toggleControlsStateRef = useRef(state.controls);

  return (
    /**
     *  Note:
     *
     * Any game control mechanism that has
     * its own context, but is initialized via the the useGameControl hook
     * should go here
     *
     */

    <GameControlContext.Provider
      value={[state, dispatch, gameControlRef, toggleControlsStateRef]}
    >
      <ViewScreenPortalProvider>{children}</ViewScreenPortalProvider>
    </GameControlContext.Provider>
  );
}
