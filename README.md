# Collaborative Drawing Canvas

Draw together in real time. Vanilla JavaScript and the Canvas API in the browser, Node.js, Express and WebSockets on the server.

## Features

- Lines appear on everyone's screen as they are drawn
- Brush, eraser, colour picker and brush size
- Undo and redo of your own strokes, shared with everyone (Ctrl+Z, Ctrl+Y)
- Late joiners see the drawing so far
- Mouse, touch and pen input
- List of who is online
- Save the canvas as a PNG
- Reconnects automatically

## Run it

Needs Node.js 18 or newer.

```bash
npm install
npm start
```

Open http://localhost:3000 in two tabs and draw. To join from a phone on the same Wi-Fi, open `http://<your-computer's-IP>:3000`. Set the `PORT` environment variable to change the port.

## Project layout

```
client/   index.html, style.css, canvas.js (drawing), websocket.js (connection), main.js (UI)
server/   server.js (HTTP and WebSocket), drawing-state.js (stroke history)
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for how it works.

## Limitations

- One shared room
- No sign-in: anyone who can reach the server can draw and clear, so run it on a network you trust
- The drawing lives in memory and is lost when the server restarts

## License

[MIT](LICENSE)
