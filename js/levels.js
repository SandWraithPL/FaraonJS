// Definicje poziomow gry jako mapy znakowe (jak w Mario)
// Kazdy poziom to obiekt z nazwa, tlem i wierszami znakow

// Legenda znakow uzywanych w mapach:
// '.' - puste miejsce (powietrze)
// '#' - platforma/ziemia (staly grunt)
// '^' - kolce (smierc przy dotknieciu)
// 'P' - pozycja startowa gracza
// 'E' - pozycja startowa wroga (mumia)
// 'F' - flaga/meta poziomu

export const levels = [];

// Poziom 1 - Ruiny Zewnetrzne
// name - nazwa wyswietlana w HUD
// bg - klucz tla w Assets.backgrounds
// rows - tablica wierszy, kazdy wiersz to 30 znakow (30 kafelkow = 960px)
levels[0] = {
    name: "Poziom 1 - Ruiny Zewnetrzne",
    bg: "level1",
    rows: [
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "....E.........E....E.....E....",
        "....##........######....##....",
        "..............................",
        "P.......E...........E.......F",
        "####..########.###..####..####",
        "####^^########^###^^####^^####",
    ],
};

// Poziom 2 - Katakumby
// Bardziej trudny niz poziom 1, wiecej wrogow i innych ukladow platform
levels[1] = {
    name: "Poziom 2 - Katakumby",
    bg: "level2",
    rows: [
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "..............................",
        "....E.........E....E..........",
        "....##........#...###.........",
        "..............................",
        "P.......E...........E.......F",
        "####..########.###..####..####",
        "####^^########^###^^####^^####",
    ],
};

// Eksportujemy tablice poziomow do uzycia w main.js
export default levels;
