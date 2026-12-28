import * as types from "./types";
/**
 * Focus Attribute Manager
 *
 * Finds the next / previous child element with given data attriubte
 *
 *
 */
class FocusAttributeManager {
  /** @type {types.onNoNextInput} */
  onNoNextInput;

  /**
   *
   * @param {React.RefObject} parentRef - the parent ref that contains all focus items
   * @param {string} context - the context unique id (set with useControlPad's getFocusContext())
   * @param {types.FocusManagerOptions} options
   */
  constructor(parentRef, context, options) {
    if (!context) {
      throw new Error(
        "Focus attribute manager requires unique context but found " + context,
      );
    }
    this.attributeName = "focus";
    this.context = context;
    this.parentRef = parentRef;
    this.activeEl = null;
    this.onNoNextInput = options?.onNoNextInput;
  }

  getActive() {
    return this.activeEl;
  }

  setActive(el) {
    if (!el) {
      return;
    }
    if (!this.findFocusableElements().includes(el)) {
      throw new Error(
        "Setting active element failed, element does not belong to context",
      );
    }
    this.activeEl = el;
    return el;
  }

  getContext() {
    return this.context;
  }
  getCurrentFocusIndex(items) {
    if (!items) items = this.findFocusableElements();
    // Note: it's possible that the index may not reflect proper array indexing, especially if
    // elements are removed/added dynamically
    // that's why we find the array index from its position among all the focus items

    const currentDataFocusIndex = this.activeEl.dataset[this.attributeName];
    return items.findIndex(
      (el) => el.dataset[this.attributeName] === currentDataFocusIndex,
    );
  }

  /**
   * @returns {HTMLCollection|null}
   */
  findFocusableElements() {
    if (!this.parentRef?.current) {
      throw new Error(
        "Failed to find focusable element, parent ref is not set for context " +
          this.context,
      );
    }
    const elements = Array.from(
      this.parentRef.current.querySelectorAll(
        `[data-focus-context='${this.getContext()}']`,
      ),
    );
    // the parent ref may also be a focusable item
    if (this.parentRef.current.dataset?.focusContext === this.getContext()) {
      elements.push(this.parentRef.current);
    }
    // console.info("find focussable elements", this.parentRef, this.getContext());
    const sorted = elements.sort((a, b) => {
      const aIndex = parseInt(a.dataset[this.attributeName]);
      const bIndex = parseInt(b.dataset[this.attributeName]);
      if (aIndex > bIndex) {
        return 1;
      } else if (aIndex < bIndex) {
        return -1;
      }
      return 0;
    });
    return sorted;
  }

  getFocusItem(n) {
    return this.findFocusableElements()?.[n];
  }
  setFocusItem(n) {
    const item = this.findFocusableElements()?.[n];
    if (item) {
      this.activeEl = item;
    }
    return item;
  }

  hasFocussableItems(items) {
    return items.length && items.some((i) => !i.disabled);
  }

  handleNoNextInput(nextIndex, direction, items) {
    let hasNoNextInput = false;
    let lastIndex = items.length - 1;
    if (
      (direction === 1 && nextIndex > lastIndex) ||
      (direction === -1 && nextIndex < 0)
    ) {
      hasNoNextInput = true;
    }
    if (hasNoNextInput) {
      if (this.onNoNextInput instanceof Function) {
        return this.onNoNextInput(nextIndex, direction, items);
      }
      return direction == 1 ? 0 : lastIndex;
    }

    return nextIndex;
  }

  /**
   *
   * @param {*} direction
   * @param {*} items
   * @returns {number|null} - null if there is no next input
   */
  getNextIndex(direction, items = null) {
    let nextIndex = 0;
    if (!items) items = this.findFocusableElements();
    if (this.activeEl) {
      nextIndex = parseInt(this.getCurrentFocusIndex(items)) + direction;
      while (items[nextIndex]?.disabled) {
        nextIndex += direction;
      }
      nextIndex = this.handleNoNextInput(nextIndex, direction, items);
    }
    return nextIndex;
  }

  /**
   *
   * @param {*} direction
   * @param {*} items
   * @returns {HTMLElement|null} - null if no next input was found
   */
  getNextItem(direction, items) {
    if (!items) items = this.findFocusableElements();
    let nextIndex = this.getNextIndex(direction, items);
    // if onNoNextInput is set or returns anything but a number
    // prevent the next item from being returned
    if (!Number.isInteger(nextIndex)) return;
    if (!this.hasFocussableItems(items)) return;

    const next = items[nextIndex];
    if (next) {
      this.activeEl = next;
    }
    return this.activeEl;
  }

  hasNext(items) {
    return this.getNextIndex(1) < items?.length;
  }

  hasPrevious(items) {
    return this.getNextIndex(-1) > 0;
  }

  getNext() {
    return this.getNextItem(1);
  }
  getPrevious() {
    return this.getNextItem(-1);
  }
}

export default FocusAttributeManager;
