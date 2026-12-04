const fs = require("fs");

const pics = fs.readdirSync("pics")
    .filter(file => file.toLowerCase().endsWith(".jpg"));

// Shuffle images randomly
pics.sort(() => Math.random() - 0.5);

const html = pics.map((file, i) =>
    `<img src="pics/${file}" onclick="openImage(${i})">`
).join("\n");

let page = fs.readFileSync("index.html", "utf8");

page = page.replace("<!-- IMAGES -->", html);

fs.writeFileSync("index.html", page);