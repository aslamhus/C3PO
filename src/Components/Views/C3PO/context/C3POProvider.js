import React, { useEffect, useReducer, useRef } from "react";
import { C3POContext } from "./context";
import { reducer, initialState } from "./Reducer";
import { C3POAnimateContext } from "../hooks/useC3POAnimate/context/Context";
import C3POAnimateProvider from "../hooks/useC3POAnimate/context/C3POAnimateProvider";

export default function C3POProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const c3poAnimateRef = useRef();

  return (
    <C3POAnimateProvider>
      <C3POContext.Provider value={[state, dispatch, c3poAnimateRef]}>
        {children}
      </C3POContext.Provider>
    </C3POAnimateProvider>
  );
}
