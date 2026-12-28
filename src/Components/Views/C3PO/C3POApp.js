import React, {
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence } from "framer-motion";
import StarWarsLoader from "../../StarWarsLoader/StarWarsLoader";
import C3POProvider from "./context/C3POProvider";
import SpeechBubbleProvider from "../../SpeechBubble/context/SpeechBubbleProvider";
import C3PO from "./C3PO";
import usePreload from "../../hooks/usePreload";
import assets from "./assets";
import PowerUpsProvider from "./Components/PowerUps/context/PowerUpsProvider";
import useGamePlayer from "../../GamePlayer/hooks/useGamePlayer";
import BinaryDecoder from "../../GamePlayer/games/BinaryDecoder";
import C3POOptions from "./Components/C3POOptions/C3POOptions";
import { C3POContext } from "./context/context";
import { C3PO_ACTIONS } from "./context/Reducer";

export default function C3POApp({ isMobile }) {
  const { player } = useGamePlayer();
  const [state, dispatch] = useContext(C3POContext);
  const { optionsHaveBeenSet } = state;

  const setOptionsHaveBeenSet = (value) => {
    dispatch({ type: C3PO_ACTIONS.setOptionsHaveBeenSet, payload: value });
  };
  const hasPlayed = useMemo(
    () => player.getHistory(BinaryDecoder).played,
    [player?.getName()],
  );
  const storyComplete = useMemo(
    () => player.getHistory(BinaryDecoder).storyComplete,
    [player?.getName()],
  );

  const preloader = usePreload({
    assets,
    waitLength: 0,
    // async onPreloadStart() {
    //   toggleShowLoader(true);
    // },
    async onPreloadEnd() {
      // sound.pauseMusic();
    },
  });
  const { preload, hasPreloaded } = preloader;

  useLayoutEffect(() => {
    setTimeout(
      () => {
        preload();
      },
      hasPlayed ? 0 : 2000,
    );
  }, []);

  return (
    <>
      {storyComplete && !optionsHaveBeenSet && (
        <C3POOptions startGame={() => setOptionsHaveBeenSet(true)} />
      )}
      {!hasPreloaded && (
        <AnimatePresence>
          <StarWarsLoader preloader={preloader} />
        </AnimatePresence>
      )}
      {hasPreloaded && (optionsHaveBeenSet || !storyComplete) && (
        <AnimatePresence>
          <PowerUpsProvider>
            <SpeechBubbleProvider>
              <C3PO isMobile={isMobile}></C3PO>
            </SpeechBubbleProvider>
          </PowerUpsProvider>
        </AnimatePresence>
      )}
    </>
  );
}
