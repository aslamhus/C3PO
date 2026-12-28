import InputScope from "./InputScope";

class ControlPadManager {
  /** @type {Array<InputScope>}  */
  inputStack;

  /** @type {Array<InputScope>}  */
  traverseStack;

  /** @type {Object.<{ handlerName : string, controlPadAction : Function }>} */
  lastAction;

  /** @type {InputScope}  */
  currentScope;

  constructor({ onPop, onPush, onSet }) {
    this.onPop = onPop;
    this.onPush = onPush;
    this.onSet = onSet;
    this.currentScope = null;
    this.inputStack = [];
    this.traverseStack = [];
    this.lastAction = null;
    this.debug = false;
  }

  /**
   * @returns {Array<InputScope>}
   */
  getInputStack() {
    return this.inputStack;
  }

  /**
   * @returns {Array<InputScope>}
   */
  getTraverseStack() {
    return this.traverseStack;
  }
  /**
   * Appends new scope to input stack and returns new scope
   * @param {InputScope} scope
   * @returns {InputScope|null}
   */
  push(scope) {
    this.log("%cpush scope " + scope.getName(), `color:green`);
    this.inputStack.push(scope);
    this.currentScope = this.getTopOfScopeStack();
    // dispatch current scope state in react
    // we wait for the next paint so that onPush doesn't
    // onActivate within the current key or click or press event
    // without waiting, the next scope might call its onActivate too early
    if (this.onPush instanceof Function) {
      requestAnimationFrame(() =>
        this.onPush(this.currentScope, this.lastAction),
      );
    }
    return this.currentScope;
  }

  /**
   * @param {InputScope} scope
   * @returns {int}
   */
  findScopeIndex(scope, stack) {
    return stack.findIndex((s) => scope.getUniqid() === s.getUniqid());
  }

  findScopeWithName(scopeName, stack = this.inputStack) {
    return stack.find((s) => s.getName() == scopeName);
  }

  /**
   * Warning: Setting the scope manually can detach the current scope
   * from the inputStack. Pushing or popping will restore the stack.
   * @param {InputScope} scope
   */
  setScope(scope) {
    if (!(scope instanceof InputScope)) {
      throw new Error(
        "Failed to set scope, expected InputScope but found " + typeof scope,
      );
    }
    if (!this.inputStack.length) {
      throw new Error(
        'Failed to set control pad scope; input stack is empty "' +
          scope.getName() +
          '"',
      );
    }
    const index = this.findScopeIndex(scope, this.inputStack);
    if (index < 0) {
      throw new Error(
        'Failed to set control pad scope; scope does not exist or was removed, "' +
          scope?.getName() +
          '"',
      );
    }
    this.currentScope = this.inputStack[index];
    if (this.onSet instanceof Function) {
      this.onSet(this.lastAction);
    }
  }

  /**
   * Traverse the scope. Moves current scope to the traverse stack,
   * which acts as a history for previous traversals and moves
   * the new scope to the top of the input stack
   *
   * @param {InputScope} scope
   */
  traverseScope(scope) {
    if (!scope)
      throw new Error("Failed to traverse scope, invalid or null scope");
    if (!this.inputStack.length) return;
    if (scope.getUniqid() === this.getTopOfScopeStack()?.getUniqid()) return;
    // remove the current scope (top of the stack) and push it to the traverse stack
    // const popped = this.inputStack.pop();

    // this.traverseStack.push(popped);
    // move scope to top of stack
    const lifted = this.popFromStack(scope, this.inputStack);
    if (!lifted)
      throw new Error(
        "Failed to traverse scope, target scope was not in input stack",
      );
    this.push(lifted);
  }

  /**
   * Pushes last history back to the top of the input stack
   * @returns
   */
  pushTraverseHistory() {
    const lastScopeHistory = this.traverseStack.pop();
    if (!lastScopeHistory) {
      return;
    }
    this.push(lastScopeHistory);
  }

  popFromStack(scope, stack) {
    const scopeIndex = this.findScopeIndex(scope, stack);
    if (scopeIndex == -1) return;
    this.log("%cpop scope " + scope.getName(), `color:red`);
    const [popped] = stack.splice(scopeIndex, 1);
    return popped;
  }

  /**
   * @param {InputScope} scope
   * @returns {InputScope|null} - the popped scope
   */
  pop(scope) {
    // pop from both stacks (if scope is present)
    const popped = this.popFromStack(scope, this.inputStack);

    this.popFromStack(scope, this.traverseStack);
    this.currentScope = this.getTopOfScopeStack();
    if (this.onPop instanceof Function) {
      this.onPop(popped, this.lastAction);
    }

    return popped;
  }

  /**
   *
   * @returns {InputScope}
   */
  getTopOfScopeStack() {
    if (!this.inputStack.length) return;
    return this.inputStack[this.inputStack.length - 1];
  }

  /**
   * @returns {Object.<{ handlerName : string, controlPadAction : Function }}
   */
  getLastAction() {
    return this.lastAction;
  }

  getHandler(handlerName, ...args) {
    const scope = this.currentScope ?? this.getTopOfScopeStack();
    if (!(scope instanceof InputScope)) {
      throw new Error(
        "Failed to get scope handler, current scope or top of scope stack was not an instance of InputScope",
      );
    }
    if (!scope.getInputHandlers()) return;
    this.log(
      `%c${handlerName}-${scope.getName()}`,
      "color:grey;font-weight:bold;",
    );
    const controlPadAction = scope.getInputHandler(handlerName);
    this.lastAction = { handlerName, controlPadAction };
    if (controlPadAction instanceof Function) {
      return controlPadAction(...args);
    }
  }

  up(...args) {
    return this.getHandler("up", ...args);
  }

  down(...args) {
    return this.getHandler("down", ...args);
  }

  left(...args) {
    return this.getHandler("left", ...args);
  }

  right(...args) {
    return this.getHandler("right", ...args);
  }

  confirm(...args) {
    return this.getHandler("confirm", ...args);
  }

  cancel(...args) {
    return this.getHandler("cancel", ...args);
  }

  log(...args) {
    if (this.debug) console.log(...args);
  }
}

export default ControlPadManager;
