class RoomManager {
    constructor() {
        this.rooms = new Map();
    }
    
    createRoom(roomId) {
        if (!this.rooms.has(roomId)) {
            this.rooms.set(roomId, {
                clients: new Set(),
                drawingHistory: []
            });
        }
        return this.rooms.get(roomId);
    }
    
    joinRoom(roomId, client) {
        const room = this.createRoom(roomId);
        room.clients.add(client);
        return room;
    }
    
    leaveRoom(roomId, client) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.clients.delete(client);
            if (room.clients.size === 0) {
                this.rooms.delete(roomId);
            }
        }
    }
    
    broadcastToRoom(roomId, data, excludeClient = null) {
        const room = this.rooms.get(roomId);
        if (room) {
            room.clients.forEach(client => {
                if (client !== excludeClient && client.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify(data));
                }
            });
        }
    }
    
    getRoomUsers(roomId) {
        const room = this.rooms.get(roomId);
        if (!room) return [];
        
        return Array.from(room.clients)
            .filter(client => client.userData)
            .map(client => client.userData);
    }
}

module.exports = RoomManager;