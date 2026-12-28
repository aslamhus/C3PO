import React, { useEffect, useState, useRef, useContext } from "react";
import { AskQuestionContext } from "./Context/context";
import { useAskQuestion } from "./hooks/useAskQuestion";
import "./ask-question.scss";
import SelectButton from "../../UI/Buttons/SelectButton";
import FocusAttributeManager from "../../ControlPad/FocusAttributeManager";
import useControlPad from "../../ControlPad/hooks/useControlPad";
import { motion } from "framer-motion";
import { AnimatePresence } from "framer-motion";
import useFocusAttributeManager from "../../ControlPad/hooks/useFocusAttributeManager";

export default function AskQuestion({ control }) {
  const timeout = useRef();
  const askQuestionRef = useRef();

  const { questionState, showQuestion, hideQuestion, handleResponse } =
    useAskQuestion();

  const { show, responses, promptDelay } = questionState ?? {};
  const { setCurrentFocus, currentFocusRef, getFocusContext } = useControlPad(
    "AskQuestion",
    {
      up() {
        const prev = focusManagerRef.current.getPrevious();
        setCurrentFocus(prev);
      },
      down() {
        const next = focusManagerRef.current.getNext();
        setCurrentFocus(next);
      },

      confirm() {
        currentFocusRef.current.click();
      },
      cancel() {},
    },
    show && askQuestionRef.current,
  );

  const focusManagerRef = useRef(
    new FocusAttributeManager(askQuestionRef, getFocusContext()),
  );

  const { getManager } = useFocusAttributeManager(
    askQuestionRef,
    getFocusContext(),
  );

  const handleShowQuestion = async () => {
    if (!control.state.controls) {
      await control.toggleControls(true);
    }
    showQuestion();
    setCurrentFocus(getManager().setFocusItem(0));
  };

  useEffect(() => {
    if (show) {
      // show Question
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
      timeout.current = setTimeout(handleShowQuestion, promptDelay * 1000);
    }
  }, [show, responses]);

  useEffect(() => {
    if (!show || !focusManagerRef.current) return;
  }, [show, focusManagerRef.current]);

  return (
    <AnimatePresence custom={{}}>
      {show && (
        <motion.div
          variants={{
            exit: () => {
              return {
                opacity: 0,
                y: "-50%",
                transition: {
                  duration: 0.3,
                  opacity: { duration: 0.2 },
                },
              };
            },
          }}
          initial={{
            y: "50%",
            opacity: 0,
          }}
          animate={{
            y: "-50%",
            opacity: 1,
          }}
          exit="exit"
          // exit={{
          //   y: "0",
          //   opacity: 0,
          // }}
          transition={"transition"}
          className="ask-question"
          style={{ display: show ? "" : "none" }}
          ref={askQuestionRef}
        >
          {responses &&
            responses.map((response, index) => {
              return (
                <SelectButton
                  key={`${response.title}-${index}`}
                  // autoFocus={response?.autoFoucs ?? index === 0}
                  // tabIndex={index}
                  data-focus={index}
                  data-focus-context={getFocusContext()}
                  onClick={handleResponse}
                  value={response.value}
                >
                  {response.title}
                </SelectButton>
              );
            })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
