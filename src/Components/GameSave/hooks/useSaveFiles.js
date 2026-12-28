import { useContext, useEffect, useMemo, useState } from "react";
import { GameSaveContext } from "../Context/context";
import SaveFile from "../SaveFile";
import SaveManager from "../SaveManager";
import { SAVE_ACTIONS } from "../Context/_Reducer";
export const STORAGE_ITEM = "yasgames-star-wars";

import * as types from "../types";
import Player from "../../GamePlayer/Player";
import useSave from "./useSave";

export default function useSaveFiles() {
  const { saveManagerRef, subscribe, saveToStorage, saveToDatabase } =
    useSave();
  const [saveFiles, setSaveFiles] = useState(
    saveManagerRef.current?.getSaveFiles() ?? [],
  );

  /**
   * @param {SaveFile} saveFile
   */
  const removeSaveFile = (saveFile) => {
    saveManagerRef.current.removeSaveFile(saveFile);
    saveToStorage();
    saveToDatabase();
  };

  const updateSaveFiles = () => {
    const { current: saveManager } = saveManagerRef;
    setSaveFiles([...saveManager.getSaveFiles()]);
  };

  const hasSaves = useMemo(
    () => Object.keys(saveFiles)?.length > 0,
    [saveFiles],
  );

  useEffect(() => {
    const unsubscribe = subscribe(updateSaveFiles);
    return () => {
      unsubscribe();
    };
  }, []);

  return {
    saveFiles,
    hasSaves,
    removeSaveFile,
  };
}
