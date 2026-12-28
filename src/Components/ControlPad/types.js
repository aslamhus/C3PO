/**
 *
 *
 * @typedef {Object} Scope
 * @property {string} scopeName
 * @property {Handlers} handlers
 *
 *
 * @typedef {Object} Handlers
 * @property {Function} up
 * @property {Function} down
 * @property {Function} left
 * @property {Function} right
 * @property {Function} confirm
 * @property {Function} cancel
 *
 * @typedef {Object} ControlOptions
 * @property {Function} onSetFocus
 * @property {Function} onActivate
 * @property {boolean} autoFocus
 * @property {boolean} allowScopeTraversal
 *
 *
 * @callback onNoNextInput
 * @param {int} nextIndex
 * @param {int} direction - 1|-1
 * @param {Array<HTMLElement>} items
 *
 * @typedef {Array<React.RefObject>} FocusList
 *
 * @typedef {Object} FocusManagerOptions
 * @property {onNoNextInput} onNoNextInput
 */

export default {};
