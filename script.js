const CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQGz0xm2rstvnTqle3mQ3NExeup6k7LLhJabgm6mqVlOAoL8VGgds3jbkgs4NluHMUTZ-CxqOrr5Agi/pub?output=csv";

let articles = [];

function parseCSV(text) {
const rows = [];
let row = [];
let cell = "";
let quoted = false;

for (let i = 0; i < text.length; i++) {
const c = text[i];

if (c === '"' && quoted && text[i + 1] === '"') {
cell += '"';
i++;
} else if (c === '"') {
quoted = !quoted;
} else if (c === "," && !quoted) {
row.push(cell);
cell = "";
} else if ((c === "\n" || c === "\r") && !quoted) {
if (c === "\r" && text[i + 1] === "\n") i++;
row.push(cell);
if (row.some(value => value.trim() !== "")) rows.push(row);
row = [];
cell = "";
} else {
cell += c;
}
}

row.push(cell);
if (row.some(value => value.trim() !== "")) rows.push(row);

return rows;
}

async function loadArticles() {
try {
const response = await fetch(CSV_URL);
if (!response.ok) throw new Error("読み込みに失敗しました");

const csv = await response.text();
const rows = parseCSV(csv);

articles = rows.slice(1)
.filter(row => row[0] && row[2])
.map(row => ({
title: row[0],
description: row[1] || "",
url: row[2]
}));

if (articles.length === 0) {
throw new Error("記事が登録されていません");
}

showRandomArticle();
} catch (error) {
console.error(error);
document.querySelector(".book h2").textContent = "記事を読み込めませんでした";
}
}

function showRandomArticle() {
const article = articles[Math.floor(Math.random() * articles.length)];

document.querySelector(".book h2").textContent = article.title;
document.querySelector(".book p:nth-of-type(2)").textContent = article.description;

let link = document.querySelector("#note-link");

if (!link) {
link = document.createElement("a");
link.id = "note-link";
link.textContent = "noteで読む";
document.querySelector(".book").appendChild(link);
}

link.href = article.url;
link.target = "_blank";
link.rel = "noopener noreferrer";
}

loadArticles();
