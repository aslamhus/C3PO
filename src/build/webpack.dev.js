import path from "path";
import { merge } from "webpack-merge";
import common from "./webpack.common.js";
import * as url from "url";
const __dirname = url.fileURLToPath(new URL(".", import.meta.url));
import webpack from "webpack";

export default merge(common, {
  mode: "development",

  devtool: "eval-source-map",
  plugins: [
    new webpack.DefinePlugin({
      ENV: JSON.stringify("development"),
    }),
  ],
  devServer: {
    devMiddleware: {
      publicPath: "auto",
    },
    static: {
      directory: path.join(__dirname, "../../dist"),
    },
    open: ["/index.html"],
    compress: true,
    hot: true,
    port: 9000,
  },
});
