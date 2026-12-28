import React, { useEffect, useState, useLayoutEffect, useRef } from "react";
import { useTipModal } from "./useTipModal";
import { AnimatePresence, motion } from "framer-motion";
import "./tip-modal.scss";
import useControlPad from "../../../ControlPad/hooks/useControlPad";
import FocusAttributeManager from "../../../ControlPad/FocusAttributeManager";
import useFocusIn from "../../../ControlPad/hooks/useFocusIn";

export default function TipModal({ onShow, onClose, ...props }) {
  const { state: tip, hideTip, setTipFocusContext } = useTipModal();
  const [isAnimating, _setIsAnimating] = useState(true);
  const isAnimatingRef = useRef(isAnimating);
  const setIsAnimating = (value) => {
    isAnimatingRef.current = value;
    _setIsAnimating(value);
  };
  const { show, content, style, clickToHide, hideTimeout, hasTimedOut } =
    tip ?? {};
  const tipRef = useRef();

  const { hasFocusIn } = useFocusIn({ ref: tipRef });

  const {
    clickCurrentFocus,
    getFocusContext,
    setCurrentFocus,
    setScope,
    getNextScope,
    traverseScope,
    scope,
  } = useControlPad(
    "TipModal",
    {
      up() {
        setCurrentFocus(focusManagerRef.current.getPrevious());
      },
      down() {
        setCurrentFocus(focusManagerRef.current.getNext());
      },
      left() {
        setCurrentFocus(focusManagerRef.current.getPrevious());
      },
      right() {
        setCurrentFocus(focusManagerRef.current.getNext());
      },
      confirm() {
        clickCurrentFocus();
      },
      cancel() {
        // find previous scope
        const nextScope = getNextScope();
        traverseScope(nextScope);
      },
    },
    show,
    {
      onActivate: () => {
        if (!isAnimatingRef.current) {
          setCurrentFocus(focusManagerRef.current.getNext());
        }
      },
    },
  );

  const focusManagerRef = useRef(
    new FocusAttributeManager(tipRef, getFocusContext()),
  );

  const timeoutRef = useRef();

  const handleClickOutsideTip = (event) => {
    const { target } = event;
    if (
      target.classList.contains("tip-modal") ||
      target.closest(".tip-modal")
    ) {
      hideTip();
    }
  };

  const handleTimeout = () => {
    hideTip({ hasTimedOut: true });
  };

  const handleEnterAnimationComplete = () => {
    setIsAnimating(false);

    setCurrentFocus(focusManagerRef.current.getNext());
  };

  useLayoutEffect(() => {
    if (clickToHide) {
      document.addEventListener("click", handleClickOutsideTip);
    }
    // set the focus context
    setTipFocusContext(getFocusContext());
    return () => {
      document.removeEventListener("click", handleClickOutsideTip);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (hideTimeout) {
      timeoutRef.current = setTimeout(handleTimeout, hideTimeout);
    }
    if (show) {
      if (onShow instanceof Function) {
        onShow();
      }
    } else {
      if (onClose instanceof Function) {
        onClose();
      }
    }
  }, [show]);

  return (
    <AnimatePresence custom={hasTimedOut}>
      {show && (
        <motion.div
          ref={tipRef}
          custom={hasTimedOut}
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          onAnimationComplete={handleEnterAnimationComplete}
          variants={{
            exit: (hasTimedOut) => {
              return {
                opacity: 0,
                y: "50%",
                transition: { duration: hasTimedOut ? 1 : 0 },
              };
            },
          }}
          exit="exit"
          transition={{ duration: 1 }}
          className="tip-modal"
          style={style}
          {...props}
        >
          <div className="tip-body">{content}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
