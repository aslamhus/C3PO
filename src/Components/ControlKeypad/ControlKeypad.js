import React, { useMemo, useRef } from "react";
import Char from "./Char/Char";
import { characterToBinaryDict } from "./binaryDict";
import { useKeypad } from "./useKeypad";
import { useGameControl } from "../GameControl/hooks/useGameControl";
import "./control-keypad.scss";
import MenuButton from "../UI/Buttons/MenuButton/MenuButton";
import FocusAttributeManager from "../ControlPad/FocusAttributeManager";
import useControlPad from "../ControlPad/hooks/useControlPad";
import { findClosestKeyAbove, findClosestKeyBelow } from "./utils";
import { motion, AnimatePresence } from "framer-motion";
export default function ControlKeypad(props) {
  const { setControlStripComponent, getGameControl } = useGameControl();

  const { charGroup, disabled, handlePressChar, keypadRef, setCharGroup } =
    useKeypad({
      ...props,
      setControlStripComponent,
    });

  const {
    setCurrentFocus,
    currentFocusRef,
    getFocusContext,
    getCurrentFocus,
    traverseScope,
    findScopeWithName,
    getNextScope,
    getLastAction,
    getInputStack,
    getClosestScope,
    findScopesWithoutParent,
  } = useControlPad(
    "ControlKeypad",
    {
      up() {
        if (getCurrentFocus()) {
          // get dropdown
          const allKeys = keypadRef.current.querySelectorAll("[data-char]");
          const closest = findClosestKeyAbove(getCurrentFocus(), allKeys);
          focusManagerRef.current.setActive(closest);
          if (closest != getCurrentFocus()) {
            setCurrentFocus(closest);
          } else {
            // we've hit the top, change scope
            const closest = getClosestScope("top");
            traverseScope(closest);
          }
        }
      },
      down() {
        /** @type {HTMLElement} */

        if (getCurrentFocus()) {
          // get dropdown
          const charGroupSelectBtns = keypadRef.current.querySelectorAll(
            ".char-group-select .game-button",
          );
          const allKeys = Array.from(
            keypadRef.current.querySelectorAll("[data-char]"),
          );
          const closest = findClosestKeyBelow(getCurrentFocus(), [
            ...allKeys,
            ...Array.from(charGroupSelectBtns),
          ]);
          if (closest) {
            setCurrentFocus(closest);
            focusManagerRef.current.setActive(closest);
          } else {
            // we've hit the bottom,
            const closest = getClosestScope("bottom");
            traverseScope(closest);
          }
        }
      },
      right() {
        const next = focusManagerRef.current.getNext();
        setCurrentFocus(next);
      },
      left() {
        const prev = focusManagerRef.current.getPrevious();
        setCurrentFocus(prev);
      },

      confirm() {
        currentFocusRef.current.click();
      },
      cancel() {},
    },
    props?.show && keypadRef.current && !disabled,
    {
      onActivate: () => {
        let lastActive = focusManagerRef.current.getActive();
        if (lastActive) {
          // get the next enabled key if last active is disabled
          if (lastActive.disabled) {
            let next = focusManagerRef.current.getNext();
            while (next?.disabled) {
              next = focusManagerRef.current.getNext();
            }
            lastActive = next;
          }
          setCurrentFocus(lastActive);
        } else {
          setCurrentFocus(focusManagerRef.current.setFocusItem(0));
        }
      },
    },
  );

  const focusManagerRef = useRef(
    new FocusAttributeManager(keypadRef, getFocusContext(), {
      onNoNextInput: (nextIndex, direction, items) => {
        let closest = null;
        let lastAction = getLastAction().handlerName;
        switch (lastAction) {
          case "left":
            closest = getClosestScope("left");
            break;
          case "right":
            closest = getClosestScope("right");
            break;
          case "up":
            closest = getClosestScope("top");
            break;
        }
        if (closest) {
          traverseScope(closest);
        }
      },
    }),
  );

  const charGroupFocusStartIndex = useMemo(() => {
    return Object.entries(characterToBinaryDict[charGroup])?.length ?? 0;
  }, [charGroup]);

  return (
    <>
      {props.show && (
        <motion.div
          initial={{ opacity: 0, flexBasis: 0 }}
          animate={{ opacity: 1, flexBasis: "40%" }}
          exit={{ opacity: 0, flexBasis: "1%" }}
          ref={keypadRef}
          className={`
    control-keypad-container
    ${disabled ? "keypad-disabled" : ""}
    `}
          style={
            {
              // display: props.show ? "inherit" : "none"
            }
          }
        >
          <CharGroupSelect
            charGroup={charGroup}
            setCharGroup={setCharGroup}
            focusContext={getFocusContext()}
            focusStartIndex={charGroupFocusStartIndex}
          />
          <KeyCharacters
            onClickChar={handlePressChar}
            disabledKeys={props.disabledKeys}
            charGroup={charGroup}
            focusContext={getFocusContext()}
            // onBlur={handleBlurKeyPad}
          />
        </motion.div>
      )}
    </>
  );
}

const CharGroupSelect = ({
  setCharGroup,
  charGroup,
  focusContext,
  focusStartIndex,
}) => {
  return (
    <div className="char-group-select">
      <MenuButton
        // className={charGroup == 'uppercase' || charGroup == 'lowercase' ? 'active' : ''}
        // onClick={toggleLetterCase}
        active={charGroup == "uppercase"}
        onClick={() => setCharGroup("uppercase")}
        data-focus={focusStartIndex}
        data-focus-context={focusContext}
      >
        {/* {charGroup == 'lowercase' ? 'AZ' : 'az'} */}
        A-Z
      </MenuButton>
      {/* <MenuButton
     
        active={charGroup == "lowercase"}
        onClick={() => setCharGroup("lowercase")}
        data-focus={focusStartIndex + 1}
        data-focus-context={focusContext}
      >
        a-z
      </MenuButton> */}
      <MenuButton
        active={charGroup == "numbers"}
        onClick={() => setCharGroup("numbers")}
        data-focus={focusStartIndex + 1}
        data-focus-context={focusContext}
      >
        123
      </MenuButton>
      <MenuButton
        active={charGroup == "punctuation"}
        onClick={() => setCharGroup("punctuation")}
        data-focus={focusStartIndex + 2}
        data-focus-context={focusContext}
      >
        #+=
      </MenuButton>
    </div>
  );
};

const KeyCharacters = ({
  charGroup,
  onClickChar,
  disabledKeys,
  focusContext,
  onBlur,
}) => {
  return (
    <div className="control-pad-keys">
      {Object.entries(characterToBinaryDict[charGroup]).map((entry, index) => {
        const [char, binary] = entry;
        return (
          <React.Fragment key={binary}>
            {/* Break before space key */}
            {/* {char === " " && (
              <div style={{ flexBasis: "100%", height: 0 }}></div>
            )} */}
            <Char
              onClick={onClickChar}
              char={char}
              binary={binary}
              disabled={disabledKeys?.[char]}
              index={index}
              focusContext={focusContext}
              onBlur={onBlur}
            />
            {char == "d" && <div className="break"></div>}
          </React.Fragment>
        );
      })}
    </div>
  );
};
