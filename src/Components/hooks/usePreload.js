import { useEffect, useRef, useState } from "react";
import { TRACK_TYPES, useGameSound } from "./useGameSound/useGameSound";
import { wait } from "../../utils/global-game-actions";

const DEBUG = false;
const loadImage = (src) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve(src);
    };
    img.src = src;
  });
};

/**
 * @typedef {Object} PreloadAssets
 * @property {Array<string>} images
 * @property {Array<string} fx
 * @property {Array<string} music
 *
 * @typedef {Object} PreloadProps
 * @property {PreloadAssets} assets
 * @property {Function} onPreloadStart
 * @property {Function} onPreloadEnd
 *
 * @param {PreloadProps} props
 */
export default function usePreload({
  assets,
  onPreloadStart,
  onPreloadEnd,
  waitLength = 1,
}) {
  const hasPreloadedRef = useRef();
  const [isPreloading, setIsPreloading] = useState(false);
  const [hasPreloaded, _setHasPreloaded] = useState(false);
  const [itemsLoaded, _setItemsLoaded] = useState(0);
  const [loadProgress, setLoadProgress] = useState(0);
  const itemsLoadedRef = useRef(0);
  const setItemsLoaded = (value) => {
    _setItemsLoaded(value);
    itemsLoadedRef.current = value;
  };

  const [totalItems, setTotalItems] = useState(0);
  const setHasPreloaded = (value) => {
    _setHasPreloaded(value);
    hasPreloadedRef.current = value;
  };

  const handlePreload = (res) => {
    setHasPreloaded(true);
    if (onPreloadEnd instanceof Function) onPreloadEnd();
    setIsPreloading(false);
    setLoadProgress(100);
  };

  const { cueTrack } = useGameSound();

  const preload = async () => {
    setIsPreloading(true);

    const { images, fx, music } = assets || {};
    let promises = [];
    // LOAD IMAGES
    if (images.length) {
      for (let src of images) {
        promises.push(
          loadImage(src).then((src) => {
            DEBUG && console.log("image loaded", src);
            setItemsLoaded(itemsLoadedRef.current + 1);
            return src;
          }),
        );
      }
    }
    // LOAD SOUND FX
    if (fx.length) {
      for (let src of fx) {
        promises.push(
          cueTrack(src, TRACK_TYPES.FX).then(() => {
            DEBUG && console.log("fx loaded", src);
            setItemsLoaded(itemsLoadedRef.current + 1);
            return src;
          }),
        );
      }
    }
    // LOAD MUSIC
    if (music.length) {
      for (let src of music) {
        promises.push(
          cueTrack(src, TRACK_TYPES.MUSIC).then(() => {
            DEBUG && console.log("music loaded", src);
            setItemsLoaded(itemsLoadedRef.current + 1);
            return src;
          }),
        );
      }
    }
    setTotalItems(promises.length);
    if (onPreloadStart instanceof Function) onPreloadStart();
    const res = await Promise.all(promises);
    if (waitLength) {
      await wait(waitLength);
    }
    handlePreload(res);
    return res;
  };

  const getLoadProgress = () => {
    if (totalItems == 0 || itemsLoadedRef.current == 0) return 0;
    return Math.ceil((itemsLoadedRef.current / totalItems) * 100);
  };

  useEffect(() => {
    // console.log("item loaded", itemsLoadedRef, { progress: getLoadProgress() });
    setLoadProgress(getLoadProgress());
  }, [itemsLoadedRef.current]);

  // useEffect(() => {
  //   console.log("preload", { loadProgress, totalItems, itemsLoaded });
  // }, [loadProgress, totalItems, itemsLoaded]);

  return {
    preload,
    hasPreloadedRef,
    hasPreloaded,
    isPreloading,
    itemsLoaded,
    totalItems,
    loadProgress,
  };
}
