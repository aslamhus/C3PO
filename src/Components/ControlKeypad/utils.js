// export const findClosestKeyBelow = (key, allKeys) => {
//   const currentBounds = key.getBoundingClientRect();
//   let closest = {
//     el: null,
//     bounds: null,
//   };
//   // console.log("down", [currentEl, currentEl.getBoundingClientRect()]);
//   Array.from(allKeys).forEach((el) => {
//     const bounds = el.getBoundingClientRect();
//     const vDelta = bounds.top - currentBounds.bottom;
//     const hDelta = bounds.left - currentBounds.left;
//     // look for chars below
//     if (vDelta > 0) {
//       if (!closest.el) {
//         closest = { el, bounds };
//       } else if (vDelta <= closest.bounds.top - currentBounds.bottom) {
//         if (
//           Math.abs(hDelta) < Math.abs(closest.bounds.left - currentBounds.left)
//         ) {
//           closest = { el, bounds };
//         }
//       }
//     }
//   });
//   return closest?.el;
// };

export const findClosestKeyBelow = (key, allKeys) => {
  const currentBounds = key.getBoundingClientRect();
  // get vertical deltas
  const verticalDeltas = {};
  Array.from(allKeys).forEach((el) => {
    const bounds = el.getBoundingClientRect();
    let vDelta = currentBounds.bottom - bounds.top;
    if (vDelta > 0) return;
    vDelta = Math.abs(vDelta);
    if (
      bounds.top === currentBounds.top &&
      bounds.bottom == currentBounds.bottom
    ) {
      return;
    }
    if (!verticalDeltas[vDelta]) {
      verticalDeltas[vDelta] = [el];
    } else {
      verticalDeltas[vDelta].push(el);
    }
  });
  const closestVerticalRow =
    verticalDeltas[Math.min(...Object.keys(verticalDeltas))];
  console.log("closest vertical row", verticalDeltas);
  // get horizontal deltas
  if (!closestVerticalRow?.length) return;
  const horizontalDeltas = {};
  Array.from(closestVerticalRow).forEach((el) => {
    const bounds = el.getBoundingClientRect();

    const hDelta = Math.abs(bounds.left - currentBounds.left);
    if (!horizontalDeltas[hDelta]) {
      horizontalDeltas[hDelta] = [el];
    } else {
      horizontalDeltas[hDelta].push(el);
    }
  });
  const [closestKey] =
    horizontalDeltas[Math.min(...Object.keys(horizontalDeltas))];
  return closestKey;
};

// export const findClosestKeyAbove = (key, allKeys) => {
//   const currentBounds = key.getBoundingClientRect();
//   let closest = {
//     el: null,
//     bounds: null,
//   };
//   Array.from(allKeys).forEach((el) => {
//     const bounds = el.getBoundingClientRect();
//     const vDelta = currentBounds.top - bounds.bottom;
//     const hDelta = bounds.left - currentBounds.left;
//     // look for chars above
//     if (vDelta > 0) {
//       if (!closest.el) {
//         closest = { el, bounds };
//       } else {
//         if (vDelta <= currentBounds.top - closest.bounds.bottom) {
//           closest = { el, bounds };
//           if (
//             Math.abs(hDelta) <
//             Math.abs(closest.bounds.left - currentBounds.left)
//           ) {
//             closest = { el, bounds };
//           }
//         }
//       }
//     }
//   });
//   console.log("closest", closest.el);
//   return closest?.el;
// };

export const findClosestKeyAbove = (key, allKeys) => {
  const currentBounds = key.getBoundingClientRect();
  // get vertical deltas
  const verticalDeltas = {};
  Array.from(allKeys).forEach((el) => {
    const bounds = el.getBoundingClientRect();
    const vDelta = Math.abs(currentBounds.top - bounds.bottom);
    if (!verticalDeltas[vDelta]) {
      verticalDeltas[vDelta] = [el];
    } else {
      verticalDeltas[vDelta].push(el);
    }
  });
  const closestVerticalRow =
    verticalDeltas[Math.min(...Object.keys(verticalDeltas))];
  // get horizontal deltas
  const horizontalDeltas = {};
  Array.from(closestVerticalRow).forEach((el) => {
    const bounds = el.getBoundingClientRect();
    const hDelta = Math.abs(bounds.left - currentBounds.left);
    if (!horizontalDeltas[hDelta]) {
      horizontalDeltas[hDelta] = [el];
    } else {
      horizontalDeltas[hDelta].push(el);
    }
  });
  const [closestKey] =
    horizontalDeltas[Math.min(...Object.keys(horizontalDeltas))];
  return closestKey;
};
