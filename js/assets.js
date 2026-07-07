// Modul do wczytywania wszystkich obrazkow (sprite'ow) z folderu assets/
// Wszystkie obrazki sa ladowane raz na poczatku gry i przechowywane w obiekcie Assets
// Dzieki temu reszta gry moze latwo korzystac z grafiki

export const Assets = {};

// Pomocnicza funkcja wczytujaca pojedynczy obrazek jako Promise
// (w LOVE2D love.graphics.newImage wczytuje synchronicznie, w przegladarce
// wczytywanie obrazkow jest asynchroniczne, wiec uzywamy Promise)
function loadImage(path) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Nie udalo sie wczytac obrazka: " + path));
        img.src = path;
    });
}

// Wczytuje wszystkie obrazki i zwraca Promise, ktora konczy sie gdy wszystko jest gotowe
// Filtr "nearest" (ostre piksele, styl pixel-art) z LOVE2D ustawiamy w CSS/canvas
// poprzez "image-rendering: pixelated" oraz ctx.imageSmoothingEnabled = false
export async function loadAssets() {
    // Sprite'y gracza dla roznych animacji
    const [idle, walk1, walk2, jump, attack, enemy, ground, spikes, flag, level1, level2, menuBg] =
        await Promise.all([
            loadImage("assets/player_idle.png"),   // gracz stoi
            loadImage("assets/player_walk1.png"),  // chod klatka 1
            loadImage("assets/player_walk2.png"),  // chod klatka 2
            loadImage("assets/player_jump.png"),   // skok
            loadImage("assets/player_attack.png"), // atak
            loadImage("assets/enemy.png"),         // sprite wroga (mumia)
            loadImage("assets/ground.png"),        // platforma/ziemia
            loadImage("assets/spikes.png"),        // kolce
            loadImage("assets/flag.png"),          // flaga/meta
            loadImage("assets/bg_level1.png"),     // tlo poziomu 1
            loadImage("assets/bg_level2.png"),     // tlo poziomu 2
            loadImage("assets/menu_bg.png"),       // tlo menu
        ]);

    Assets.player = { idle, walk1, walk2, jump, attack };
    Assets.enemy = enemy;
    Assets.ground = ground;
    Assets.spikes = spikes;
    Assets.flag = flag;

    // Tla poziomow
    Assets.backgrounds = { level1, level2 };

    // Tlo menu
    Assets.menuBg = menuBg;
    // menuBg2 nie istnieje - uzywamy menuBg jako fallback (tak jak w oryginale)
    Assets.menuBg2 = Assets.menuBg;
}
