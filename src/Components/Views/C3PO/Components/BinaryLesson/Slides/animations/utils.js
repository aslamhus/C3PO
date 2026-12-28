export const createTitle = (className, text) => {
  const title = document.createElement("div");
  title.className = className + "-title";
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  title.append(span);
  return title;
};

export const CUSTOM_EVENTS = {
  beforeNextSlide: "beforeNextSlide",
};

export const getGameControl = (ref) => {
  return ref.current.closest(".game-control");
};
