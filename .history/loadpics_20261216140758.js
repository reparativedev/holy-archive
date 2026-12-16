const fs = require("fs");

// folder name in path
const list = folder => fs.readdirSync(folder)
    .filter(file => /\.(jpe?g|png)$/i.test(file))
    .map(file => `${folder}/${file}`);

const pics = [...list("pics")];

fs.writeFileSync("pics.js", `const pics = ${JSON.stringify(pics)};`);