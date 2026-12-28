export const TIP_ACTIONS = {
  show: "show",
  hide: "hide",
  setHasTimedOut: "setHasTimedOut",
  setFocusContext: "setFocusContext",
};

export const initialState = {
  show: false,
  content: null,
  style: null,
  hasTimedOUt: false,
  focusContext: "",
};

export const reducer = (state, action) => {
  switch (action.type) {
    case "show":
      let newState = {
        ...state,
        show: true,
        hasTimedOut: false,
        content: action?.payload?.component,
        ...(action.payload.options ?? {}),
      };

      return newState;

    case "hide":
      return {
        ...state,
        show: false,
      };

    case "setHasTimedOut":
      return {
        ...state,
        hasTimedOut: action.payload,
      };

    case "setFocusContext":
      return {
        ...state,
        focusContext: action.payload,
      };
  }
};
