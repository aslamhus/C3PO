import { getUniqid } from "../../utils/global-game-actions";
import Player from "../GamePlayer/Player";
import SaveFile from "./SaveFile";
import * as types from "./types";
import { sortSaveFiles } from "./utils";

class SaveManager {
  /** @type {types.SaveFiles} saveFiles */
  saveFiles;

  /**
   * @param {types.SaveFiles|undefined} saveFiles
   */
  constructor(saveFiles, key) {
    if (saveFiles && typeof saveFiles != "object") {
      throw new Error(
        "Invalid save file. Expected object but found " + typeof saveFiles,
      );
    }
    this.id = getUniqid();
    this.saveFiles = saveFiles ?? [];
    this.listeners = [];
    this.key = key ?? this.id;
    // Use proxy so that we can subscribe to save files changes
    const proxy = new Proxy(this, {
      set: function (obj, prop, value) {
        obj[prop] = value;
        if (prop === "saveFiles") {
          obj.publish();
        }
        return true;
      },
    });
    return proxy;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l != listener);
    };
  }

  publish() {
    if (!this.listeners.length) return;
    this.listeners.forEach((l) => l(this.saveFiles));
  }

  /**
   * @returns {types.SaveFiles}
   */
  getSaveFiles() {
    return this.saveFiles;
  }

  getKey() {
    return this.key;
  }

  /**
   * Save
   *
   * @param {SaveFile} saveFile
   */
  save(saveFile, overwrite = false) {
    // check for previous save
    let index = this.findSaveDataIndexForPlayer(saveFile.player);
    if (index > -1) {
      if (!overwrite) {
        throw new Error(`Player '${saveFile.player.getName()}' already exists`);
      }
    } else {
      index = this.saveFiles.length;
    }
    saveFile.updateTimestamp();
    this.saveFiles[index] = saveFile;
    this.sort();
  }

  /**
   * @param {SaveFile} saveFile
   */
  removeSaveFile(saveFile) {
    let index = this.findSaveDataIndexForPlayer(saveFile.player);
    if (index > -1) {
      const newSaveFiles = [...this.saveFiles];
      newSaveFiles.splice(index, 1);
      this.saveFiles = newSaveFiles;
    }
  }

  /**
   * @param {Player} player
   * @returns {SaveFile|null}
   */
  findSaveDataForPlayer(player) {
    return this.saveFiles.find(
      (file) => file.player.getName() == player.getName(),
    );
  }

  /**
   * @param {Player} player
   * @returns {number}
   */
  findSaveDataIndexForPlayer(player) {
    return this.saveFiles.findIndex(
      (file) => file.player.getName() == player.getName(),
    );
  }

  sort() {
    this.saveFiles = this.saveFiles.sort(sortSaveFiles);
  }
  /**
   *
   * @param {SaveManager} a
   * @param {SaveManager} b
   */
  static compare(a, b) {
    const aSave = a.saveFiles?.[0]?.lastSaveTimestamp;
    const bSave = b.saveFiles?.[0]?.lastSaveTimestamp;
    // console.log(`a(${a.key}) vs. b(${b.key})`, aSave, bSave);
    if (!aSave) return b;
    if (!bSave) return a;
    if (aSave > bSave) return a;
    return b;
  }

  /**
   * Factory function for SaveManager from plain object
   * (parse local storage / db data into model)
   *
   * @param {Object} saveFiles
   * @returns
   */
  static fromObject(saveFiles, key) {
    // parse save files into SaveFile
    const data = [];
    if (saveFiles && Array.isArray(saveFiles)) {
      saveFiles.forEach((saveFile) => {
        if (!(saveFile instanceof SaveFile)) {
          const { player, lastSaveTimestamp } = saveFile || {};
          data.push(new SaveFile(Player.fromObject(player), lastSaveTimestamp));
        }
      });
    }
    return new SaveManager(data, key);
  }
}

export default SaveManager;
