const path = require("path");

module.exports = {
  transpileDependencies: ["vuetify"],
  outputDir: "../wwwroot",
  runtimeCompiler: true,
  filenameHashing: true,
  configureWebpack: {
    optimization: {
      splitChunks: {
        chunks: "all",
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: "vendors",
            priority: 10,
            reuseExistingChunk: true,
          },
          vuetify: {
            test: /[\\/]node_modules[\\/]vuetify[\\/]/,
            name: "vuetify",
            priority: 20,
          },
          mdi: {
            test: /[\\/]@mdi[\\/]|[\\/]material-design-icons[\\/]/,
            name: "icons",
            priority: 30,
          },
        },
      },
    },
    performance: {
      maxEntrypointSize: 512000,
      maxAssetSize: 512000,
    },
  },
  css: {
    loaderOptions: {
      sass: {
        additionalData: `@import "~@/scss/main.sass"`,
      },
    },
  },
};
