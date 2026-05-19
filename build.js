const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');

const sourcePath = path.join(__dirname, 'public', 'script.js');
const outputDir = path.join(__dirname, 'public', 'dist');
const outputPath = path.join(outputDir, 'script.min.js');

const sourceCode = fs.readFileSync(sourcePath, 'utf-8');

const obfuscatedCode = JavaScriptObfuscator.obfuscate(sourceCode, {
  renameGlobals: true,
  identifierNamesGenerator: 'hexadecimal',
  stringArray: true,
  stringArrayEncoding: ['rc4'],
  stringArrayThreshold: 1,
  rotateStringArray: true,
  shuffleStringArray: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.75,
  deadCodeInjection: true,
  deadCodeInjectionThreshold: 0.4,
  compact: true,
  debugProtection: false,
  selfDefending: true,
  removeComments: true,
}).getObfuscatedCode();

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(outputPath, obfuscatedCode, 'utf-8');

console.log('Obfuscated bundle written to public/dist/script.min.js');