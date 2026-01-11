const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    // Set context to root directory to easily resolve paths like 'src/resources'
    context: path.resolve(__dirname, './'), 
    entry: './src/js/Start.js', // Your main JavaScript file
    output: {
        filename: 'bundle.js', // The name of your bundled file
        path: __dirname
    },
    module: {
        rules: [
            {
                // Rule for ALL assets (Images, Sounds, etc.)
                // Use 'asset/inline' to force conversion to Base64 Data URI
                test: /\.(png|jpe?g|gif|svg|mp3|wav|ogg)$/i,
                type: 'asset/inline' 
            }
        ]
    },
    externals: {
        // Module name : Global variable name
        'pako': 'pako',
        'aesjs': 'aesjs',
        'sha1': 'sha1',
        'ASN1': 'ASN1',
        'bigint-mod-arith': 'bigint-mod-arith'
    },
    // Required to prevent Webpack from adding an extra global scope object
    // which can interfere with browser environments like this one.
    target: 'web',
    plugins: [
        new webpack.DefinePlugin({
            __WEBPACK_BUILD__: JSON.stringify(true), // Inject a global variable
            'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
        }),
        
        new HtmlWebpackPlugin({
          template: './src/bundle.html',
          filename: './game/bundle.html',
          inject: 'body',
        })

    ],
};