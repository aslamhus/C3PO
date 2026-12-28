import gsap from "gsap";

/**
 * Hide enumerated byte list and bring back transformed-byte which
 * has the player's first name first letter
 */
export const showFirstLetterByte = (ref, slide, sound) => {
  console.log("%cshow first letter byte", "color:red");
  const byteList = ref.current.querySelector(".transformed-byte.byte-list");
  const transformedByte = ref.current.querySelector(
    ".transformed-byte:not(.byte-list)",
  );

  const tl = gsap.timeline();
  //   tl.set(transformedByte.querySelector(".byte-title"), { opacity: 0 });
  tl.to(byteList, { opacity: 0 });
  tl.to(transformedByte, { opacity: 1, duration: 0.5 });

  return tl;
};
