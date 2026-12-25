// Every client draws on the same 1600x900 surface, scaled to fit its window,
// so a line lands in the same place on every screen.
const WIDTH = 1600;
const HEIGHT = 900;

class CanvasManager {
    constructor(canvas, onStart, onPoints) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.onStart = onStart;
        this.onPoints = onPoints;
        this.strokes = new Map();
        this.current = null;
        this.pointerId = null;
        this.tool = 'brush';
        this.color = '#e63946';
        this.size = 5;

        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        this.redraw();

        canvas.addEventListener('pointerdown', e => this.begin(e));
        canvas.addEventListener('pointermove', e => this.move(e));
        for (const type of ['pointerup', 'pointercancel']) {
            canvas.addEventListener(type, e => this.end(e));
        }
    }

    position(e) {
        const rect = this.canvas.getBoundingClientRect();
        const round = n => Math.round(n * 10) / 10;
        return [
            round((e.clientX - rect.left) * WIDTH / rect.width),
            round((e.clientY - rect.top) * HEIGHT / rect.height)
        ];
    }

    begin(e) {
        if (this.pointerId !== null || e.button !== 0) return;
        const stroke = {
            id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
            color: this.tool === 'eraser' ? '#ffffff' : this.color,
            size: this.size,
            points: [this.position(e)]
        };
        if (!this.onStart(stroke)) return; // offline: don't draw what others can't see
        this.pointerId = e.pointerId;
        this.canvas.setPointerCapture(e.pointerId);
        this.current = stroke;
        this.addStroke(stroke);
    }

    move(e) {
        if (e.pointerId !== this.pointerId) return;
        const point = this.position(e);
        this.addPoints(this.current.id, [point]);
        this.onPoints(this.current.id, [point]);
    }

    end(e) {
        if (e.pointerId !== this.pointerId) return;
        this.pointerId = null;
        this.current = null;
    }

    addStroke(stroke) {
        this.strokes.set(stroke.id, stroke);
        this.paint(stroke, 0);
    }

    addPoints(id, points) {
        const stroke = this.strokes.get(id);
        if (!stroke) return;
        const from = stroke.points.length - 1;
        stroke.points.push(...points);
        this.paint(stroke, from);
    }

    replace(strokes) {
        this.strokes = new Map(strokes.map(s => [s.id, s]));
        // Keep the line being drawn right now if the server still has it.
        if (this.current && this.strokes.has(this.current.id)) {
            this.current = this.strokes.get(this.current.id);
        } else {
            this.current = null;
            this.pointerId = null;
        }
        this.redraw();
    }

    redraw() {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, WIDTH, HEIGHT);
        this.strokes.forEach(stroke => this.paint(stroke, 0));
    }

    paint({ color, size, points }, from) {
        const ctx = this.ctx;
        ctx.strokeStyle = color;
        ctx.lineWidth = size;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(...points[from]);
        // A single point is drawn as a dot.
        for (let i = points.length === 1 ? 0 : from + 1; i < points.length; i++) {
            ctx.lineTo(...points[i]);
        }
        ctx.stroke();
    }
}
