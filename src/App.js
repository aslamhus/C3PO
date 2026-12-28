import React, { useEffect, useState } from "react";
import GameStage from "./Components/GameStage/GameStage.js";
import GameControl from "./Components/GameControl";
import TipModal from "./Components/UI/Modals/TipModal/TipModal.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/fonts.scss";
import "./styles/buttons.scss";
import "./styles/links.scss";
import "./styles/inputs.scss";
import "./styles/lists.scss";
import "./styles/dropdowns.scss";
import "./styles/modals.scss";
import "./styles/focus.scss";
import "./styles/app.scss";
import detectMobile from "is-mobile";
import classNames from "classnames";
import RotateYourDevice from "./Components/UI/RotateYourDevice/RotateYourDevice.js";
import HUD from "./Components/UI/HUD/Hud.js";
import { detectPwa } from "./utils/utils.js";
import ClickStart from "./Components/Views/ClickStart/ClickStart.js";
// import AddToHomeScreen from "./Components/Views/AddToHomeScreen/AddToHomeScreen.js";
import ServiceWorkerManager from "./service-worker/Components/ServiceWorkerManager.js";

export default function App() {
  const [clickToStart, setClickToStart] = useState(false);
  const [isMobile, setIsMobile] = useState(detectMobile());
  const [isPwa, setIsPwa] = useState(detectPwa());

  const appClassName = classNames("app", { ["is-mobile"]: isMobile });

  // if (!isPwa && isMobile) {
  //   return <AddToHomeScreen className={appClassName} />;
  // }

  return (
    <>
      <div className={appClassName}>
        {isMobile && <RotateYourDevice />}
        {!clickToStart ? (
          <ClickStart onClick={() => setClickToStart(true)} />
        ) : (
          <>
            <HUD isMobile={isMobile} />
            <GameStage isMobile={isMobile}></GameStage>
            <GameControl isMobile={isMobile}></GameControl>
          </>
        )}

        <ServiceWorkerManager />
      </div>
    </>
  );
}
