const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
// const CopyWebpackPlugin = require('copy-webpack-plugin');
// const CleanWebpackPlugin = require('clean-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
// const OptimizeCssAssetsPlugin = require('optimize-css-assets-webpack-plugin');
const autoprefixer = require('autoprefixer');

// const capitalizeFirstLetter = string => string.charAt(0).toUpperCase() + string.slice(1);


module.exports = (env) => {
  const config = {
    entry: {
      sfirPlayer: env.production ? './src/app.jsx' : './src/dev-entry.jsx',
    },
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: env.production ? '[name].[chunkhash].js' : '[name].js',
      chunkFilename: env.production ? '[name].[chunkhash].js' : '[name].js',
      publicPath: '/',
      library: {
        name: '[name]',
        type: 'umd',
        export: 'default',
      },
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          loader: 'babel-loader',
          options: {
            plugins: ['lodash'],
          },
        },
        {
          test: /\.(sa|sc|c)ss$/,
          use: [
            !env.production ? 'style-loader' : MiniCssExtractPlugin.loader,
            {
              loader: 'css-loader',
              options: {},
            },
            {
              loader: 'postcss-loader',
              options: {
                postcssOptions: {
                  plugins: [
                    autoprefixer,
                  ],
                },
              },
            },
            {
              loader: 'sass-loader',
              options: {},
            },
          ],
        },
        {
          test: /\.(jpe?g|png|gif)$/i,
          type: 'asset',
          parser: {
            dataUrlCondition: {
              maxSize: 8192,
            },
          },
        },
        {
          test: /\.(woff(2)?|ttf|eot|svg)(\?v=[0-9]\.[0-9]\.[0-9])?$/,
          type: 'asset/resource',
          generator: {
            filename: 'fonts/[name][ext]',
          },
        },
      ],
    },
    resolve: {
      extensions: ['.js', '.json', '.jsx', '.css', '.scss'],
    },
    plugins: [],
    target: 'web',
  };
  if (env.production) {
    config.mode = 'production';
    config.plugins.push(new MiniCssExtractPlugin({
      filename: '[name].[contenthash].css',
    }));
  } else {
    config.mode = 'development';
    config.devServer = {
      static: {
        directory: path.join(__dirname, './'),
        watch: {
          ignored: [
            /node_modules/,
            /screenshots/,
            /README\.md/,
            /\.git/,
            /\.gemini/,
          ],
        },
      },
      port: 9001,
      hot: true,
      host: '0.0.0.0',
      allowedHosts: 'all',
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      watchFiles: {
        paths: ['src/**/*'],
        options: {
          usePolling: false,
        },
      },
    };
    config.devtool = 'eval-cheap-module-source-map';
    config.plugins.push(new HtmlWebpackPlugin({
      template: path.join(__dirname, 'src', 'index-dev.ejs'),
      hash: true,
      filename: 'index.html',
      favicon: path.join(__dirname, 'src', 'favicon.png'),
    }));
  }
  return config;
};
