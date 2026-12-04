const fs = require("fs");

const pics = fs.readdirSync("pics")
    .filter(file => file.toLowerCase().endsWith(".jpeg"));

const html = pics.map(file =>
    `<img src="pics/${file}">`
).join("\n");

let page = fs.readFileSync("index.html", "utf8");

page = page.replace("<!-- IMAGES -->", html);

fs.writeFileSync("index.html", page);