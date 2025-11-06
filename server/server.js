const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, '../client')));

const rooms = new Map();
const mainRoom = 'drawing-room';

function getRoom(roomId) {
    if (!rooms.has(roomId)) {
        rooms.set(roomId, {
            clients: new Set(),
            users: new Map()
        });
    }
    return rooms.get(roomId);
}

function createUser() {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
    return {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        name: 'Artist' + Math.floor(Math.random() * 1000),
        color: colors[Math.floor(Math.random() * colors.length)]
    };
}

function sendToAll(roomId, data, exclude = null) {
    const room = getRoom(roomId);
    room.clients.forEach(client => {
        if (client !== exclude && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

wss.on('connection', (ws) => {
    console.log('New user connected');
    
    const room = getRoom(mainRoom);
    const user = createUser();
    
    ws.user = user;
    room.clients.add(ws);
    room.users.set(user.id, user);
    
    ws.send(JSON.stringify({
        type: 'user_info',
        user: user
    }));
    
    const allUsers = Array.from(room.users.values());
    ws.send(JSON.stringify({
        type: 'users_list',
        users: allUsers
    }));
    
    sendToAll(mainRoom, {
        type: 'user_join',
        user: user
    }, ws);

    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            
            if (message.type === 'user_join') {
                if (message.user && message.user.id === user.id) {
                    Object.assign(user, message.user);
                    room.users.set(user.id, user);
                }
            }
            
            if (message.type === 'draw' || message.type === 'clear') {
                message.userId = user.id;
            }
            
            sendToAll(mainRoom, message, ws);
            
        } catch (error) {
            console.log('Message error:', error);
        }
    });

    ws.on('close', () => {
        console.log('User disconnected:', user.name);
        
        const room = getRoom(mainRoom);
        room.clients.delete(ws);
        room.users.delete(user.id);
        
        sendToAll(mainRoom, {
            type: 'user_leave',
            userId: user.id
        });
        
        if (room.clients.size === 0) {
            setTimeout(() => {
                if (room.clients.size === 0) {
                    rooms.delete(mainRoom);
                }
            }, 300000);
        }
    });

    ws.on('error', (error) => {
        console.log('WebSocket error:', error);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Drawing server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});