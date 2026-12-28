import React, { useEffect, useMemo, useState } from "react";
import Spinner from "react-bootstrap/Spinner";
import loadingBackgrounds from "./loading-backgrounds";
import { getRandomArrayElement } from "../../utils/utils";
import "./star-wars-loader.scss";
import { ProgressBar } from "react-bootstrap";
import SpaceBackground from "../Views/GameStartScreen/Components/SpaceBackground";
import { AnimatePresence, motion } from "framer-motion";
import useStopWatch from "../GameControl/Clock/hooks/useStopWatch";

const loreBits = [
  <>
    Chewbacca has a son and his name is <i>Lawumpparump</i>
  </>,
  "They never say the word ewok in Return of the Jedi.",
  "R2-D2 stands for Reel 2, Dialogue Track 2. ",
  "C-3PO has appeared in more Star Wars films than any other character",
  "C-3PO is fluent in over 6 million forms of communication",
  "Dejarik is the name of the holographic game Chewbacca and R2-D2 play on the millenium falcon",
  "Luke Skywalker's best friend is Biggs Darklighter",
  "Admiral Ackbar comes from the species, 'Mon Calamari'",
  "Luke's uncle Owen owns a moisture farm",
  "AT-AT stands for All Terrain Armoured Transport",
  "Grand Master is the highest rank a Jedi can attain",
  "Anakin Skywalker found and repaired C-3PO.",
  "C-3PO's primary coupler outlet is found in his chest piece",
  "In Italy, C-3PO's name is dubbed as D-3BO. In France, Z-6PO.",
];

export default function StarWarsLoader({ preloader }) {
  const src = useMemo(() => getRandomArrayElement(loadingBackgrounds), []);
  const [showLoaderAfterTimeout, setShowLoaderAfterTimeout] = useState(true);
  const lore = useMemo(() => getRandomArrayElement(loreBits), []);
  const { loadProgress } = preloader || {};
  // const stopwatch = useStopWatch();

  // useEffect(() => {
  //   if (stopwatch.time > 0.05) {
  //     setShowLoaderAfterTimeout(true);
  //   }
  // }, [stopwatch.time]);

  // useEffect(() => {
  //   stopwatch.start();
  //   return () => {
  //     stopwatch.stop();
  //   };
  // }, []);

  return (
    <AnimatePresence>
      {showLoaderAfterTimeout && (
        <motion.div
          className="star-wars-loader"
          key="star-wars-loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 2 }}
        >
          {/* <SpaceBackground /> */}
          <div className="loading-screen-title">
            <h1>Star Wars</h1>
          </div>
          {/* <Spinner animation="border" role="status" /> */}
          {/* <figure>
            <img src={src} />
          </figure> */}
          <div className="progress-container">
            <ProgressBar
              min={20}
              animated={true}
              now={loadProgress}
              label={`${loadProgress}%`}
            />
            <h4>Loading</h4>
          </div>

          <div className="loading-screen-lore">{lore}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
