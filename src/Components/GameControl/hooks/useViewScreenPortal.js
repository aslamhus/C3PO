import { useContext, useEffect } from "react";
import { GAME_CONTROL_ACTIONS } from "../Context/Reducer";
import { ViewScreenContext } from "../ViewScreen/Context/context";
import { VIEW_SCREEN_ACTIONS } from "../ViewScreen/Context/Reducer";

export default function useViewScreenPortal() {
  const [state, dispatch] = useContext(ViewScreenContext);

  const setActive = (value) =>
    dispatch({ type: VIEW_SCREEN_ACTIONS.setActive, payload: value });

  return { state, setActive };
}
