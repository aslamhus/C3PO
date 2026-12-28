import React, { useEffect, useReducer, useRef } from "react";
import { ViewScreenContext } from "./context";
import { initialState, reducer } from "./Reducer";

export default function ViewScreenPortalProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <ViewScreenContext.Provider value={[state, dispatch]}>
      {children}
    </ViewScreenContext.Provider>
  );
}
