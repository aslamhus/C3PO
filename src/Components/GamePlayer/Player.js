import Options from "../GameOptions/Options";
import Game from "./Game";
import BinaryDecoder from "./games/BinaryDecoder";
import History from "./History";
import Score from "./Score";

class Player {
  /** @type {string}  */
  name;

  /** @type {Options}  */
  options;

  /** @type {History}  */
  history;

  /**
   * @param {string} name
   * @param {Options} options
   * @param {History} history
   * @param {Function} onSave - the save function (dependency inject save method)
   */
  constructor(name, options, history, onSave) {
    this.name = name.toUpperCase();
    this.options = options ?? new Options();
    this.history = history ?? new History();
    this.onSave = onSave;
  }

  /**
   * @param {Function} callback
   */
  setSaveCallback(callback) {
    this.onSave = callback;
  }
  save() {
    if (this.onSave instanceof Function) {
      return this.onSave(this);
    } else {
      throw new Error("Player save function not defined");
    }
  }

  getName() {
    return this.name;
  }

  getOptions() {
    return this.options;
  }

  /**
   * @overload
   * @param {BinaryDecoder} game
   * @returns {BinaryDecoder}
   *
   *
   * @param {Game} game
   * @returns {Game}
   */
  getHistory(game) {
    return this.history.getGame(game);
  }

  /**
   * @param {string} name
   */
  setName(name) {
    this.name = name.toUpperCase();
  }

  /**
   * @param {Object} player
   * @returns {Player}
   */
  static fromObject(player) {
    const { name, options, history } = player || {};
    return new Player(name, new Options(options), History.fromObject(history));
  }
}

export default Player;
