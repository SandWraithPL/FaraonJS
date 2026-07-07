// Klasa gracza - obsluguje ruch, skok, atak, kolizje i rysowanie
import { Assets } from "./assets.js";
import { isDown } from "./input.js";

// Stale wartosci dla fizyki i mechaniki gracza
const MOVE_SPEED = 150;       // predkosc ruchu
const JUMP_VELOCITY = -450;   // sila skoku (ujemna bo w gore)
const GRAVITY = 950;          // sila grawitacji
const ATTACK_DURATION = 0.16; // jak dlugo trwa atak
const ATTACK_COOLDOWN = 0.28; // czas miedzy atakami
const ATTACK_RANGE = 26;      // zasieg ataku w pikselach
const RESPAWN_INVULN = 1.0;   // czas niesmiertelnosci po respawnie

// Funkcja pomocnicza do sprawdzania kolizji prostokatow
function aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// Przesuwa obiekt o dx,dy i rozwiazuje kolizje z platformami
// Najpierw przesuwa w poziomie i sprawdza kolizje boczne
// Potem przesuwa w pionie i sprawdza kolizje pionowe
// Zwraca true jesli obiekt stoi na ziemi
function moveAndCollide(entity, dx, dy, solids) {
    entity.x = entity.x + dx;
    for (const s of solids) {
        if (aabbOverlap(entity.x, entity.y, entity.w, entity.h, s.x, s.y, s.w, s.h)) {
            if (dx > 0) {
                entity.x = s.x - entity.w;
            } else if (dx < 0) {
                entity.x = s.x + s.w;
            }
        }
    }

    entity.y = entity.y + dy;
    let grounded = false;
    for (const s of solids) {
        if (aabbOverlap(entity.x, entity.y, entity.w, entity.h, s.x, s.y, s.w, s.h)) {
            if (dy > 0) {
                entity.y = s.y - entity.h;
                grounded = true;
            } else if (dy < 0) {
                entity.y = s.y + s.h;
            }
            entity.vy = 0;
        }
    }
    return grounded;
}

export class Player {
    // Tworzy nowego gracza na pozycji x,y
    // Inicjalizuje wszystkie zmienne stanu gracza
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 22;
        this.h = 28;              // wymiary gracza
        this.vx = 0;
        this.vy = 0;               // predkosc w osi x i y
        this.onGround = false;     // czy stoi na ziemi
        this.facing = 1;           // w ktora strone patrzy (1=prawo, -1=lewo)
        this.attacking = false;    // czy aktualnie atakuje
        this.attackTimer = 0;      // timer trwania ataku
        this.attackCooldown = 0;   // cooldown miedzy atakami
        this.invuln = RESPAWN_INVULN; // czas niesmiertelnosci
        this.animTimer = 0;        // timer animacji
        this.animFrame = 1;        // klatka animacji
    }

    // Zwraca zasieg ataku gracza
    attackRange() {
        return ATTACK_RANGE;
    }

    // Rozpoczyna atak jesli nie ma cooldownu
    startAttack() {
        if (this.attackCooldown <= 0) {
            this.attacking = true;
            this.attackTimer = ATTACK_DURATION;
            this.attackCooldown = ATTACK_COOLDOWN;
        }
    }

    // Skacze jesli gracz stoi na ziemi
    jump() {
        if (this.onGround) {
            this.vy = JUMP_VELOCITY;
        }
    }

    // Aktualizuje stan gracza co klatke
    // Obsluguje input, fizyke, kolizje i animacje
    update(dt, solids) {
        // Zmniejsza timery niesmiertelnosci i ataku
        if (this.invuln > 0) this.invuln -= dt;
        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        if (this.attacking) {
            this.attackTimer -= dt;
            if (this.attackTimer <= 0) this.attacking = false;
        }

        // Obsluga ruchu w lewo/prawo
        this.vx = 0;
        if (isDown("a", "left")) {
            this.vx = -MOVE_SPEED;
            this.facing = -1;
        }
        if (isDown("d", "right")) {
            this.vx = MOVE_SPEED;
            this.facing = 1;
        }

        // Fizyka grawitacji
        this.vy = this.vy + GRAVITY * dt;

        // Przesuniecie i kolizje
        this.onGround = moveAndCollide(this, this.vx * dt, this.vy * dt, solids);

        // Animacja chodu - przelaczanie miedzy dwoma klatkami
        if (this.vx !== 0 && this.onGround && !this.attacking) {
            this.animTimer += dt;
            if (this.animTimer >= 0.12) {
                this.animTimer -= 0.12;
                this.animFrame = 3 - this.animFrame;
            }
        } else {
            this.animFrame = 1;
            this.animTimer = 0;
        }
    }

    // Zwraca prostokat ataku przed graczem
    // Jesli gracz nie atakuje zwraca null
    getAttackHitbox() {
        if (!this.attacking) return null;
        let ax;
        // Pozycja hitboxu zalezy od tego w ktora strone patrzy gracz
        if (this.facing > 0) {
            ax = this.x + this.w;
        } else {
            ax = this.x - ATTACK_RANGE;
        }
        return { x: ax, y: this.y, w: ATTACK_RANGE, h: this.h };
    }

    // Rysuje gracza z odpowiednim sprite'em w zaleznosci od stanu
    // Jesli ma niesmiertelnosc to miga (nie rysuje co druga klatke)
    draw(ctx) {
        if (this.invuln > 0 && Math.floor(this.invuln * 10) % 2 === 0) {
            return;
        }

        // Wybor sprite'a w zaleznosci od akcji gracza
        let img;
        if (this.attacking) {
            img = Assets.player.attack;
        } else if (!this.onGround) {
            img = Assets.player.jump;
        } else if (this.vx !== 0) {
            img = this.animFrame === 1 ? Assets.player.walk1 : Assets.player.walk2;
        } else {
            img = Assets.player.idle;
        }

        // Skalowanie i pozycjonowanie sprite'a
        const iw = img.width, ih = img.height;
        const scale = (this.h / ih) * 1.9;
        const ox = this.x + this.w / 2;
        const oy = this.y + this.h;

        // Odwrocenie sprite'a jesli patrzy w lewo
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(this.facing < 0 ? -scale : scale, scale);
        ctx.drawImage(img, -iw / 2, -ih);
        ctx.restore();
    }
}

export default Player;
