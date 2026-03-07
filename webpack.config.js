const CleanCSS = require('clean-css');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const InlineChunkHtmlPlugin = require('react-dev-utils/InlineChunkHtmlPlugin');
const path = require('path');
const { DefinePlugin } = require('webpack');

class InlineCompiledCssAsets {
  constructor(options) {
    this.options = options;
  }

  apply(compiler) {
    compiler.hooks.compilation.tap('InlineCssPlugin', (compilation) => {
      // Static Plugin interface |compilation |HOOK NAME | register listener
      HtmlWebpackPlugin.getHooks(compilation).beforeEmit.tapAsync(
        'InlineCssPlugin', // <-- Set a meaningful name here for stacktraces
        (data, cb) => {
          const cssAssets = Object.keys(compilation.assets).filter((asset) => asset.endsWith('.css'));
          cssAssets.forEach((cssAsset) => {
            const cssAssetSource = compilation.assets[cssAsset].source();
            const cssString = cssAssetSource.toString();
            const inlineCssContent = this.options.minify
              ? `<style>${new CleanCSS().minify(cssString).styles}</style>`
              : `<style>${cssString}</style>`;
            data.html += inlineCssContent;
          });
          cb(null, data);
        }
      );
    });
  }
}

module.exports = (env, argv) => ({
  mode: argv.mode === 'production' ? 'production' : 'development',

  // This is necessary because Figma's 'eval' works differently than normal eval
  devtool: argv.mode === 'production' ? false : 'inline-source-map',

  entry: {
    ui: './src/ui/index.tsx', // The entry point for your UI code
    main: './src/main/index.ts', // The entry point for your plugin code
  },

  module: {
    rules: [
      { 
        test: /\.tsx?$/,
        use: [
          {
            loader: 'ts-loader',
            options: {
              transpileOnly: env.transpileOnly === 'true' ? true : false,
            }
          },
        ],
        exclude: /node_modules/,
      },
      { test: /\.css$/, use: ['style-loader', { loader: 'css-loader' }], exclude: /node_modules/ },
      {
        test: /\@radix-ui\/themes\/styles\.css$/,
        use: [{ loader: 'file-loader', options: { name: '[name].[ext]' } }],
      },
      {
        test: /\.s[ac]ss$/i,
        use: [
          // Creates `style` nodes from JS strings
          'style-loader',
          // Translates CSS into CommonJS
          'css-loader',
          // Compiles Sass to CSS
          'sass-loader',
        ],
      },
      // Allows you to use "<%= require('./file.svg') %>" in your HTML code to get a data URI
      { test: /\.(png|jpg|gif|webp)$/, loader: 'url-loader' },
      {
        test: /\.svg$/i,
        issuer: /\.[jt]sx?$/,
        use: [
          {
            loader: '@svgr/webpack',
            options: {
              typescript: true,
              ext: 'tsx'
            }
          },
          'url-loader'
        ],
      },
    ],
  },

  // Webpack tries these extensions for you if you omit the extension like "import './file'"
  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js'],
  },

  output: {
    filename: '[name].js',
    path: path.resolve(__dirname, 'dist'), // Compile into a folder called "dist"
  },

  // Tells Webpack to generate "ui.html" and to inline "ui.ts" into it
  plugins: [
    new InlineCompiledCssAsets({
      options: {
        minify: true,
      },
    }),
    new HtmlWebpackPlugin({
      template: './src/ui/index.html',
      filename: 'ui.html',
      inject: true,
      chunks: ['ui'],
      cache: false,
      options: {
        collapseWhitespace: true,
      },
    }),
    new InlineChunkHtmlPlugin(HtmlWebpackPlugin, [/ui/]),
    new DefinePlugin({
      __HANDOFF_PLUGIN_VERSION__: JSON.stringify(require('./package.json').version),
      __HANDOFF_BASE_URL__: JSON.stringify(
        process.env.HANDOFF_BASE_URL || 'https://platform.handoff.com'
      ),
    }),
  ],
});
