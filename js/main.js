// Glowny plik gry - tutaj jest petla gry i zarzadzanie stanami
// Odpowiednik main.lua z wersji LOVE2D, przepisany na HTML5 Canvas + JavaScript

import { CONFIG } from "./config.js";
import { Assets, loadAssets } from "./assets.js";
import { Player } from "./player.js";
import { Enemy } from "./enemy.js";
import { levels } from "./levels.js";
import { onKeyPressed } from "./input.js";

// TILE to rozmiar jednego kafelka w pikselach
// MENU_W i MENU_H to wymiary canvasu w menu
const TILE = 32;
const MENU_W = 1024, MENU_H = 683;

// Canvas i kontekst rysowania - odpowiednik "okna" z LOVE2D
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Zmienne przechowujace stan gry - ile zyc ma gracz
const state = { lives: 3 };
const LIVES_START = 3;

// Indeks aktualnego poziomu, obiekt poziomu i jego wysokosc w pikselach
let currentLevelIndex = 0;
let level = null;
let level_pixel_height = 0;

// Obiekty w grze: gracz, lista wrogow, platformy, kolce, flaga
// Liczniki wrogow: ogolem i zabitych
let player = null;
let enemies = [];
let solids = [];
let spikes = [];
let flag = null;
let totalEnemies = 0;
let killedEnemies = 0;

// gameState mowi w ktorym trybie jestesmy (menu, gra, itp.)
// stateTimer sluzy do odmierzania czasu w niektorych stanach
let gameState = "menu";
let stateTimer = 0;

// Czcionki uzywane w roznych miejscach gry (w Canvas to po prostu stringi z ctx.font)
const fontTitle = "bold 34px Georgia, serif";
const fontButton = "bold 20px Georgia, serif";
const fontHud = "14px Georgia, serif";
const fontBig = "bold 28px Georgia, serif";
const fontSmall = "15px Georgia, serif";

// Pozycja kursora myszy do obslugi przyciskow
let mouseX = 0, mouseY = 0;

// Funkcja sprawdzajaca czy dwa prostokaty sie nakladaja (kolizja)
// ax,ay - lewy gorny rog pierwszego, aw,ah - jego wymiary
// bx,by - lewy gorny rog drugiego, bw,bh - jego wymiary
function aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// Sprawdza czy punkt (px,py) jest wewnatrz prostokata (x,y,w,h)
// Uzywane do wykrywania czy mysz jest nad przyciskiem
function pointInRect(px, py, x, y, w, h) {
    return px >= x && px <= x + w && py >= y && py <= y + h;
}

// Rysuje zaokraglony prostokat - malutki polyfill na wypadek starszych przegladarek
function roundedRect(x, y, w, h, r) {
    if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        return;
    }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

