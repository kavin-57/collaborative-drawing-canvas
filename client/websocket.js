class Connection {
    constructor(onMessage, onStatus) {
        this.onMessage = onMessage;
        this.onStatus = onStatus;
        this.socket = null;
        this.connect();
    }

    connect() {
        // Connect back to whichever host served the page.
        const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
        this.socket = new WebSocket(`${protocol}//${location.host}`);
        this.socket.onopen = () => this.onStatus(true);
        this.socket.onmessage = event => this.onMessage(JSON.parse(event.data));
        this.socket.onclose = () => {
            this.onStatus(false);
            setTimeout(() => this.connect(), 2000);
        };
    }

    send(message) {
        if (this.socket.readyState !== WebSocket.OPEN) return false;
        this.socket.send(JSON.stringify(message));
        return true;
    }
}
