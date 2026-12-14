const CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQGz0xm2rstvnTqle3mQ3NExeup6k7LLhJabgm6mqVlOAoL8VGgds3jbkgs4NluHMUTZ-CxqOrr5Agi/pub?output=csv";

let articles = [];

function parseCSV(csv) {
const rows = [];
let row = [];
let value = "";
let insideQuotes = false;

for (let i = 0; i < csv.length; i++) {
const char = csv[i];
const next = csv[i + 1];

if (char === '"' && insideQuotes && next === '"') {
value += '"';
i++;
} else if (char === '"') {
insideQuotes = !insideQuotes;
} else if (char === "," && !insideQuotes) {
row.push(value.trim());
value = "";
} else if ((char === "\n" || char === "\r") && !insideQuotes) {
if (char === "\r" && next === "\n") i++;
row.push(value.trim());
if (row.some(cell => cell !== "")) rows.push(row);
row = [];
value = "";
} else {
value += char;
}
}

row.push(value.trim());
if (row.some(cell => cell !== "")) rows.push(row);

return rows;
}

async function loadArticles() {
try {
const response = await fetch(CSV_URL, { cache: "no-store" });

if (!response.ok) {
throw new Error("シートを読み込めません");
}

const csv = await response.text();
const rows = parseCSV(csv);

articles = rows.slice(1).map(columns => ({
title: columns[0],
noteUrl: columns[2],
amazonUrl: columns[3]
})).filter(article =>
article.title &&
(
article.noteUrl?.startsWith("https://") ||
article.amazonUrl?.startsWith("https://")
)
);

if (articles.length === 0) {
throw new Error("記事がありません");
}

showRandomArticle();

} catch (error) {
console.error(error);
document.querySelector("#article-title").textContent =
"記事を読み込めませんでした";
}
}

function showRandomArticle() {
if (articles.length === 0) return;

const article = articles[
Math.floor(Math.random() * articles.length)
];

document.querySelector("#article-title").textContent = article.title;

const noteLink = document.querySelector("#note-link");

if (article.noteUrl?.startsWith("https://")) {
noteLink.href = article.noteUrl;
noteLink.style.display = "inline-block";
} else {
noteLink.removeAttribute("href");
noteLink.style.display = "none";
}

const amazonLink = document.querySelector("#amazon-link");

if (article.amazonUrl?.startsWith("https://")) {
amazonLink.href = article.amazonUrl;
amazonLink.style.display = "inline-block";
} else {
amazonLink.removeAttribute("href");
amazonLink.style.display = "none";
}
}

loadArticles();