// Rysuje przycisk na ekranie
// x,y,w,h - pozycja i wymiary, label - tekst, hovered - czy mysz jest nad nim
// hovered zmienia kolor przycisku na jasniejszy
function drawButton(x, y, w, h, label, hovered) {
    if (hovered) {
        ctx.fillStyle = "rgba(217,166,51,0.6)";
    } else {
        ctx.fillStyle = "rgba(140,97,36,0.5)";
    }
    roundedRect(x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(242,217,140,0.7)";
    roundedRect(x, y, w, h, 8);
    ctx.stroke();

    ctx.font = fontButton;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = hovered ? "rgba(38,20,5,1)" : "rgba(250,237,199,1)";
    ctx.fillText(label, x + w / 2, y + h / 2);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
}

// Zwraca liste przyciskow ktore powinny byc widoczne w danym stanie gry
// Pozycje sa przeliczane co klatke bo zaleza od rozmiaru canvasu
function getButtons() {
    const w = canvas.width, h = canvas.height;
    const btns = [];
    // W menu sa przyciski GRAJ i STEROWANIE
    if (gameState === "menu") {
        const bw = 260, bh = 56;
        const bx = 180;
        const by = h * 0.55;
        btns.push({ id: "play", x: bx, y: by, w: bw, h: bh, label: "GRAJ" });
        btns.push({ id: "controls", x: bx, y: by + bh + 18, w: bw, h: bh, label: "STEROWANIE" });
    // W ekranie sterowania tez sa te same przyciski
    } else if (gameState === "controls") {
        const bw = 260, bh = 56;
        const bx = 180;
        const by = h * 0.55;
        btns.push({ id: "play", x: bx, y: by, w: bw, h: bh, label: "GRAJ" });
        btns.push({ id: "controls", x: bx, y: by + bh + 18, w: bw, h: bh, label: "STEROWANIE" });
    // Po przegranej lub wygranej sa przyciski restart i menu
    } else if (gameState === "gameover" || gameState === "win") {
        const bw = 240, bh = 52;
        const bx = w / 2 - bw / 2;
        btns.push({ id: "restart", x: bx, y: h / 2 + 40, w: bw, h: bh, label: "ZAGRAJ PONOWNIE" });
        btns.push({ id: "menu", x: bx, y: h / 2 + 40 + bh + 14, w: bw, h: bh, label: "MENU GLOWNE" });
    }
    return btns;
}

// Ustawia rozmiar canvasu (odpowiednik love.window.setMode)
function setWindowMode(w, h) {
    canvas.width = w;
    canvas.height = h;
    // Wylaczamy wygladzanie - styl pixel-art, jak filtr "nearest" w LOVE2D
    ctx.imageSmoothingEnabled = false;
}

// Przelacza gre w tryb menu i ustawia rozmiar canvasu
function showMenu() {
    gameState = "menu";
    setWindowMode(MENU_W, MENU_H);
}

// Wczytuje poziom o podanym indeksie i parsuje mape znakowa
// Tworzy platformy, kolce, wrogow i flage na podstawie znakow w mapie
function loadLevel(index) {
    level = levels[index];
    solids = [];
    spikes = [];
    enemies = [];
    flag = null;
    totalEnemies = 0;
    killedEnemies = 0;

    // Pobieramy wymiary poziomu z mapy
    const rows = level.rows;
    const height = rows.length;
    const width = rows[0].length;
    level_pixel_height = height * TILE;

    // Ustawiamy canvas na rozmiar poziomu
    setWindowMode(width * TILE, height * TILE);

    let playerX = 0, playerY = 0;

    // Przechodzimy przez kazdy znak w mapie i tworzymy odpowiednie obiekty
    for (let r = 0; r < height; r++) {
        const rowStr = rows[r];
        for (let c = 0; c < width; c++) {
            const ch = rowStr[c];
            const px = c * TILE;
            const py = r * TILE;
            // # to platforma (ziemia)
            if (ch === "#") {
                solids.push({ x: px, y: py, w: TILE, h: TILE });
            // ^ to kolce (smierc)
            } else if (ch === "^") {
                spikes.push({ x: px, y: py + TILE * 0.4, w: TILE, h: TILE * 0.6 });
            // P to pozycja startowa gracza
            } else if (ch === "P") {
                playerX = px;
                playerY = py + TILE - 28;
            // E to wrog (mumia)
            } else if (ch === "E") {
                // Sprawdzamy czy wrog stoi na podlozu
                let groundY = py + TILE;
                let hasGround = false;
                if (r < height - 1) {
                    const below = rows[r + 1][c];
                    if (below === "#") {
                        hasGround = true;
                    }
                }

                // Jesli nie ma podloza bezposrednio pod nim, szukamy nizej
                if (!hasGround) {
                    for (let rr = r + 1; rr < height; rr++) {
                        const rowBelow = rows[rr][c];
                        if (rowBelow === "#") {
                            groundY = rr * TILE;
                            hasGround = true;
                            break;
                        }
                    }
                }

                // Jesli znalezlismy podloze, tworzymy wroga
                if (hasGround) {
                    const eh = 24;
                    // Zasieg patrolu wroga na platformie
                    let minx = Math.max(0, px - TILE);
                    let maxx = Math.min((width - 1) * TILE, px + TILE * 2);

                    // Znajdujemy krawedzie platformy zeby wrog nie spadl
                    if (r < height - 1) {
                        const groundRow = rows[r + 1];
                        if (groundRow) {
                            let left = c;
                            while (left > 0 && groundRow[left - 1] === "#") {
                                left = left - 1;
                            }
                            let right = c;
                            while (right < width - 1 && groundRow[right + 1] === "#") {
                                right = right + 1;
                            }
                            minx = left * TILE;
                            maxx = right * TILE + TILE - 22;
                        }
                    }

                    enemies.push(new Enemy(px, groundY - eh, minx, maxx));
                    totalEnemies = totalEnemies + 1;
                }
            // F to flaga (meta poziomu)
            } else if (ch === "F") {
                // Sprawdzamy czy pod flaga jest podloze
                let hasGround = false;
                if (r < height - 1) {
                    const below = rows[r + 1][c];
                    if (below === "#") {
                        hasGround = true;
                    }
                }
                if (hasGround) {
                    flag = { x: px, y: py, w: TILE, h: TILE };
                } else {
                    // Jesli flaga jest w powietrzu, szukamy podloza ponizej
                    let groundY = py;
                    for (let rr = r + 1; rr < height; rr++) {
                        const rowBelow = rows[rr][c];
                        if (rowBelow === "#") {
                            groundY = rr * TILE;
                            break;
                        }
                    }
                    flag = { x: px, y: groundY - TILE, w: TILE, h: TILE };
                }
            }
        }
    }

    // Tworzymy gracza na pozycji startowej
    player = new Player(playerX, playerY);

    gameState = "playing";
    stateTimer = 0;
}

// Resetuje gre od poczatku - wraca do poziomu 1 i przywraca zycia
function resetGame() {
    currentLevelIndex = 0;
    state.lives = LIVES_START;
    loadLevel(currentLevelIndex);
}

// Zabija gracza - odejmuje zycie i konczy gre albo resetuje poziom
// Jesli gracz ma niesmiertelnosc (invuln), to nie ginie
function killPlayer() {
    if (player.invuln > 0) return;
    state.lives = state.lives - 1;
    if (state.lives <= 0) {
        gameState = "gameover";
        stateTimer = 0;
    } else {
        loadLevel(currentLevelIndex);
    }
}

// Wykonuje akcje przycisku na podstawie jego id
function activateButton(id) {
    if (id === "play") {
        resetGame();
    } else if (id === "controls") {
        gameState = "controls";
    } else if (id === "back") {
        showMenu();
    } else if (id === "restart") {
        resetGame();
    } else if (id === "menu") {
        showMenu();
    }
}

// Obsluga klawiatury - rozne klawisze w zaleznosci od stanu gry
// (odpowiednik love.keypressed(key) - wywolywane raz przy wcisnieciu)
onKeyPressed((key) => {
    if (gameState === "menu") {
        // Enter/spacja zaczyna gre, C pokazuje sterowanie
        if (key === "return" || key === "space") {
            resetGame();
        } else if (key === "c") {
            gameState = "controls";
        }
    } else if (gameState === "controls") {
        // Escape wraca do menu
        if (key === "escape" || key === "return" || key === "backspace") {
            showMenu();
        }
    } else if (gameState === "playing") {
        // Spacja skacze, J atakuje, R restartuje poziom, ESC do menu
        if (key === "space") {
            player.jump();
        } else if (key === "j") {
            player.startAttack();
        } else if (key === "r") {
            loadLevel(currentLevelIndex);
        } else if (key === "escape") {
            showMenu();
        }
    } else if (gameState === "gameover" || gameState === "win") {
        // R lub Enter restartuje gre, ESC do menu
        if (key === "r" || key === "return") {
            resetGame();
        } else if (key === "escape") {
            showMenu();
        }
    }
});

// Aktualizuje pozycje myszy gdy sie porusza
canvas.addEventListener("mousemove", (e) => {
    mouseX = e.offsetX;
    mouseY = e.offsetY;
});

// Obsluga klikniecia mysza - sprawdza czy kliknieto w przycisk
canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return; // tylko lewy przycisk myszy
    mouseX = e.offsetX;
    mouseY = e.offsetY;
    for (const b of getButtons()) {
        if (pointInRect(mouseX, mouseY, b.x, b.y, b.w, b.h)) {
            activateButton(b.id);
            return;
        }
    }
});

