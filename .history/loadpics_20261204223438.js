const fs = require("fs");

const list = folder => fs.readdirSync(folder)
    .filter(file => /\.(jpe?g|png)$/i.test(file))
    .map(file => `${folder}/${file}`);   // "abc.png" becomes "pics/abc.png"

const pics = [...list("pics"), ...list("tarot")];  // ... pours both lists into one

fs.writeFileSync("pics.js", `const pics = ${JSON.stringify(pics)};`);