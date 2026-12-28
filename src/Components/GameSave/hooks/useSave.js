import { useContext, useEffect, useMemo } from "react";
import { GameSaveContext } from "../Context/context";
import SaveFile from "../SaveFile";
import SaveManager from "../SaveManager";
import { SAVE_ACTIONS } from "../Context/_Reducer";
export const STORAGE_ITEM = "yasgames-star-wars";

import * as types from "../types";
import Player from "../../GamePlayer/Player";
import useDatabase from "./useDatabase";

/**
 * Use Save
 */
export default function useSave() {
  /**
   * @type {[Object,Function,types.saveManagerRef]}
   */
  const [saveManagerRef] = useContext(GameSaveContext);

  /**
   *
   * @param {types.SaveFiles} saveFiles
   */
  const saveToLocalStorage = (saveFiles) => {
    localStorage.setItem(
      STORAGE_ITEM,
      JSON.stringify({
        updated_at: Date.now(),
        save_files: saveFiles,
      }),
    );
  };

  const saveToStorage = () => {
    const { current: saveManager } = saveManagerRef;
    const newSaveFiles = [...saveManager.getSaveFiles()];

    // update local storage
    saveToLocalStorage(newSaveFiles);
    // update db (TODO)
  };

  const saveToDatabase = () => {
    const { current: saveManager } = saveManagerRef;
    const newSaveFiles = [...saveManager.getSaveFiles()];
    db.save(newSaveFiles);
  };

  const db = useDatabase();

  const subscribe = (listener) => saveManagerRef.current.subscribe(listener);

  /**
   * Save Player
   *
   *
   * @param {Player} player
   * @param {boolean} overwrite - set to to true when updating player, false when creating player
   */
  const savePlayer = (player, overwrite = true) => {
    const { current: saveManager } = saveManagerRef;
    saveManager.save(new SaveFile(player), overwrite);
    saveToStorage();
    saveToDatabase();
  };

  /**
   * Convenience function to create player (save with ovewrite set to false)
   * @param {*} player
   * @returns
   */
  const createPlayer = (player) => {
    return savePlayer(player, false);
  };

  const findSaveFileForPlayerWithName = (name) => {
    const { current: saveManager } = saveManagerRef;
    return saveManager.findSaveDataForPlayer(new Player(name));
  };

  return {
    subscribe,
    savePlayer,
    createPlayer,
    findSaveFileForPlayerWithName,
    saveManagerRef,
    saveToStorage,
    saveToDatabase,
  };
}
