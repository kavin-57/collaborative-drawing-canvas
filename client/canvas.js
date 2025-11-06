class CanvasManager {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;
        this.currentTool = 'brush';
        this.currentColor = '#ff0000';
        this.brushSize = 5;
        
        this.drawingHistory = [];
        this.undoStack = [];
    }

    initialize() {
        this.canvas = document.getElementById('drawingCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();
        this.setupEvents();
    }

    setupCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight - 60;
        
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';
        this.ctx.lineWidth = this.brushSize;
        this.ctx.strokeStyle = this.currentColor;
        
        this.drawWelcome();
    }

    drawWelcome() {
        this.ctx.fillStyle = '#e0e0e0';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Start drawing!', this.canvas.width / 2, this.canvas.height / 2);
    }

    setupEvents() {
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.draw(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseout', () => this.stopDrawing());
    }

    startDrawing(e) {
        this.isDrawing = true;
        const pos = this.getPosition(e);
        [this.lastX, this.lastY] = [pos.x, pos.y];
        
        this.currentStroke = {
            points: [{x: pos.x, y: pos.y}],
            color: this.currentTool === 'eraser' ? '#FFFFFF' : this.currentColor,
            size: this.brushSize
        };
    }

    draw(e) {
        if (!this.isDrawing) return;
        
        const pos = this.getPosition(e);
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(pos.x, pos.y);
        this.ctx.stroke();

        if (this.currentStroke) {
            this.currentStroke.points.push({x: pos.x, y: pos.y});
        }

        const drawingData = {
            type: 'draw',
            fromX: this.lastX,
            fromY: this.lastY,
            toX: pos.x,
            toY: pos.y,
            color: this.currentTool === 'eraser' ? '#FFFFFF' : this.currentColor,
            size: this.brushSize
        };

        if (window.app && window.app.websocket) {
            window.app.websocket.sendDrawing(drawingData);
        }

        [this.lastX, this.lastY] = [pos.x, pos.y];
    }

    stopDrawing() {
        if (this.isDrawing && this.currentStroke && this.currentStroke.points.length > 1) {
            this.drawingHistory.push(this.currentStroke);
            this.undoStack = [];
        }
        this.isDrawing = false;
        this.currentStroke = null;
    }

    getPosition(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    setTool(tool) {
        this.currentTool = tool;
        if (tool === 'eraser') {
            this.ctx.strokeStyle = '#FFFFFF';
        } else {
            this.ctx.strokeStyle = this.currentColor;
        }
        
        document.querySelectorAll('.tool').forEach(btn => btn.classList.remove('active'));
        document.getElementById(tool + 'Tool').classList.add('active');
    }

    setColor(color) {
        this.currentColor = color;
        if (this.currentTool === 'brush') {
            this.ctx.strokeStyle = color;
        }
    }

    setBrushSize(size) {
        this.brushSize = size;
        this.ctx.lineWidth = size;
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawingHistory = [];
        this.undoStack = [];
        
        if (window.app && window.app.websocket) {
            window.app.websocket.sendDrawing({ type: 'clear' });
        }
    }

    drawRemote(data) {
        this.ctx.strokeStyle = data.color;
        this.ctx.lineWidth = data.size;
        
        this.ctx.beginPath();
        this.ctx.moveTo(data.fromX, data.fromY);
        this.ctx.lineTo(data.toX, data.toY);
        this.ctx.stroke();
        
        this.ctx.strokeStyle = this.currentTool === 'eraser' ? '#FFFFFF' : this.currentColor;
        this.ctx.lineWidth = this.brushSize;
    }

    undo() {
        if (this.drawingHistory.length === 0) return;
        
        const lastAction = this.drawingHistory.pop();
        this.undoStack.push(lastAction);
        this.redrawCanvas();
    }

    redo() {
        if (this.undoStack.length === 0) return;
        
        const lastUndone = this.undoStack.pop();
        this.drawingHistory.push(lastUndone);
        this.redrawCanvas();
    }

    redrawCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawingHistory.forEach(stroke => {
            if (stroke.points.length < 2) return;
            
            this.ctx.strokeStyle = stroke.color;
            this.ctx.lineWidth = stroke.size;
            
            this.ctx.beginPath();
            this.ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
            
            for (let i = 1; i < stroke.points.length; i++) {
                this.ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
            }
            
            this.ctx.stroke();
        });
        
        this.ctx.strokeStyle = this.currentTool === 'eraser' ? '#FFFFFF' : this.currentColor;
        this.ctx.lineWidth = this.brushSize;
    }
}

class UserManager {
    constructor() {
        this.users = new Map();
        this.currentUser = this.createUser();
    }

    createUser() {
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
        return {
            id: 'user_' + Math.random().toString(36).substr(2, 9),
            color: colors[Math.floor(Math.random() * colors.length)],
            name: 'User' + Math.floor(Math.random() * 1000)
        };
    }

    addUser(user) {
        if (user.id !== this.currentUser.id) {
            this.users.set(user.id, user);
            this.updateDisplay();
        }
    }

    removeUser(userId) {
        this.users.delete(userId);
        this.updateDisplay();
    }

    updateDisplay() {
        const container = document.getElementById('usersContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.users.forEach(user => {
            const userElement = document.createElement('div');
            userElement.className = 'user-item';
            userElement.innerHTML = `
                <span class="user-color" style="background:${user.color}"></span>
                ${user.name}
            `;
            container.appendChild(userElement);
        });
        
        const meElement = document.createElement('div');
        meElement.className = 'user-item';
        meElement.innerHTML = `
            <span class="user-color" style="background:${this.currentUser.color}"></span>
            ${this.currentUser.name} (You)
        `;
        container.appendChild(meElement);
    }
}

window.CanvasManager = CanvasManager;
window.UserManager = UserManager;