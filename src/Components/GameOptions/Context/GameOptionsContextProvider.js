import React, { useEffect, useLayoutEffect, useReducer, useRef } from "react";
import { GameOptionsContext } from "./context";
import { GAME_OPTIONS_ACTIONS, initialState, reducer } from "./Reducer";
import { toggleFullScreen } from "../hooks/utils";

export default function GameOptionsContextProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const showOptionsMenuRef = useRef();

  const toggleOptionsMenuWithSpaceBar = (event) => {
    const { code } = event;
    if (
      document.activeElement.nodeName === "INPUT" &&
      document.activeElement.type !== "range"
    )
      return;

    if (code == "Space") {
      event.preventDefault();
      event.stopPropagation();
      const value = !showOptionsMenuRef.current;

      dispatch({
        type: GAME_OPTIONS_ACTIONS.setShowOptionsMenu,
        payload: value,
      });
      showOptionsMenuRef.current = value;
    }
  };

  const toggleFullScreenOnFKey = (event) => {
    const { code } = event;
    if (document.activeElement.nodeName === "INPUT") return;
    if (code == "KeyF") {
      toggleFullScreen();
    }
  };

  const handleKeyPress = (event) => {
    toggleOptionsMenuWithSpaceBar(event);
    toggleFullScreenOnFKey(event);
  };

  useLayoutEffect(() => {
    document.addEventListener("keydown", handleKeyPress);
    return () => {
      document.removeEventListener("keydown", handleKeyPress);
    };
  }, []);

  return (
    <GameOptionsContext.Provider value={[state, dispatch, showOptionsMenuRef]}>
      {children}
    </GameOptionsContext.Provider>
  );
}
