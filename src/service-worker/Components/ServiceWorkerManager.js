import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Toast from "react-bootstrap/Toast";

import ToastContainer from "react-bootstrap/ToastContainer";
import { BASE_PATH } from "../../config";
import "./service-worker-manager.scss";
import GameButton from "../../Components/UI/Buttons/GameButton";
import favicon192 from "@images/star-wars-binary-decoder-favicon-192.png";
export default function ServiceWorkerManager({}) {
  const [showUpdateFound, setShowUpdateFound] = useState(false);
  const workerRef = useRef();
  const refreshingRef = useRef();

  const getWorker = () => workerRef.current;

  const handleRegistration = (registration) => {
    // console.log("worker registered");
    registration.addEventListener("updatefound", () => {
      workerRef.current =
        registration.installing || registration.waiting || registration.active;
      const worker = getWorker();

      console.log("WORKER -> updateFound", getWorker());
      worker.addEventListener("statechange", () => {
        console.log("statechange", worker.state);
        console.log("controller", navigator.serviceWorker.controller);
        if (navigator.serviceWorker.controller) {
          // update found - notify user
          setShowUpdateFound(true);
        }
      });
    });
  };

  const handleControllerChange = () => {
    if (refreshingRef.current) return;
    window.location.reload();
    refreshingRef.current = true;
  };

  const updateWorker = () => {
    getWorker().postMessage({ action: "skipWaiting" });
    setShowUpdateFound(false);
  };

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(`${BASE_PATH}service-worker.js`, { scope: BASE_PATH })
        .then(handleRegistration)
        .catch((error) => {
          console.error("service worker registration failed", error);
        });
      // update
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        handleControllerChange,
      );
    }
  }, []);

  return (
    <>
      {showUpdateFound && (
        <ToastContainer
          className="service-worker-update-toast"
          style={{ zIndex: 1, position: "absolute" }}
          position={"bottom-center"}
        >
          <Toast onClose={() => setShowUpdateFound(false)} animation={true}>
            <Toast.Header>
              <img src={favicon192} width="50" height="50" />
              <strong className="me-auto">Update Available!</strong>
            </Toast.Header>
            <Toast.Body>
              <GameButton size="sm" onClick={updateWorker}>
                Update Now
              </GameButton>
            </Toast.Body>
          </Toast>
        </ToastContainer>
      )}
    </>
  );
}
