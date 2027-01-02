// الملفات اللي تدخل اللعبة هي اللي بـ index.html، والأدوات تشتغل لحالها
const fs = require('fs'), path = require('path');
const game = [...fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').matchAll(/src="([\w.-]+\.js)|['"]([\w.-]+\.js)(?:\?[^'"]*)?['"]/g)].map(m => m[1] || m[2]);
module.exports = { entry: [...new Set(game)].filter(f => fs.existsSync(path.join(__dirname, f))).concat('tools/**/*.{js,mjs}', 'eslint.config.js'), project: ['*.js', 'tools/**/*.{js,mjs}'], ignoreDependencies: ['@gltf-transform/cli', 'spectorjs', 'three', 'fflate', '@fontsource/lalezar', '@fontsource/ibm-plex-sans-arabic'], ignoreUnresolved: ['.*'], exclude: ['binaries', 'unlisted', 'unresolved', 'exports', 'types'] };
