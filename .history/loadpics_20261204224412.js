const fs = require("fs");

// every image in a folder, with the folder name kept in the path
const list = folder => fs.readdirSync(folder)
    .filter(file => /\.(jpe?g|png)$/i.test(file))
    .map(file => `${folder}/${file}`);

const pics = [...list("pics"), ...list("tarot")];

fs.writeFileSync("pics.js", `const pics = ${JSON.stringify(pics)};`);