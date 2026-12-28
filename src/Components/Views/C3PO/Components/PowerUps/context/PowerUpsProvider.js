import React, { useEffect, useReducer, useRef } from "react";
import { PowerUpsContext } from "./context";
import { initialState, reducer } from "./Reducer";

export default function PowerUpsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <PowerUpsContext.Provider value={[state, dispatch]}>
      {children}
    </PowerUpsContext.Provider>
  );
}