// Rysuje tlo poziomu - skaluje obrazek do rozmiaru canvasu
function drawBackground() {
    const w = canvas.width, h = canvas.height;
    const img = level && Assets.backgrounds[level.bg];
    if (img) {
        ctx.drawImage(img, 0, 0, w, h);
    } else {
        // Jesli nie ma tla, rysujemy ciemne tlo
        ctx.fillStyle = "rgba(26,26,38,1)";
        ctx.fillRect(0, 0, w, h);
    }
}

// Rysuje wszystkie platformy (ziemie) uzywajac tekstury
function drawSolids() {
    const img = Assets.ground;
    for (const s of solids) {
        ctx.drawImage(img, s.x, s.y, TILE, TILE);
    }
}

// Rysuje wszystkie kolce - skaluje wysokosc do rozmiaru kolca
function drawSpikes() {
    const img = Assets.spikes;
    for (const sp of spikes) {
        ctx.drawImage(img, sp.x, sp.y, TILE, sp.h);
    }
}

// Rysuje flage (mete) na jej pozycji
function drawFlag() {
    if (!flag) return;
    const img = Assets.flag;
    const iw = img.width, ih = img.height;
    const scale = flag.h / ih;
    const dw = iw * scale;
    ctx.drawImage(img, flag.x + flag.w / 2 - dw / 2, flag.y + flag.h - ih * scale, dw, ih * scale);
}

