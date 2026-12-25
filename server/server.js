const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const WebSocket = require('ws');
const DrawingState = require('./drawing-state');

const COLORS = ['#e63946', '#2a9d8f', '#457b9d', '#8a5cf6', '#f4a261', '#d63384'];

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server, maxPayload: 64 * 1024 });
const state = new DrawingState();
const users = new Map(); // socket -> user

app.use(express.static(path.join(__dirname, '../client')));

function send(socket, message) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

function broadcast(message, exclude = null) {
    for (const socket of users.keys()) {
        if (socket !== exclude) send(socket, message);
    }
}

// Everything from a client is untrusted: check it before storing or relaying it.
const isId = v => typeof v === 'string' && /^[\w-]{1,64}$/.test(v);
const isColor = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const isSize = v => Number.isFinite(v) && v >= 1 && v <= 50;
const isPoint = p => Array.isArray(p) && p.length === 2 && p.every(n => Number.isFinite(n) && Math.abs(n) <= 10000);

function handle(socket, user, msg) {
    switch (msg.type) {
        case 'start': {
            if (!isId(msg.id) || !isColor(msg.color) || !isSize(msg.size) || !isPoint(msg.point)) return;
            const stroke = state.start(user.id, msg);
            if (stroke) broadcast({ type: 'start', stroke }, socket);
            return;
        }
        case 'points':
            if (!isId(msg.id) || !Array.isArray(msg.points) || !msg.points.every(isPoint)) return;
            if (state.addPoints(user.id, msg.id, msg.points)) {
                broadcast({ type: 'points', id: msg.id, points: msg.points }, socket);
            }
            return;
        case 'undo':
            if (state.undo(user.id)) broadcast({ type: 'sync', strokes: state.visible() });
            return;
        case 'redo':
            if (state.redoLast(user.id)) broadcast({ type: 'sync', strokes: state.visible() });
            return;
        case 'clear':
            state.clear();
            broadcast({ type: 'sync', strokes: [] });
            return;
    }
}

wss.on('connection', socket => {
    const number = crypto.randomInt(100, 1000);
    const user = {
        id: crypto.randomUUID(),
        name: `Artist${number}`,
        color: COLORS[number % COLORS.length]
    };
    users.set(socket, user);
    console.log(`${user.name} connected (${users.size} online)`);

    send(socket, { type: 'init', you: user, users: [...users.values()], strokes: state.visible() });
    broadcast({ type: 'user_join', user }, socket);

    socket.on('message', data => {
        try {
            const message = JSON.parse(data);
            if (message) handle(socket, user, message);
        } catch (error) {
            console.warn('Ignored bad message:', error.message);
        }
    });

    socket.on('close', () => {
        users.delete(socket);
        state.forget(user.id);
        broadcast({ type: 'user_leave', userId: user.id });
        console.log(`${user.name} disconnected (${users.size} online)`);
    });

    socket.on('error', error => console.warn('Socket error:', error.message));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Open http://localhost:${PORT} in your browser`));
