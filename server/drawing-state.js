// Authoritative list of strokes. Clients only render what is stored here.
const MAX_STROKES = 2000;
const MAX_POINTS = 5000;

class DrawingState {
    constructor() {
        this.strokes = [];          // in draw order; undone strokes stay, flagged hidden
        this.redo = new Map();      // userId -> ids of undone strokes
    }

    start(userId, { id, color, size, point }) {
        if (this.find(id)) return null;
        // A new stroke discards this user's redo history.
        const dropped = new Set(this.redo.get(userId));
        this.strokes = this.strokes.filter(s => !dropped.has(s.id));
        this.redo.delete(userId);

        const stroke = { id, userId, color, size, points: [point], hidden: false };
        this.strokes.push(stroke);
        if (this.strokes.length > MAX_STROKES) this.strokes.shift();
        return stroke;
    }

    addPoints(userId, id, points) {
        const stroke = this.find(id);
        if (!stroke || stroke.userId !== userId) return false;
        if (stroke.points.length + points.length > MAX_POINTS) return false;
        stroke.points.push(...points);
        return true;
    }

    undo(userId) {
        for (let i = this.strokes.length - 1; i >= 0; i--) {
            const stroke = this.strokes[i];
            if (stroke.userId === userId && !stroke.hidden) {
                stroke.hidden = true;
                if (!this.redo.has(userId)) this.redo.set(userId, []);
                this.redo.get(userId).push(stroke.id);
                return true;
            }
        }
        return false;
    }

    redoLast(userId) {
        const ids = this.redo.get(userId);
        while (ids && ids.length) {
            const stroke = this.find(ids.pop());
            if (stroke) {
                stroke.hidden = false;
                return true;
            }
        }
        return false;
    }

    clear() {
        this.strokes = [];
        this.redo.clear();
    }

    forget(userId) {
        const dropped = new Set(this.redo.get(userId));
        this.strokes = this.strokes.filter(s => !dropped.has(s.id));
        this.redo.delete(userId);
    }

    find(id) {
        return this.strokes.find(s => s.id === id);
    }

    visible() {
        return this.strokes.filter(s => !s.hidden);
    }
}

module.exports = DrawingState;
