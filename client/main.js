class DrawingApp {
    constructor() {
        this.canvas = null;
        this.websocket = null;
        this.users = null;
        
        this.startApp();
    }

    startApp() {
        this.users = new UserManager();
        this.canvas = new CanvasManager();
        this.websocket = new WebSocketManager();
        
        this.canvas.initialize();
        this.websocket.initialize();
        this.users.updateDisplay();
        
        this.setupInteractions();
    }

    setupInteractions() {
        document.getElementById('brushTool').addEventListener('click', () => {
            this.canvas.setTool('brush');
        });

        document.getElementById('eraserTool').addEventListener('click', () => {
            this.canvas.setTool('eraser');
        });

        document.getElementById('colorPicker').addEventListener('change', (e) => {
            this.canvas.setColor(e.target.value);
        });

        document.getElementById('brushSize').addEventListener('input', (e) => {
            const size = parseInt(e.target.value);
            this.canvas.setBrushSize(size);
            document.getElementById('brushSizeValue').textContent = size + 'px';
        });

        document.getElementById('undoBtn').addEventListener('click', () => {
            this.canvas.undo();
        });

        document.getElementById('redoBtn').addEventListener('click', () => {
            this.canvas.redo();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            if (confirm('Clear the entire canvas?')) {
                this.canvas.clearCanvas();
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new DrawingApp();
});