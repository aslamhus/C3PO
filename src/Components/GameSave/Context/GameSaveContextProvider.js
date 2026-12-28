import React, { useEffect, useReducer, useRef } from "react";
import { GameSaveContext } from "./context";
// import { initialState, reducer, SAVE_ACTIONS } from "./_Reducer";
import SaveManager from "../SaveManager";
import { STORAGE_ITEM } from "../hooks/useSave";
import useDatabase from "../hooks/useDatabase";

/**
 * @typedef {Object} saveManagerRef
 * @property {SaveManager} current
 */

export default function GameSaveContextProvider({ children }) {
  // const [state, dispatch] = useReducer(reducer, initialState);

  /**
   * @type {saveManagerRef} saveManagerRef
   */
  const saveManagerRef = useRef(new SaveManager());

  const db = useDatabase();

  /**
   * Local Storage Data and DB Save Data return { updated_at = Number, save_files = Array}
   * @returns {Array|null}
   */
  const getLocalStorageSaveData = () => {
    let data = null;
    try {
      data = JSON.parse(localStorage.getItem(STORAGE_ITEM));
    } catch (error) {
      console.error(error);
    }
    console.log("local storage data", data?.save_files);
    return data?.save_files;
  };

  /**
   * Local Storage Data and DB Save Data return { updated_at = Number, save_files = Array}
   * @returns {Array|null}
   */
  const getDBSaveData = async () => {
    let data = null;
    try {
      data = await db.fetch();
    } catch (error) {
      console.error(error);
    }
    return data?.save_files;
  };

  /**
   * Set/replace the save data from local storage and/or database
   */
  const fetchSaveData = async () => {
    // console.log("fetch save data");
    const dbSaves = SaveManager.fromObject(await getDBSaveData(), "database");
    console.log("database save files", dbSaves);

    const localStorageSaves = SaveManager.fromObject(
      getLocalStorageSaveData(),
      "localStorage",
    );
    const freshSaves = SaveManager.compare(dbSaves, localStorageSaves);
    console.log("local storage save files", localStorageSaves);
    saveManagerRef.current.saveFiles = freshSaves.getSaveFiles();
    // console.log("saveFiles", saveManagerRef.current.getSaveFiles());
    console.log("fresh saves", freshSaves?.getKey());
  };

  useEffect(() => {
    fetchSaveData();
  }, []);

  return (
    <GameSaveContext.Provider value={[saveManagerRef]}>
      {children}
    </GameSaveContext.Provider>
  );
}
