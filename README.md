# 🏺 Zaginiony Skarb Faraona

![Platformer Game](https://img.shields.io/badge/genre-Platformer-blue)
![HTML5 Canvas](https://img.shields.io/badge/engine-HTML5%20Canvas-orange)
![JavaScript](https://img.shields.io/badge/language-JavaScript-blueviolet)
![License](https://img.shields.io/badge/license-MIT-green)

Klasyczna platformówka 2D inspirowana grami Mario. Wciel się w poszukiwacza skarbów i przemierzaj egipskie grobowce, omijając pułapki i walcząc z mumiami, aby odnaleźć zaginiony skarb faraona.

> Ta wersja to port oryginalnej gry z LOVE2D/Lua na czysty JavaScript (HTML5 Canvas), działający w przeglądarce - zarówno na Windowsie, jak i na Linuksie.

## 🎮 O Grze

**Zaginiony Skarb Faraona** to prosta, ale wciągająca platformówka 2D stworzona w ramach projektu studenckiego. Gracz musi przejść przez dwa poziomy - Ruiny Zewnętrzne i Katakumby - unikając kolców, przeskakując nad dziurami i pokonując strażników grobowca.

### ✨ Cechy Gry

- **2 poziomy** o rosnącym poziomie trudności
- **System życia** - 3 szanse na ukończenie gry
- **Walka** - atakuj wrogów (mumie) aby ich pokonać
- **Różnorodne przeszkody** - kolce, dziury, wrogowie
- **Pixel art** - styl graficzny inspirowany klasycznymi grami
- **Intuicyjne sterowanie** - klawiatura i obsługa myszy
- **System animacji** - chód, skok, atak

## 🛠️ Użyte Technologie

- **HTML5 Canvas** - rysowanie grafiki gry w przeglądarce
- **JavaScript (ES2020+, moduły ES)** - cała logika gry
- **Node.js** - wyłącznie do uruchomienia lokalnego serwera plików (bez żadnych zewnętrznych paczek/bibliotek)
- **Pixel Art** - własna grafika w stylu retro

## 📋 Wymagania Systemowe

- System operacyjny: Windows, Linux lub macOS
- Nowoczesna przeglądarka internetowa (Chrome, Firefox, Edge)
- **Node.js** (v14 lub nowszy) - [pobierz tutaj](https://nodejs.org/) - potrzebny tylko do uruchomienia lokalnego serwera
- 50 MB wolnego miejsca na dysku

## 🚀 Instalacja

### Krok 1: Zainstaluj Node.js

Pobierz i zainstaluj Node.js ze strony oficjalnej: [https://nodejs.org/](https://nodejs.org/)

(Node.js jest potrzebny tylko po to, by uruchomić prosty serwer lokalny - przeglądarki nie pozwalają wczytywać modułów gry bezpośrednio z dysku)

### Krok 2: Pobierz grę

Rozpakuj pobrane archiwum ZIP z grą (folder `FaraonJS`) w dowolnym miejscu na dysku.

### Krok 3: Uruchom grę

**Windows:**
- Kliknij dwukrotnie na plik `start.bat`
- Serwer uruchomi się, a przeglądarka otworzy się automatycznie pod adresem `http://localhost:8080`

**Linux / macOS:**
```bash
./start.sh
```
lub ręcznie:
```bash
node server.js
```
a następnie otwórz w przeglądarce: `http://localhost:8080`

**Alternatywnie (Windows/Linux/macOS), jeśli masz zainstalowany npm:**
```bash
npm start
```

## 🎯 Jak Grać

### Sterowanie

| Klawisz | Akcja |
|---------|-------|
| `A` / `D` lub `←` / `→` | Ruch w lewo/prawo |
| `SPACJA` | Skok |
| `J` | Atak |
| `R` | Restart poziomu |
| `ESC` | Powrót do menu |

### Zasady Gry

1. **Celem gry** jest dotknięcie flagi na końcu każdego poziomu
2. Masz **3 życia** - stracisz jedno gdy:
   - Spadniesz w dziurę
   - Dotkniesz kolców
   - Zostaniesz zaatakowany przez wroga
3. Pokonuj wrogów **atakując** (klawisz `J`)
4. Po utracie wszystkich żyć gra się kończy
5. Ukończ oba poziomy aby wygrać!

## 📁 Struktura Projektu

```
FaraonJS/
├── index.html        # Strona startowa - zawiera canvas gry
├── css/
│   └── style.css     # Wysrodkowanie canvasu, styl pixel-art
├── js/
│   ├── main.js        # Glowna petla gry, zarzadzanie stanami
│   ├── player.js       # Klasa gracza - ruch, skok, atak
│   ├── enemy.js        # Klasa wroga - patrolowanie
│   ├── levels.js       # Definicje poziomow (mapy znakowe)
│   ├── assets.js       # Wczytywanie grafiki
│   ├── config.js       # Konfiguracja okna gry
│   └── input.js        # Obsluga klawiatury
├── assets/            # Folder z grafika
│   ├── player_*.png    # Sprite'y gracza
│   ├── enemy.png       # Sprite wroga
│   ├── ground.png      # Tekstura ziemi
│   ├── spikes.png      # Tekstura kolcow
│   ├── flag.png        # Tekstura flagi
│   ├── bg_level*.png   # Tla poziomow
│   └── menu_bg.png     # Tlo menu
├── server.js          # Prosty serwer statyczny (Node.js, bez zaleznosci)
├── start.bat           # Skrypt startowy dla Windows
├── start.sh            # Skrypt startowy dla Linux/macOS
├── package.json        # Metadane projektu i skrypt "npm start"
└── README.md            # Ten plik
```

## 🎨 Poziomy

### Poziom 1: Ruiny Zewnętrzne
Wprowadzenie do gry - prosty poziom z podstawowymi przeszkodami i wrogami. Naucz się sterowania i mechaniki gry.

### Poziom 2: Katakumby
Trudniejszy poziom z bardziej skomplikowanym układem platform, większą liczbą wrogów i wymagającymi skokami.

## 🐛 Znane Problemy

- Brak

## 🤝 Współpraca

Wkład w rozwój gry jest mile widziany! Jeśli chcesz zgłosić błąd lub zaproponować nową funkcję:

1. Otwórz issue na GitHub
2. Opisz problem lub pomysł
3. Dodaj zrzuty ekranu jeśli to możliwe

## 📄 Licencja

Ten projekt jest dostępny na licencji MIT. Zobacz plik LICENSE dla szczegółów.

## 👨‍💻 Autor

Projekt stworzony w ramach zajęć studenckich. Wersja JavaScript to port oryginalnej gry z LOVE2D/Lua.

---

**Miłej gry!** 🎮
