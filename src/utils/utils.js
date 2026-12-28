export const detectPwa = () => {
  // 1. Check standard display modes (Chrome, Edge, Firefox, modern Safari)
  const isStandaloneDisplay = [
    "standalone",
    "fullscreen",
    "minimal-ui",
    "window-controls-overlay",
  ].some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches);

  // 2. Fallback for iOS/iPadOS Safari
  const isIOSStandalone = window.navigator.standalone === true;

  // 3. Check for Android Trusted Web Activity (TWA / Play Store wrapper)
  const isAndroidTWA = document.referrer.startsWith("android-app://");

  return isStandaloneDisplay || isIOSStandalone || isAndroidTWA;
};

export const getRandomArrayElement = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

export const shuffleArray = (array) => {
  let currentIndex = array.length;

  // While there remain elements to shuffle...
  while (currentIndex != 0) {
    // Pick a remaining element...
    let randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex],
      array[currentIndex],
    ];
  }
  return array;
};

export const getRandomInteger = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;
