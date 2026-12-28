import React, { useState, useEffect, useRef, useCallback } from "react";
import "./type-text.css";
import { useTypeText } from "./useTypeText";

/**
 * TypeText
 *
 * TypeText scans children for nodes with string values,
 * and types those strings at the specified speed.
 *
 * The parent node to search for string values must
 * have the className 'type-text-target'.
 *
 * @component
 */

const TypeText = ({
  show,
  children,
  onTypingStart,
  onTypingComplete,
  onBeforeType,
  typeSpeed: initialTypeSpeed = 0.05, // where 0 is fastest
}) => {
  const [typedText, _setTypedText] = useState("test");
  const [typeSpeed, _setTypeSpeed] = useState(initialTypeSpeed);
  const timeoutsRef = useRef([]);
  const typedTextRef = useRef(null);
  const charListRef = useRef();
  const openTagRef = useRef();
  const isTypingRef = useRef(false);
  const typeSpeedRef = useRef(initialTypeSpeed);

  const setTypeSpeed = (value) => {
    typeSpeedRef.current = value;
    _setTypeSpeed(value);
  };

  /**
   * The useTypeText hook is used to share the isTyping/isTypingComplete state
   * and to interrupt the typing animation.
   */
  const {
    state: { isTyping },
    setIsTyping,
    setIsTypingComplete,
  } = useTypeText();

  const setTypedText = (value) => {
    typedTextRef.current = value;
    _setTypedText(value);
  };

  const getTextNodes = (children) => {
    let textNodes = [];
    const recursiveNodeSearch = (children) => {
      const childArray = React.Children.toArray(children);
      if (Array.isArray(childArray)) {
        childArray.forEach((child, index) => {
          if (
            typeof child == "string" ||
            typeof child == "number" ||
            child.type == "span" ||
            child.type == "p"
          ) {
            textNodes.push(childArray[index]);
          } else {
            if (child?.props?.children) {
              recursiveNodeSearch(child.props.children);
            }
          }
        });
      }
    };
    recursiveNodeSearch(children);
    return textNodes;
  };

  const type = (char) => {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        setTypedText(
          <>
            {typedTextRef.current}
            {char}
          </>,
        );
        resolve();
      }, typeSpeedRef?.current * 1000);
      timeoutsRef.current.push(timeout);
    });
  };

  const getCharList = () => {
    charListRef.current = [];
    const textNodes = getTextNodes(children);
    for (let node of textNodes) {
      // is the node a primitive, i.e. string or number?
      if (typeof node == "number") node = node.toString();
      if (typeof node == "string") {
        for (let i = 0; i < node.length; i++) {
          const char = node[i];
          // await type(char);
          charListRef.current.push(char);
        }
      } else {
        // node is react component (object)
        // find text node within it.
        const text = node.props.children;
        // console.log("text node is react object", textNodes, node);
        if (
          typeof text != "string" &&
          typeof text != "number" &&
          typeof text != "object"
        ) {
          throw new Error(
            "Expected text node child to be of type string, but found: " +
              typeof text,
          );
        }
        const charNode = { node: node, children: [] };

        for (let i = 0; i < text.length; i++) {
          const char = text[i];
          charNode.children.push(char);
        }
        charListRef.current.push(charNode);
      }
    }
  };
  /**
   * Type out every text node of the received children
   */
  const beginTyping = async () => {
    // console.log("5. Begin typing", show);
    setIsTyping(true);
    getCharList();
    let index = 0;
    for (let char of charListRef.current) {
      if (char?.node) {
        const { node, children } = char;
        for (let i = 0; i < children.length; i++) {
          const clone = React.cloneElement(node, { children: children[i] });
          await type(clone);
        }
        closeTag(index);
      } else {
        await type(char);
      }
      index++;
    }

    return;
  };

  /**
   * Render the typed text without delay up until the closing tag index
   */
  const closeTag = (closeTagIndex) => {
    let newTypedText = [];
    let i = 0;
    for (let char of charListRef.current) {
      // stop when reaching the close tag position
      if (i > closeTagIndex) break;
      if (char?.children) {
        newTypedText.push(renderNode(char));
      } else {
        newTypedText.push(char);
      }
      i++;
    }
    setTypedText(<>{newTypedText.map((Char) => Char)}</>);
  };

  const renderNode = (char) =>
    React.cloneElement(char.node, { children: char.children.join("") });

  const handleTypingStart = () => {
    setIsTypingComplete(false);
    if (onTypingStart instanceof Function) {
      onTypingStart();
    }
  };

  const handleTypingComplete = () => {
    setIsTyping(false);
    setIsTypingComplete(true);
    if (onTypingComplete instanceof Function) {
      onTypingComplete();
    }
  };

  const flattenCharList = () => {
    let flat = [];
    charListRef.current.forEach((char) => {
      if (char?.children) {
        flat.push(renderNode(char));
      } else {
        flat.push(`${char}`);
      }
    });
    return flat;
  };

  const renderBaseText = (child) => {
    return flattenCharList().map((char) => char);
  };

  /**
   * Render type text
   *
   * Witness the convulted trick of maintaining the bounds of the target
   * text container... Clone the target to be typed and replace its children with
   * an invisible clone of its original children. We set its opacity to 0 so
   * it is inivisble but still retains its original position in the window,
   * thus making the speech bubble the appropriate size to contain the text.
   * Then, adjacent to the invisible clone, we add an absolute positioned
   * div which will contain the visible typed text.
   *
   * @returns {React.ReactElement}
   */
  const renderTypeText = () => {
    if (!typedTextRef.current) return;
    return React.Children.map(children, (child) => {
      if (child?.props.className.includes("type-text-target")) {
        const Clone = React.cloneElement(child, {
          style: { position: "relative" },
          ...child.props,
          children: (
            <>
              {/* Thee hidden base text */}
              <div style={{ opacity: 0 }}>{renderBaseText(child)}</div>
              {/* The visible bubble text */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  whiteSpace: "collapse",
                }}
              >
                {typedText}
              </div>
            </>
          ),
        });
        return Clone;
      }
      return child;
    });
  };

  useEffect(() => {
    if (show) {
      timeoutsRef.current = [];
      setTypedText(null);
      handleTypingStart();
      // if (onBeforeType instanceof Function) {
      //   onBeforeType();
      // }
      // console.log('begin typing');
      beginTyping().then(handleTypingComplete);
    } else {
      /**Clean up timeoutsRef.current */
      timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
    }
  }, [show]);

  useEffect(() => {
    isTypingRef.current = isTyping;
    if (isTyping == false) {
      // typing can be interrupted or cut short by setting isTyping to false
      setTypeSpeed(0);
    } else {
      setTypeSpeed(initialTypeSpeed);
    }
  }, [isTyping]);

  return <div>{show ? renderTypeText() : children}</div>;
};

export default TypeText;
