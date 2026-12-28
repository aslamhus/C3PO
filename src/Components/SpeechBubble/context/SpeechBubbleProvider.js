import React, { useReducer, useRef } from "react";
import { SpeechBubbleContext } from "./context";
import { initialState, reducer } from "./Reducer";
import TypeTextProvider from "../TypeText/context/TypeTextProvider";

export default function SpeechBubbleProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const speechBubbleAnchorRef = useRef(null);
  const offsetRef = useRef(state.offset ?? { x: 0, y: 0 });
  return (
    // Type Text Provider and Speech Bubble Provider are nested
    <TypeTextProvider>
      <SpeechBubbleContext.Provider
        value={[state, dispatch, speechBubbleAnchorRef, offsetRef]}
      >
        {children}
      </SpeechBubbleContext.Provider>
    </TypeTextProvider>
  );
}
