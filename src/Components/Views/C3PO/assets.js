// c3Po preload assets

import bodyPartImages from "../C3PO/Body/body-part-images";
import bodyPartImagesColor from "./Body/body-part-images-color";
import background from "@images/backgrounds/tatooine-background.png";
import midground from "@images/backgrounds/tatooine-midground.png";
import foreground from "@images/backgrounds/tatooine-foreground.png";
import bitZero from "@images/bit-0.png";
import bitOne from "@images/bit-1.png";
import c3poAndR2D2 from "@images/c3po-and-r2d2.png";
import { fx, music } from "../../hooks/useGameSound/useGameSound";
import favicon512 from "@images/star-wars-binary-decoder-favicon-512.png";
import favicon192 from "@images/star-wars-binary-decoder-favicon-192.png";

const assets = {
  images: [
    favicon512,
    favicon192,
    ...Object.values(bodyPartImages),
    ...Object.values(bodyPartImagesColor),

    background,
    midground,
    foreground,
    bitZero,
    bitOne,
  ],
  music: [...Object.values(music)],
  fx: [...Object.values(fx)],
  fonts: [
    // "https://fonts.googleapis.com/css2?family=Bangers&display=swap",
    // "https://fonts.googleapis.com/css2?family=VT323&display=swap",
    // "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;800&display=swap",
    // "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Share+Tech+Mono&family=VT323&display=swap",
    // "https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap",
    // "https://fonts.gstatic.com/s/bangers/v25/FeVQS0BTqb0h60ACH55Q2J5hm24.woff2",
    // "https://fonts.gstatic.com/s/orbitron/v35/yMJRMIlzdpvBhQQL_Qq7dy1biN15.woff2",
  ],
};
export default assets;
