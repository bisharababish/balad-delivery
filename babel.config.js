module.exports = function (api) {
    api.cache(true);
    return {
        presets: [
            ['babel-preset-expo', { jsxImportSource: 'react' }]
        ],
        plugins: [
            // Explicitly empty - no reanimated plugin
        ],
        overrides: [
            {
                exclude: /node_modules/,
                plugins: []
            }
        ]
    };
};