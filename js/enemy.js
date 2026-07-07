// Klasa wroga (mumia) - patroluje miedzy krawedziami platformy
import { Assets } from "./assets.js";

export class Enemy {
    // Tworzy nowego wroga na pozycji x,y
    // minx i maxx to granice patrolu (krawedzie platformy)
    constructor(x, y, minx, maxx) {
        this.w = 22;
        this.h = 24;          // wymiary wroga
        this.x = x;
        this.y = y;
        this.vx = 60;         // predkosc patrolu
        this.minx = minx;     // lewa granica patrolu
        this.maxx = maxx;     // prawa granica patrolu
        this.alive = true;    // czy wrog jest zywy
    }

    // Aktualizuje pozycje wroga - patroluje miedzy minx a maxx
    // Gdy dotknie krawedzi, odwraca kierunek ruchu
    update(dt) {
        if (!this.alive) return;
        this.x = this.x + this.vx * dt;
        if (this.x < this.minx) {
            this.x = this.minx;
            this.vx = Math.abs(this.vx); // idzie w prawo
        } else if (this.x > this.maxx) {
            this.x = this.maxx;
            this.vx = -Math.abs(this.vx); // idzie w lewo
        }
    }

    // Zabija wroga - ustawia alive na false
    kill() {
        this.alive = false;
    }

    // Rysuje wroga jesli jest zywy
    // Odwraca sprite'a w zaleznosci od kierunku ruchu
    draw(ctx) {
        if (!this.alive) return;
        const img = Assets.enemy;
        const iw = img.width, ih = img.height;
        const scale = (this.h / ih) * 1.9;
        const ox = this.x + this.w / 2;
        const oy = this.y + this.h;
        // Jesli vx jest ujemne (idzie w lewo), odwroc sprite'a
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(this.vx < 0 ? -scale : scale, scale);
        ctx.drawImage(img, -iw / 2, -ih);
        ctx.restore();
    }
}

export default Enemy;