// Rysuje HUD (interfejs) - nazwa poziomu, zycia, wrogowie
// Rozmieszczone w rogach ekranu w malych prostokatach
function drawHUD() {
    const w = canvas.width, h = canvas.height;
    ctx.font = fontHud;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    // Nazwa poziomu w lewym rogu
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    roundedRect(8, 8, 240, 24, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,1)";
    ctx.fillText(level.name, 16, 25);

    // Zycia w prawym rogu
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    roundedRect(w - 120, 8, 100, 24, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,1)";
    ctx.fillText("Zycia: " + state.lives, w - 110, 25);

    // Wrogowie w lewym dolnym rogu
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    roundedRect(8, h - 32, 160, 24, 4);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,1)";
    ctx.fillText("Wrogowie: " + killedEnemies + "/" + totalEnemies, 16, h - 14);
}

// Rysuje menu glowne - tlo i przyciski
function drawMenu() {
    const w = canvas.width, h = canvas.height;
    const img = Assets.menuBg;
    ctx.drawImage(img, 0, 0, w, h);

    for (const b of getButtons()) {
        const hovered = pointInRect(mouseX, mouseY, b.x, b.y, b.w, b.h);
        drawButton(b.x, b.y, b.w, b.h, b.label, hovered);
    }
}

// Rysuje ekran sterowania - tlo, instrukcje i przyciski
// Panel z instrukcjami jest po prawej stronie
function drawControls() {
    const w = canvas.width, h = canvas.height;
    const img = Assets.menuBg;
    ctx.drawImage(img, 0, 0, w, h);

    const panelW = Math.min(380, w * 0.35);
    const panelH = Math.min(480, h * 0.8);
    const px = w - panelW - 40;
    const py = h / 2 - panelH / 2;

    ctx.font = fontBig;
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(77,38,13,1)";
    ctx.fillText("STEROWANIE", px + panelW / 2, py + 24 + 20);

    ctx.font = fontSmall;
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(51,31,15,1)";
    const lines = [
        "  A / D  lub  strzalki   -  ruch",
        "  SPACJA                    -  skok",
        "  J                             -  atak",
        "  R                            -  restart",
        "  ESC                        -  menu",
        "",
        "  Zasady:",
        "  • 3 zycia",
        "  • Unikaj kolcow i wrogow",
        "  • Dotknij flagi",
    ];
    let ly = py + 70;
    for (const line of lines) {
        ctx.fillText(line, px + 25, ly + 15);
        ly = ly + 24;
    }

    for (const b of getButtons()) {
        const hovered = pointInRect(mouseX, mouseY, b.x, b.y, b.w, b.h);
        drawButton(b.x, b.y, b.w, b.h, b.label, hovered);
    }
}

// Rysuje komunikat nakladki (gameover/win) - ciemne tlo, tekst i przyciski
function drawOverlayMessage(title, subtitle, color) {
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(0, 0, w, h);

    ctx.font = fontBig;
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(title, w / 2, h / 2 - 60 + 28);

    if (subtitle) {
        ctx.font = fontSmall;
        ctx.fillStyle = "rgba(242,237,224,1)";
        ctx.fillText(subtitle, w / 2, h / 2 - 14 + 15);
    }

    for (const b of getButtons()) {
        const hovered = pointInRect(mouseX, mouseY, b.x, b.y, b.w, b.h);
        drawButton(b.x, b.y, b.w, b.h, b.label, hovered);
    }
}

