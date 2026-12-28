import path from "path";
import * as url from "url";
import HtmlWebpackPlugin from "html-webpack-plugin";
const __dirname = url.fileURLToPath(new URL(".", import.meta.url));
import webpack from "webpack";
import fs from "fs";

const getFiles = (targetDir, resultPath) => {
  // Returns relative paths for all files and folders inside `targetDir`
  const allItems = fs.readdirSync(targetDir, { recursive: true });
  // Filter directories and DS_Store files
  const allFiles = allItems
    .filter(
      (item) =>
        fs.statSync(path.join(targetDir, item)).isFile() &&
        !String(item).includes(".DS_Store"),
    )
    .map((item) => [resultPath, item].join(""));
  console.log("all files", allFiles);
  return allFiles;
};
export default {
  dotenv: true,
  name: "c3po",
  entry: {
    main: {
      import: "./src/index.js",
      filename: "./main.js",
      // filename: "./[hash].[name].js",
    },
    "service-worker": "./src/service-worker.js",
  },
  output: {
    path: path.resolve(__dirname, "../../dist"),
    hotUpdateMainFilename: ".hot/[runtime].[fullhash].hot-update.json",
    hotUpdateChunkFilename: ".hot/[id].[fullhash].hot-update.js",
    copy: [
      { from: ["./backend"], to: "./backend/" },
      { from: ["./src/.htaccess"], to: "./" },
      { from: ["./src/manifest.json", "./src/star-wars.ico"], to: "./" },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      favicon: "./src/star-wars.ico",
      filename: "index.html",
      template: "./src/index.html",
      chunks: ["main"],
    }),
    new webpack.DefinePlugin({
      BINARY_DECODER_CACHE_FILES: JSON.stringify([
        ...getFiles(path.resolve(__dirname, "../../images/"), "./images/"),
        ...getFiles(path.resolve(__dirname, "../../fonts/"), "./fonts/"),
      ]),
    }),
  ],
  module: {
    rules: [
      {
        test: /\.m?js/,
        resolve: {
          fullySpecified: false,
        },
      },

      { test: /\.m?js/, type: "javascript/auto" },

      {
        test: /\.?js$/,
        exclude: /(node_modules)/,
        loader: "babel-loader",
        options: {
          presets: [["@babel/preset-env"], ["@babel/preset-react"]],
          //   plugins: [['@babel/plugin-transform-runtime', { regenerator: true }]],
        },
      },
      {
        test: /\.svg$/,
        use: [
          {
            loader: "@svgr/webpack",
            options: {
              dimensions: false,
            },
          },
        ],
      },
      {
        test: /\.(scss|css)$/,
        use: [
          {
            loader: "style-loader",
          },
          {
            loader: "css-loader",
          },
          {
            loader: "postcss-loader",
            options: {
              postcssOptions: {
                plugins: () => [require("autoprefixer")],
              },
            },
          },
          {
            loader: "sass-loader",
            options: {
              api: "modern",
            },
          },
        ],
      },
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: "asset/resource",
        generator: {
          filename: "[path][name][ext]", // Outputs to dist/fonts/
        },
      },
      {
        test: /\.(png|jpe?g|gif|mp3)/,
        loader: "file-loader",
        options: {
          name: "[path][name].[ext]",
        },
      },
    ],
  },
  resolve: {
    alias: {
      "@images": path.resolve(__dirname, "../../images/"),
      "@sounds": path.resolve(__dirname, "../../sounds/"),
      "@styles": path.resolve(__dirname, "../styles/"),
      "@fonts": path.resolve(__dirname, "../../fonts/"),
      "@variables": path.resolve(__dirname, "../../src/variables.scss"),
      "@components": path.resolve(__dirname, "../../src/Components"),
      "@utils": path.resolve(__dirname, "../../src/utils"),
      "@config": path.resolve(__dirname, "../../src/config.js"),
    },
    extensions: [".js", ".scss", ".css"],
  },
};
