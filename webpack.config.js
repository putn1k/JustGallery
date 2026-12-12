const path = require('path');
const webpack = require('webpack');
const MiniCssExtractPlugin = require( "mini-css-extract-plugin" );

const LIB_NAME = 'JustGallery';
const PLUGIN_NAME = 'just-gallery';
const BANNER_TEXT = '@author putn1k\n' +
                    `@source https://github.com/putn1k/${LIB_NAME}\n` +
                    '@description Lightweight image gallery for vanilla JavaScript.\n' +
                    '@license ISC';

module.exports = {
  mode: 'production',
  entry: [
    './src/style/style.scss',
    `./src/js/class.js`
  ],
  output: {
    clean: true,
    filename: `./${PLUGIN_NAME}.min.js`,
    library: LIB_NAME,
    libraryTarget: 'umd',
    libraryExport: 'default',
    umdNamedDefine: true
  },
  devtool: false,
  plugins: [
    new MiniCssExtractPlugin( {
      filename: `./${PLUGIN_NAME}.min.css`,
    } ),
    new webpack.BannerPlugin({
      test: /\.js$/,
      banner: BANNER_TEXT
    })
  ],
  module: {
    rules: [ {
        test: /\.js$/,
        exclude: /(node_modules|bower_components)/,
        use: {
          loader: 'babel-loader',
        },
      },
      {
        test: /\.(sa|sc)ss$/,
        use: [
          MiniCssExtractPlugin.loader,
          'css-loader',
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  require('autoprefixer')
                ]
              }
            }
          },
          {
            loader: 'sass-loader',
            options: {
              sassOptions: {
                outputStyle: 'compressed',
                sourceMap: true
              }
            }
          }

        ],
      },
    ],
  },
};
