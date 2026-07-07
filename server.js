// Prosty serwer plikow statycznych - potrzebny do uruchomienia gry w przegladarce
// (przegladarki blokuja wczytywanie obrazkow modulami ES bezposrednio z dysku - protokol file://)
// Nie wymaga zadnych zewnetrznych paczek - dziala na czystym Node.js, wiec identycznie
// na Windowsie, Linuksie i macOS.

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;

// Mapowanie rozszerzen plikow na typy MIME
const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
    ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
    // Usuwamy query string i dekodujemy znaki specjalne z URL-a
    let reqPath = decodeURIComponent(req.url.split("?")[0]);
    if (reqPath === "/") reqPath = "/index.html";

    // Zabezpieczenie przed wyjsciem poza folder gry (np. "../../etc/passwd")
    const filePath = path.normalize(path.join(ROOT, reqPath));
    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end("Zabronione");
        return;
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("Nie znaleziono pliku: " + reqPath);
            return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log("Zaginiony Skarb Faraona (JS) dziala pod adresem:");
    console.log("  http://localhost:" + PORT);
    console.log("Otworz ten adres w przegladarce. Aby zatrzymac serwer, nacisnij Ctrl+C.");
});