// Glowna funkcja rysowania - wywolywana co klatke
// Rysuje odpowiednie elementy w zaleznosci od stanu gry
function draw() {
    if (gameState === "menu") {
        drawMenu();
        return;
    } else if (gameState === "controls") {
        drawControls();
        return;
    }

    // Podczas gry rysujemy wszystko po kolei
    drawBackground();
    drawSolids();
    drawSpikes();
    drawFlag();
    for (const e of enemies) e.draw(ctx);
    player.draw(ctx);
    drawHUD();

    // Komunikaty specjalne w zaleznosci od stanu
    if (gameState === "levelclear") {
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = fontBig;
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(255,255,153,1)";
        ctx.fillText("Poziom ukonczony!", canvas.width / 2, canvas.height / 2 - 16 + 14);
    } else if (gameState === "gameover") {
        drawOverlayMessage("KONIEC GRY", "Nacisnij R aby zaczac od nowa", "rgba(255,77,77,1)");
    } else if (gameState === "win") {
        drawOverlayMessage("Gratulacje! Zdobyles skarb faraona!", "Nacisnij R aby zagrac ponownie", "rgba(255,230,77,1)");
    }
}

// Glowna petla aktualizacji gry - wywolywana co klatke
// dt to czas od ostatniej klatki w sekundach
function update(dt) {
    // W menu i sterowaniu nic wiecej nie trzeba aktualizowac (mysz sledzona jest zdarzeniami)
    if (gameState === "menu" || gameState === "controls") {
        return;
    }

    // Po przegranej/wygranej tylko timer
    if (gameState === "gameover" || gameState === "win") {
        stateTimer = stateTimer + dt;
        return;
    }

    // Po ukonczeniu poziomu czekamy chwile i ladujemy nastepny
    if (gameState === "levelclear") {
        stateTimer = stateTimer + dt;
        if (stateTimer > 0.9) {
            currentLevelIndex = currentLevelIndex + 1;
            if (currentLevelIndex >= levels.length) {
                gameState = "win";
                stateTimer = 0;
            } else {
                loadLevel(currentLevelIndex);
            }
        }
        return;
    }

    // Aktualizujemy gracza i sprawdzamy czy nie spadl poza mape
    player.update(dt, solids);

    if (player.y > level_pixel_height) {
        killPlayer();
        return;
    }

    // Sprawdzamy kolizje z kolcami - jesli dotknie to ginie
    for (const sp of spikes) {
        if (aabbOverlap(player.x, player.y, player.w, player.h, sp.x, sp.y, sp.w, sp.h)) {
            killPlayer();
            return;
        }
    }

    // Sprawdzamy czy gracz dotknal flagi - jesli tak to poziom ukonczony
    if (flag && aabbOverlap(player.x, player.y, player.w, player.h, flag.x, flag.y, flag.w, flag.h)) {
        gameState = "levelclear";
        stateTimer = 0;
        return;
    }

    // Aktualizujemy wrogow i sprawdzamy kolizje z graczem
    // Jesli gracz nie atakuje i dotknie wroga to ginie
    for (const e of enemies) {
        e.update(dt);
        if (e.alive && !player.attacking && aabbOverlap(player.x, player.y, player.w, player.h, e.x, e.y, e.w, e.h)) {
            killPlayer();
            return;
        }
    }

    // Jesli gracz atakuje, sprawdzamy czy trafil wroga
    const hitbox = player.getAttackHitbox();
    if (hitbox) {
        for (const e of enemies) {
            if (e.alive && aabbOverlap(hitbox.x, hitbox.y, hitbox.w, hitbox.h, e.x, e.y, e.w, e.h)) {
                e.kill();
                killedEnemies = killedEnemies + 1;
            }
        }
    }
}

// Petla gry oparta na requestAnimationFrame - odpowiednik glownej petli LOVE2D
let lastTime = null;
function loop(timestamp) {
    if (lastTime === null) lastTime = timestamp;
    // dt w sekundach, ograniczone do max 0.1s zeby uniknac "skokow" po zmianie karty
    let dt = (timestamp - lastTime) / 1000;
    if (dt > 0.1) dt = 0.1;
    lastTime = timestamp;

    update(dt);
    draw();

    requestAnimationFrame(loop);
}

// Funkcja startowa - odpowiednik love.load(), laduje assety i uruchamia gre
async function start() {
    document.title = CONFIG.title;
    await loadAssets();
    showMenu();
    requestAnimationFrame(loop);
}

start().catch((err) => {
    console.error(err);
    document.body.innerHTML =
        "<p style='color:#fff;font-family:sans-serif;padding:20px'>" +
        "Blad wczytywania gry: " + err.message + "</p>";
});
