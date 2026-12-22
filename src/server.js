const http = require("node:http");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const host = "localhost";
const port = Number(process.env.PORT) || 3000;
const publicDirectory = path.join(__dirname, "..", "public");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

function sendText(response, status, text) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(text);
}

const server = http.createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    sendText(response, 405, "Метод не підтримується");
    return;
  }

  let filePath;
  try {
    let pathname = decodeURIComponent(request.url.split("?")[0]);
    if (pathname.endsWith("/")) pathname += "index.html";
    filePath = path.join(publicDirectory, pathname);
  } catch {
    sendText(response, 400, "Неправильна адреса");
    return;
  }

  // Не віддавати файли за межами папки public
  if (!filePath.startsWith(publicDirectory + path.sep)) {
    sendText(response, 404, "Сторінку не знайдено");
    return;
  }

  try {
    const file = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(file);
  } catch (error) {
    if (["ENOENT", "EISDIR", "ENOTDIR", "ERR_INVALID_ARG_VALUE"].includes(error.code)) {
      sendText(response, 404, "Сторінку не знайдено");
      return;
    }
    console.error(`Не вдалося прочитати ${filePath}:`, error);
    sendText(response, 500, "Помилка сервера");
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Порт ${port} вже зайнятий. Закрийте інший сервер або задайте інший PORT.`);
  } else {
    console.error("Не вдалося запустити сервер:", error);
  }
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Портфоліо запущено: http://localhost:${port}`);
});
