import path from "path";
import { merge } from "webpack-merge";
import common from "./webpack.common.js";
import * as url from "url";
const __dirname = url.fileURLToPath(new URL(".", import.meta.url));
import webpack from "webpack";

export default merge(common, {
  mode: "production",
  plugins: [
    new webpack.DefinePlugin({
      ENV: JSON.stringify("production"),
    }),
  ],
  // entry: {
  //   main: "./src/index.js",
  // },

  // plugins: [
  //   new HtmlWebpackPlugin({
  //     filename: "index.html",
  //     template: "./src/index.html",
  //   }),
  // ],
});
