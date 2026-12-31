const defaultsDeep = require('lodash.defaultsdeep');
const fs = require('fs');
const path = require('path');
const webpack = require('webpack');

// Plugins
const CopyWebpackPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// PostCss
const autoprefixer = require('autoprefixer');
const postcssVars = require('postcss-simple-vars');
const postcssImport = require('postcss-import');

const {APP_NAME} = require('./src/lib/brand');
const {version} = require('./package.json');
const {getOVSVersion} = require('./scripts/ovs');
const fullVersion = getOVSVersion(version);
const scratchParserPath = path.dirname(require.resolve('scratch-parser/package.json', {
    paths: [path.resolve(__dirname, '../scratch-vm')]
}));
const scratchParserUcs2Length = require.resolve('ajv/dist/runtime/ucs2length', {
    paths: [scratchParserPath]
});

const root = process.env.ROOT || '';
if (root.length > 0 && !root.endsWith('/')) {
    throw new Error('If ROOT is defined, it must have a trailing slash.');
}

const htmlWebpackPluginCommon = {
    root: root,
    meta: JSON.parse(process.env.EXTRA_META || '{}'),
    APP_NAME
};

// When this changes, the path for all JS files will change, bypassing any HTTP caches
const CACHE_EPOCH = 'pentapod';

const base = {
    stats: {
        moduleTrace: true,
        errorDetails: true
    },
    mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    devtool:
        process.env.SOURCEMAP ||
        (process.env.NODE_ENV === 'production' ?
            false :
            'cheap-module-source-map'),
    devServer: {
        static: false,
        host: '0.0.0.0',
        allowedHosts: 'all',
        client: {
            overlay: false
        },
        compress: true,
        port: process.env.PORT || 8601,
        headers: {
            // Enable SharedArrayBuffer
            // TODO: (OmniBlocks) Make this toggleable via service worker just in case people still want authenticated embedding
            'Document-Isolation-Policy': 'isolate-and-credentialless'
        },
        // allows ROUTING_STYLE=wildcard to work properly
        historyApiFallback: {
            rewrites: [
                {from: /^\/\d+\/?$/, to: '/index.html'},
                {from: /^\/\d+\/fullscreen\/?$/, to: '/fullscreen.html'},
                {from: /^\/\d+\/editor\/?$/, to: '/editor.html'},
                {from: /^\/\d+\/embed\/?$/, to: '/embed.html'},
                {from: /^\/addons\/?$/, to: '/addons.html'}
            ]
        },
        hot: true
    },
    output: {
        filename: (
            process.env.NODE_ENV === 'production' ? `js/${CACHE_EPOCH}/[name].[contenthash].js` : 'js/[name].js'
        ),
        chunkFilename: (
            process.env.NODE_ENV === 'production' ? `js/${CACHE_EPOCH}/[name].[contenthash].js` : 'js/[name].js'
        ),
        publicPath: root
    },
    performance: {
        hints: false
    },
    ignoreWarnings: [
        {
            module: /react-virtualized/,
            message: /bpfrpt_proptype_WindowScroller/
        }
    ],
    resolve: {
        symlinks: false,
        alias: {
            'text-encoding$': path.resolve(__dirname, 'src/lib/tw-text-encoder'),
            'ajv/dist/runtime/ucs2length$': scratchParserUcs2Length
        }
    },
    snapshot: {
        unmanagedPaths: [
            /[\\/]node_modules[\\/](@turbowarp[\\/])?scratch-/
        ]
    },
    module: {
        rules: [{
            test: /node_modules[\\/]select2[\\/]dist[\\/]js[\\/]select2\.js$/,
            parser: {
                amd: false
            }
        },
        {
            test: /\.jsx?$/,
            loader: 'babel-loader',
            include: [
                path.resolve(__dirname, 'src'),
                /node_modules[\\/]scratch-[^\\/]+[\\/]src/,
                /node_modules[\\/](htmlparser2|domhandler|domutils|dom-serializer|entities)[\\/]/,
                /node_modules[\\/]pify/,
                /node_modules[\\/]@vernier[\\/]godirect/
            ],
            options: {
                // Explicitly disable babelrc so we don't catch various config
                // in much lower dependencies.
                babelrc: false,
                overrides: [{
                    test: [
                        path.resolve(__dirname, 'src'),
                        /node_modules[\\/]scratch-paint[\\/]src/
                    ],
                    plugins: [
                        ['formatjs', {
                            onMsgExtracted: (filename, messages) => {
                                if (messages.length === 0) return;
                                const outputPath = path.join(
                                    __dirname, 'translations/messages', path.relative(__dirname, filename)
                                ).replace(/\.jsx?$/, '.json');
                                fs.mkdirSync(path.dirname(outputPath), {recursive: true});
                                fs.writeFileSync(outputPath, JSON.stringify(messages, null, 2));
                            }
                        }]
                    ]
                }],
                presets: [
                    '@babel/preset-env',
                    ['@babel/preset-react', {runtime: 'classic'}]
                ]
            }
        },
        {
            test: /\.m?js$/,
            include: path.resolve(__dirname, 'node_modules/song-editor'),
            resolve: {
                fullySpecified: false
            }
        },
        {
            test: /\.svg$/,
            resourceQuery: /recolor/,
            type: 'javascript/auto'
        },
        {
            test: /\.css$/,
            use: [{
                loader: 'style-loader'
            }, {
                loader: 'css-loader',
                options: {
                    modules: {
                        localIdentName: '[name]_[local]_[hash:base64:5]',
                        namedExport: false,
                        exportLocalsConvention: 'camelCase'
                    },
                    importLoaders: 1,
                    sourceMap: false
                }
            }, {
                loader: 'postcss-loader',
                options: {
                    postcssOptions: {
                        plugins: [
                            postcssImport,
                            postcssVars,
                            autoprefixer
                        ]
                    }
                }
            }]
        }]
    },
    plugins: [
        new webpack.ProvidePlugin({
            Buffer: ['buffer', 'Buffer']
        }),
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: 'node_modules/scratch-blocks/media',
                    to: 'static/blocks-media/default'
                },
                {
                    from: 'node_modules/scratch-blocks/media',
                    to: 'static/blocks-media/high-contrast'
                },
                {
                    from: 'src/lib/themes/blocks/high-contrast-media/blocks-media',
                    to: 'static/blocks-media/high-contrast',
                    force: true
                }
            ]
        })
    ]
};

