import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { getByteDataFromMessage } from "../utils";

export default function useBytesMounted({ message, hidden, onDisplayBytes }) {
  const [bytesReady, setBytesReady] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [bytesDisplayed, setBytesDisplayed] = useState(false);
  const bytesMountCountRef = useRef({});

  const onByteMount = (char, index) => {
    if (!message.length) return;
    if (char.length == 1) {
      bytesMountCountRef.current[index] = char;
    } else {
      const chars = char.split("");
      chars.forEach((c, i) => {
        bytesMountCountRef.current[`${index}-${c}-${i}`] = c;
      });
    }
    // console.log("byte mount", bytesMountCountRef.current, message.length);
    if (Object.keys(bytesMountCountRef.current).length == message.length) {
      setBytesReady(true);
    }
  };

  useEffect(() => {
    if (!message) return;
    bytesMountCountRef.current = {};
    setBytesReady(false);
  }, [message]);

  useLayoutEffect(() => {
    // if (bytesReady)
    if (bytesReady && message && !hidden && !bytesDisplayed) {
      if (onDisplayBytes instanceof Function) {
        onDisplayBytes();
      }
      if (!isMounted) setIsMounted(true);
    }
  }, [bytesReady, message, hidden]);

  return {
    onByteMount,
    bytesReady,
    bytesDisplayed,
    setBytesDisplayed,
    isMounted,
  };
}
