import React, { useEffect, useRef } from "react";
import TapToContinue from "./TapToContinue";
import TypeText from "./TypeText";
import { useSpeechBubble } from "./useSpeechBubble";
import "./speech-bubble.scss";
import useControlPad from "../ControlPad/hooks/useControlPad";
import FocusAttributeManager from "../ControlPad/FocusAttributeManager";

export const SpeechBubble = React.memo((props) => {
  const {
    show,
    bubbleRef,
    bubbleText,
    positions,
    showTapToContinue,
    arrowPosition,
    handleTypingStart,
    handleTypingComplete,
  } = useSpeechBubble(props);

  const switchScope = () => {
    const nextScope = getNextScope();
    traverseScope(nextScope);
  };

  const { setCurrentFocus, getFocusContext, traverseScope, getNextScope } =
    useControlPad(
      "useSpeak",
      {
        up() {
          switchScope();
        },
        down() {
          switchScope();
        },
        left() {
          switchScope();
        },
        right() {
          switchScope();
        },
        confirm() {
          document.body.click();
        },
      },
      show,
      {
        onActivate: () => {
          // console.log(
          //   "activate focus",
          //   focusManagerRef.current.getFocusItem(0),
          //   focusManagerRef.current.findFocusableElements(),
          // );
          setCurrentFocus(focusManagerRef.current.setFocusItem(0));
        },
      },
    );

  useEffect(() => {
    setCurrentFocus(focusManagerRef.current.setFocusItem(0));
  }, [showTapToContinue]);

  const focusManagerRef = useRef(
    new FocusAttributeManager(bubbleRef, getFocusContext(), {
      onNoNextInput: (nextIndex, direction, options) => {},
    }),
  );

  return (
    <div className="speech-bubble-container" style={{ ...positions }}>
      <div
        ref={bubbleRef}
        // data-focus={0}
        // data-focus-context={getFocusContext()}
        className="speech-bubble"
        style={{
          transform: "scale(1)",
          visibility: show ? "visible" : "hidden",
        }}
      >
        <TypeText
          show={show}
          onTypingStart={handleTypingStart}
          onTypingComplete={handleTypingComplete}
        >
          <div className="speech type-text-target">{bubbleText}</div>
        </TypeText>
        {/* Displays tap to continue icon bottom right of speech bubble */}
        {showTapToContinue && (
          <TapToContinue focusContext={getFocusContext()} />
        )}
        <div className="bubble-arrow" style={{ ...arrowPosition }}></div>
      </div>
    </div>
  );
});

export default SpeechBubble;
