const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');

// navicon — navbar brand icon
fs.copyFileSync(
  'c:\\Users\\Abdul Aziz\\AppData\\Roaming\\Code\\User\\globalStorage\\github.copilot-chat\\copilot-cli-images\\1773389679785-3iujqqx2.png',
  path.join(publicDir, 'navicon.png')
);

// favicon
fs.copyFileSync(
  'c:\\Users\\Abdul Aziz\\AppData\\Roaming\\Code\\User\\globalStorage\\github.copilot-chat\\copilot-cli-images\\1773388221190-vlsh3sel.png',
  path.join(publicDir, 'favicon.png')
);

// Hero marquee product images
const heroImages = [
  ['1773397622256-krzr31si.png', 'hero-1.png'],
  ['1773397622255-5lby8oet.png', 'hero-2.png'],
  ['1773397622256-yj3wuwtu.png', 'hero-3.png'],
  ['1773397622256-m170mkqc.png', 'hero-4.png'],
  ['1773397622256-esqkzyhf.png', 'hero-5.png'],
  ['1773397622256-bltuvt6z.png', 'hero-6.png'],
  ['1773397622256-z7illgyf.png', 'hero-7.png'],
  ['1773397622256-fmabz67x.png', 'hero-8.png'],
  ['1773397622256-9091gqw9.png', 'hero-9.png'],
  ['1773397622256-3wrfp5nt.png', 'hero-10.png'],
  ['1773397622256-kri94qig.png', 'hero-11.png'],
  ['1773397622256-j0mu5tat.png', 'hero-12.png'],
  ['1773397622256-dczvjmu0.png', 'hero-13.png'],
  ['1773397622256-pzub80dm.png', 'hero-14.png'],
  ['1773397622256-m80834tg.png', 'hero-15.png'],
  ['1773397622256-xc9e08y1.png', 'hero-16.png'],
];

const cacheDir = 'c:\\Users\\Abdul Aziz\\AppData\\Roaming\\Code\\User\\globalStorage\\github.copilot-chat\\copilot-cli-images\\';

heroImages.forEach(([src, dest]) => {
  try {
    fs.copyFileSync(path.join(cacheDir, src), path.join(publicDir, dest));
    console.log('copied', dest);
  } catch (e) {
    console.warn('skipped', dest, e.message);
  }
});

console.log('done');
