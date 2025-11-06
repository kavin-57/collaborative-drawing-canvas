class DrawingStateManager {
    constructor() {
        this.history = new Map(); // roomId -> drawing history
        this.undoStack = new Map(); // roomId -> undo stack
        this.redoStack = new Map(); // roomId -> redo stack
    }
    
    addDrawingAction(roomId, action) {
        if (!this.history.has(roomId)) {
            this.history.set(roomId, []);
            this.undoStack.set(roomId, []);
            this.redoStack.set(roomId, []);
        }
        
        const history = this.history.get(roomId);
        history.push(action);
        
        // Add to undo stack and clear redo stack
        this.undoStack.get(roomId).push(action);
        this.redoStack.get(roomId).length = 0;
        
        // Limit history size to prevent memory issues
        if (history.length > 1000) {
            history.shift();
        }
    }
    
    undo(roomId) {
        const undoStack = this.undoStack.get(roomId);
        const redoStack = this.redoStack.get(roomId);
        
        if (!undoStack || undoStack.length === 0) return null;
        
        const action = undoStack.pop();
        redoStack.push(action);
        
        return this.getCanvasState(roomId);
    }
    
    redo(roomId) {
        const undoStack = this.undoStack.get(roomId);
        const redoStack = this.redoStack.get(roomId);
        
        if (!redoStack || redoStack.length === 0) return null;
        
        const action = redoStack.pop();
        undoStack.push(action);
        
        return this.getCanvasState(roomId);
    }
    
    getCanvasState(roomId) {
        const history = this.history.get(roomId);
        if (!history) return [];
        
        return history.slice(); // Return copy of history
    }
    
    clearRoomHistory(roomId) {
        this.history.delete(roomId);
        this.undoStack.delete(roomId);
        this.redoStack.delete(roomId);
    }
}

module.exports = DrawingStateManager;