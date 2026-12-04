const fs = require("fs");

const pics = fs.readdirSync("pics")
    .filter(file => /\.(jpe?g|png)$/i.test(file));

fs.writeFileSync("pics.js", `const pics = ${JSON.stringify(pics)};`);