if (!process.env.CI) {
    base.plugins.push(new webpack.ProgressPlugin());
    base.plugins.push(new webpack.HotModuleReplacementPlugin());
}

module.exports = [
    // to run editor examples
    defaultsDeep({}, base, {
        entry: {
            'editor': './src/playground/editor.jsx',
            'player': './src/playground/player.jsx',
            'fullscreen': './src/playground/fullscreen.jsx',
            'embed': './src/playground/embed.jsx',
            'addon-settings': './src/playground/addon-settings.jsx',
            'credits': './src/playground/credits/credits.jsx'
        },
        output: {
            path: path.resolve(__dirname, 'build'),
            clean: true
        },
        module: {
            rules: base.module.rules.concat([
                {
                    resourceQuery: /raw/,
                    type: 'asset/source'
                },
                {
                    test: /\.(svg|png|wav|mp3|gif|jpg|woff2|hex)$/,
                    resourceQuery: {not: [/recolor/]},
                    type: 'asset',
                    parser: {
                        dataUrlCondition: {
                            maxSize: 2048
                        }
                    },
                    generator: {
                        filename: 'static/assets/[contenthash][ext]'
                    }
                }
            ])
        },
        optimization: {
            splitChunks: {
                chunks: 'all',
                minChunks: 2,
                minSize: 50000,
                maxInitialRequests: 5
            }
        },
        plugins: base.plugins.concat([
            new webpack.DefinePlugin({
                'process.env.DEBUG': Boolean(process.env.DEBUG),
                'process.env.ENABLE_SERVICE_WORKER': JSON.stringify(
                    process.env.ENABLE_SERVICE_WORKER || ''
                ),
                'process.env.ROOT': JSON.stringify(root),
                'process.env.ROUTING_STYLE': JSON.stringify(
                    process.env.ROUTING_STYLE || 'filehash'
                ),
                'process.env.APP_VERSION': JSON.stringify(version || ''),
                'process.env.FULL_VERSION': JSON.stringify(fullVersion || '')
            }),
            new HtmlWebpackPlugin({
                chunks: ['editor'],
                template: 'src/playground/index.ejs',
                filename: 'editor.html',
                title: `${APP_NAME} - The Ultimate MultiLanguage IDE | Editor`,
                isEditor: true,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['player'],
                template: 'src/playground/index.ejs',
                filename: 'index.html',
                title: `${APP_NAME} - The Ultimate MultiLanguage IDE`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['fullscreen'],
                template: 'src/playground/index.ejs',
                filename: 'fullscreen.html',
                title: `${APP_NAME} - The Ultimate MultiLanguage IDE`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['embed'],
                template: 'src/playground/embed.ejs',
                filename: 'embed.html',
                title: `Embedded Project - ${APP_NAME}`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['addon-settings'],
                template: 'src/playground/simple.ejs',
                filename: 'addons.html',
                title: `Addon Settings - ${APP_NAME}`,
                ...htmlWebpackPluginCommon
            }),
            new HtmlWebpackPlugin({
                chunks: ['credits'],
                template: 'src/playground/simple.ejs',
                filename: 'credits.html',
                title: `${APP_NAME} - Credits`,
                ...htmlWebpackPluginCommon
            }),
            new CopyWebpackPlugin({
                patterns: [
                    {
                        from: 'static',
                        to: ''
                    },
                    {
                        /* OB:
                        not a webpack plugin, but the logic for copying files is already
                        here, so might as well use this to copy extensions from monorepo

                        */
                        from: '../extensions/build',
                        to: 'extensions'
                    },
                    {
                        from: '../extensions/build-l10n',
                        to: 'extensions'
                    }
                ]
            }),
            new CopyWebpackPlugin({
                patterns: [
                    {
                        from: 'extensions/**',
                        to: 'static',
                        context: 'src/examples'
                    }
                ]
            })
        ])
    })
];
