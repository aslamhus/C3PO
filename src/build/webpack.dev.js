import path from "path";
import { merge } from "webpack-merge";
import common from "./webpack.common.js";
import * as url from "url";
const __dirname = url.fileURLToPath(new URL(".", import.meta.url));
import webpack from "webpack";
import BrowserSyncPlugin from "browser-sync-webpack-plugin";

export default merge(common, {
  mode: "development",
  devtool: "eval-source-map",
  output: {
    hotUpdateMainFilename: "hot/[runtime].[fullhash].hot-update.json",
    hotUpdateChunkFilename: "hot/[id].[fullhash].hot-update.js",
  },
  devServer: {
    devMiddleware: {
      publicPath: "auto",
      serverSideRender: false,
      writeToDisk: true,
    },
    static: {
      directory: path.join(__dirname, "../../dist"),
    },
    compress: true,

    open: true,
    liveReload: false,
    hot: true,
    host: "localhost",
    port: 9000,
  },
  plugins: [
    new webpack.DefinePlugin({
      ENV: JSON.stringify("development"),
    }),
    new BrowserSyncPlugin(
      {
        proxy: "http://localhost:8888",
        port: 3003,
        files: [
          {
            match: ["**/*.php"],
            fn: async function (event, file) {
              if (event === "change") {
                const bs = await import("browser-sync");
                bs.get("bs-webpack-plugin");
                bs.reload();
                console.log("****** browser sync reload", file);
                return;
              }
            },
          },
        ],
      },
      {
        reload: false,
      },
    ),
  ],
});
