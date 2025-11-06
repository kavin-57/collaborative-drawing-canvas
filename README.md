📖 Project Overview
A real-time collaborative drawing application where multiple users can draw together on the same canvas simultaneously. Built with vanilla JavaScript and WebSockets for seamless multi-user collaboration.

🚀 Quick Start
Prerequisites

Node.js (version 14 or higher)
npm (comes with Node.js)

Installation & Running
1. Install dependencies:
npm install

2. Start the application:
npm start

3. Open your browser:
http://localhost:3000

4. Test collaboration:

Open multiple browser tabs/windows to the same URL
Draw in one tab and watch it appear in others instantly

🎨 Features
Core Functionality

Real-time Drawing: See other users draw as they move their mouse
Multiple Tools: Brush and eraser with adjustable sizes
Color Selection: Full color palette for creative expression
Undo/Redo: Personal action history for each user
User Management: See who's online with color-coded indicators
Mobile Support: Touch drawing on phones and tablets

Technical Features

No external frameworks - pure JavaScript and Canvas
WebSocket-based real-time communication
Efficient canvas rendering and optimization
Automatic reconnection if connection drops

🛠️ Project Structure

collaborative-canvas/
├── client/
│   ├── index.html          # Main application page
│   ├── style.css           # Styling and layout
│   ├── main.js            # Application initialization
│   ├── canvas.js          # Drawing logic and tools
│   └── websocket.js       # Real-time communication
├── server/
│   └── server.js          # WebSocket server and room management
├── package.json           # Project dependencies
└── README.md             # This documentation

🧪 Testing the Application
Single User Testing

1. Open one browser tab to http://localhost:3000
2. Test all tools: brush, eraser, color picker, size slider
3. Verify undo/redo works for your drawings
4. Check that clear button clears the canvas

Multi-User Testing

1. Open two or more browser tabs to the same URL
2. Draw in one tab - should appear instantly in others
3. Verify user list updates when new tabs open
4. Test simultaneous drawing from multiple users

Network Testing

1. Disconnect internet briefly and reconnect
2. Close and reopen browser tabs
3. Test on different devices on the same network