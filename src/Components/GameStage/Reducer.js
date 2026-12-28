export const GAME_STAGE_VIEWS = {
  startScreen: "startScreen",
  c3po: "c3po",
};

export const GAME_STAGE_ACTIONS = {
  setGameStageView: "setGameStageView",
  toggleShowLoader: "toggleShowLoader",
  setConstraints: "setConstraints",
  load: "load",
  blur: "blur",
  setIsMobile: "setIsMobile",
};

export const initialState = {
  stageView: GAME_STAGE_VIEWS.startScreen,
  loaded: false,
  blur: false,
  showLoader: false,
  constraints: { x: [0, "50%"], y: [0, "100%"] },
};

export const reducer = (state, action) => {
  switch (action.type) {
    case "setGameStageView":
      return {
        ...state,
        stageView: action.payload,
      };

    case "toggleShowLoader":
      return {
        ...state,
        showLoader: action.payload,
      };

    case "setConstraints":
      return {
        ...state,
        constraints: action.payload,
      };

    case "load":
      return {
        ...state,
        loaded: true,
      };

    case "blur":
      return {
        ...state,
        blur: action.payload,
      };

    case "setIsMobile":
      return {
        ...state,
        isMobile: action.payload,
      };

    default:
      throw new Error("unrecognised dispatch type");
  }
};
