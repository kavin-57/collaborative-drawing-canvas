class WebSocketManager {
    constructor() {
        this.socket = null;
        this.connected = false;
    }

    initialize() {
        this.connect();
        this.createStatus();
    }

    connect() {
        try {
            this.socket = new WebSocket('ws://localhost:3000');
            
            this.socket.onopen = () => {
                this.connected = true;
                this.updateStatus('Connected', true);
                this.sendUserJoin();
            };
            
            this.socket.onmessage = (event) => {
                this.handleMessage(event.data);
            };
            
            this.socket.onclose = () => {
                this.connected = false;
                this.updateStatus('Disconnected', false);
                setTimeout(() => this.connect(), 2000);
            };
            
            this.socket.onerror = (error) => {
                console.log('Connection error:', error);
            };
            
        } catch (error) {
            console.log('Failed to connect:', error);
        }
    }

    handleMessage(data) {
        try {
            const message = JSON.parse(data);
            
            if (message.type === 'draw') {
                this.handleDrawing(message);
            } else if (message.type === 'clear') {
                this.handleClear();
            } else if (message.type === 'user_join') {
                this.handleUserJoin(message);
            } else if (message.type === 'user_leave') {
                this.handleUserLeave(message);
            } else if (message.type === 'users_list') {
                this.handleUsersList(message);
            } else if (message.type === 'user_info') {
                this.handleUserInfo(message);
            }
        } catch (error) {
            console.log('Error with message:', error);
        }
    }

    handleDrawing(data) {
        if (window.app && window.app.canvas) {
            window.app.canvas.drawRemote(data);
        }
    }

    handleClear() {
        if (window.app && window.app.canvas) {
            window.app.canvas.clearCanvas();
        }
    }

    handleUserJoin(data) {
        if (window.app && window.app.users && data.user) {
            window.app.users.addUser(data.user);
        }
    }

    handleUserLeave(data) {
        if (window.app && window.app.users && data.userId) {
            window.app.users.removeUser(data.userId);
        }
    }

    handleUsersList(data) {
        if (window.app && window.app.users && data.users) {
            data.users.forEach(user => {
                window.app.users.addUser(user);
            });
        }
    }

    handleUserInfo(data) {
        if (window.app && window.app.users && data.user) {
            window.app.users.currentUser = data.user;
            window.app.users.updateDisplay();
        }
    }

    sendDrawing(data) {
        if (this.connected && this.socket) {
            this.socket.send(JSON.stringify(data));
        }
    }

    sendUserJoin() {
        if (window.app && window.app.users && this.connected) {
            const userData = {
                type: 'user_join',
                user: window.app.users.currentUser
            };
            this.socket.send(JSON.stringify(userData));
        }
    }

    createStatus() {
        const status = document.createElement('div');
        status.id = 'connectionStatus';
        status.className = 'status';
        status.textContent = 'Connecting...';
        document.body.appendChild(status);
    }

    updateStatus(text, connected) {
        const status = document.getElementById('connectionStatus');
        if (status) {
            status.textContent = text;
            status.classList.toggle('disconnected', !connected);
        }
    }
}

window.WebSocketManager = WebSocketManager;