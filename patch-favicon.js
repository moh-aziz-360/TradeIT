const fs = require('fs');
const path = require('path');
const publicDir = path.join(__dirname, 'public');

const imgData = fs.readFileSync(path.join(publicDir, 'favicon.png'));
const b64 = imgData.toString('base64');

// 1.5× zoom: render 96×96 image offset by -16 inside a 64×64 viewport
// This clips the transparent padding so the cart fills the browser tab
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <image href="data:image/png;base64,${b64}" x="-16" y="-16" width="96" height="96"/>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'favicon.svg'), svg);
console.log('favicon enlarged');
