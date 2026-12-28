import * as types from "./types";
import { getUniqid as _uniqid } from "../../utils/global-game-actions";

class InputScope {
  /**
   * @param {string} name
   * @param {types.Handlers} inputHandlers
   * @param {types.ControlOptions} options
   */
  constructor(name, inputHandlers, options) {
    this.name = name;
    this.inputHandlers = inputHandlers;
    this.uniqid = `${name}` + _uniqid();
    this.options = options;
  }

  getName() {
    return this.name;
  }

  getUniqid() {
    return this.uniqid;
  }

  getInputHandlers() {
    return this.inputHandlers;
  }

  getInputHandler(handlerName) {
    if (this.inputHandlers.hasOwnProperty(handlerName))
      return this.inputHandlers[handlerName];
  }

  /**
   * @returns {types.ControlOptions}
   */
  getOptions() {
    return this.options;
  }

  /**
   * @param {InputScope} scope
   * @returns {HTMLElement|null}
   */
  findScopeParentElement() {
    const parent = document.querySelector(
      `[data-focus-context='${this.getUniqid()}']`,
    );
    return parent;
  }
}

export default InputScope;
