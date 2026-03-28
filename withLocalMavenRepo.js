const { withProjectBuildGradle } = require('@expo/config-plugins');

module.exports = function withLocalMavenRepo(config) {
  return withProjectBuildGradle(config, (config) => {
    const repo = `        maven { url new File(rootProject.projectDir, "../local_repo") }`;
    if (!config.modResults.contents.includes(repo)) {
      config.modResults.contents = config.modResults.contents.replace(
        /allprojects\s*\{\s*repositories\s*\{/,
        `allprojects {\n    repositories {\n${repo}`
      );
    }
    return config;
  });
};
