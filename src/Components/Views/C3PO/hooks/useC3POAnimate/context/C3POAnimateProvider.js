import React, { useRef } from "react";

import { C3POAnimateContext } from "./Context";

export default function C3POAnimateProvider({ children }) {
  const c3poRef = useRef();
  const c3poAnimateRef = useRef();
  return (
    <C3POAnimateContext.Provider value={[c3poRef, c3poAnimateRef]}>
      {children}
    </C3POAnimateContext.Provider>
  );
}
