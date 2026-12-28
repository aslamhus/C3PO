import { getRandomArrayElement } from "../../../../utils/utils";

export const C3POStates = {
  REST: "rest",
  HIDDEN: "hidden",
  SHOW: "show",
};

export const C3PO_ACTIONS = {
  setOptionsHaveBeenSet: "setOptionsHaveBeenSet",
  load: "load",
  speak: "speak",
  updateC3poState: "updateC3poState",
  toggleSpeechBubble: "toggleSpeechBubble",
  showBinary: "showBinary",
  guessChar: "guessChar",
  showTapToContinue: "showTapToContinue",
  hideTapToContinue: "hideTapToContinue",
  setEnergy: "setEnergy",
  setGameOver: "setGameOver",
  setGameComplete: "setGameComplete",
  setMessage: "setMessage",
  setCustomMessage: "setCustomMessage",
  setLevel: "setLevel",
  restartGame: "restartGame",
  setIntroFinished: "setIntroFinished",
  setOutroStarted: "setOutroStarted",
  setCurrentViewScreen: "setCurrentViewScreen",
  setHighlightEnergyBar: "setHighlightEnergyBar",
};

export const initialState = {
  optionsHaveBeenSet: false,
  loaded: false,
  introFinished: false,
  outroStarted: false,
  gameOver: false,
  gameComplete: false,
  c3poState: C3POStates.HIDDEN,
  speech: "",
  showSpeechBubble: false,
  showSpeechBubbleAnimationDuration: 0.5,
  isBinaryVisible: false,
  showTapToContinue: false,
  guesses: {},
  currentViewScreen: null,
  highlightEnergyBar: false,
  message: null,
  // storyMessage: String("May the force be with you!").toUpperCase(),
  storyMessage: String("May the force be with you!").toUpperCase(),
  storyHint: "Don't forget to decode spaces and punctuation!",
  customMessage: null,
  // message: "AMINA",
  // message: "IG-88",
  energy: 0.65,
  // energy: 0.2,
};

export const reducer = (state = initialState, action) => {
  switch (action.type) {
    case C3PO_ACTIONS.setOptionsHaveBeenSet:
      return {
        ...state,
        optionsHaveBeenSet: action.payload,
      };

    case "load":
      return {
        ...state,

        loaded: true,
      };
    case "speak":
      return {
        ...state,
        speech: action.payload,
      };

    case "updateC3poState":
      return {
        ...state,
        c3poState: C3POStates[action.payload],
      };
    case "toggleSpeechBubble":
      return {
        ...state,
        showSpeechBubble: action.payload,
      };

    case "showBinary":
      return {
        ...state,
        showBinary: action.payload,
      };

    case "guessChar":
      const [char, binary] = action.payload;
      return {
        ...state,
        guessChar: [char, binary],
        guesses: { ...state.guesses, [char]: binary },
      };

    case "showTapToContinue":
      return {
        ...state,
        showTapToContinue: true,
      };
    case "hideTapToContinue":
      return {
        ...state,
        showTapToContinue: false,
      };
    case "setEnergy":
      let energy = action.payload;

      return {
        ...state,
        energy,
      };

    case C3PO_ACTIONS.setHighlightEnergyBar:
      return {
        ...state,
        highlightEnergyBar: action.payload,
      };

    case C3PO_ACTIONS.setIntroFinished:
      return {
        ...state,
        introFinished: action.payload,
      };

    case C3PO_ACTIONS.setOutroStarted:
      return {
        ...state,
        outroStarted: action.payload,
      };

    case C3PO_ACTIONS.setCurrentViewScreen:
      return {
        ...state,
        currentViewScreen: action.payload,
      };

    case C3PO_ACTIONS.setMessage:
      return {
        ...state,
        message: action.payload,
      };

    case C3PO_ACTIONS.setCustomMessage:
      return {
        ...state,
        customMessage: action.payload,
      };

    case C3PO_ACTIONS.setLevel:
      return {
        ...state,
        level: action.payload,
      };

    case C3PO_ACTIONS.setGameOver:
      return {
        ...state,
        gameOver: action.payload,
      };

    case C3PO_ACTIONS.restartGame:
      return {
        ...initialState,
      };

    default:
      throw new Error(`unrecognised dispatch type ${action.type}`);
  }
};
