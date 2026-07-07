// Modul obslugi klawiatury - odpowiednik love.keyboard.isDown z LOVE2D
// Przechowuje zbior aktualnie wcisnietych klawiszy, dzieki czemu Player.update
// moze co klatke sprawdzac "czy dany klawisz jest wcisniety" (ruch ciagly),
// niezaleznie od zdarzen keydown/keyup uzywanych do akcji jednorazowych (skok, atak, itd.)

const keysDown = new Set();

// Normalizuje nazwe klawisza z zdarzenia przegladarki do prostej, malej litery/nazwy
function normalizeKey(e) {
    const key = e.key.toLowerCase();
    if (key === "arrowleft") return "left";
    if (key === "arrowright") return "right";
    if (key === "arrowup") return "up";
    if (key === "arrowdown") return "down";
    if (key === " ") return "space";
    if (key === "escape") return "escape";
    if (key === "enter") return "return";
    if (key === "backspace") return "backspace";
    return key;
}

window.addEventListener("keydown", (e) => {
    keysDown.add(normalizeKey(e));
});
window.addEventListener("keyup", (e) => {
    keysDown.delete(normalizeKey(e));
});
// Gdy okno traci focus, czyscimy wszystko zeby gracz nie "utknal" w ruchu
window.addEventListener("blur", () => keysDown.clear());

// Odpowiednik love.keyboard.isDown("a", "left") - sprawdza dowolna z podanych nazw
export function isDown(...names) {
    return names.some((n) => keysDown.has(n));
}

// Rejestruje funkcje wywolywana raz przy nacisnieciu klawisza
// (odpowiednik love.keypressed(key))
export function onKeyPressed(callback) {
    window.addEventListener("keydown", (e) => {
        // Blokujemy domyslne zachowanie przegladarki (np. scrollowanie spacja/strzalkami)
        if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
        }
        callback(normalizeKey(e));
    });
}
