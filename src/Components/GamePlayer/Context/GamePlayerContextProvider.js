import React, { useCallback, useEffect, useReducer, useRef } from "react";
import { GamePlayerContext } from "./context";
import { GAME_PLAYER_ACTIONS, initialState, reducer } from "./Reducer";
import useSave from "../../GameSave/hooks/useSave";
import { DEFAULT_PLAYER_NAME } from "./Reducer";

export default function GamePlayerContextProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { findSaveFileForPlayerWithName, subscribe, saveManagerRef } =
    useSave();
  const unsubscribeRef = useRef();

  const getLastSave = (saveFiles) => {
    const lastSave =
      saveFiles[0] ?? findSaveFileForPlayerWithName(DEFAULT_PLAYER_NAME);
    dispatch({
      type: GAME_PLAYER_ACTIONS.setPlayer,
      payload: lastSave?.player,
    });

    unsubscribeRef.current();
  };

  /**
   * Subscribe to the save manager and get the last save as soon as the data is updated.
   *
   */
  useEffect(() => {
    unsubscribeRef.current = subscribe(getLastSave);
  }, []);

  return (
    <GamePlayerContext.Provider value={[state, dispatch]}>
      {children}
    </GamePlayerContext.Provider>
  );
}
