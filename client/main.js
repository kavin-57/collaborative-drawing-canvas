document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const users = new Map();
    let myId = null;
    let connection = null;

    const canvas = new CanvasManager(
        $('drawingCanvas'),
        stroke => connection.send({
            type: 'start', id: stroke.id, color: stroke.color, size: stroke.size, point: stroke.points[0]
        }),
        (id, points) => connection.send({ type: 'points', id, points })
    );

    function showUsers() {
        $('usersContainer').replaceChildren(...[...users.values()].map(user => {
            const item = document.createElement('span');
            const dot = document.createElement('span');
            item.className = 'user-item';
            dot.className = 'user-color';
            dot.style.background = user.color;
            item.append(dot, user.id === myId ? `${user.name} (You)` : user.name);
            return item;
        }));
    }

    const handlers = {
        init({ you, users: list, strokes }) {
            myId = you.id;
            users.clear();
            list.forEach(u => users.set(u.id, u));
            canvas.replace(strokes);
            showUsers();
        },
        user_join({ user }) { users.set(user.id, user); showUsers(); },
        user_leave({ userId }) { users.delete(userId); showUsers(); },
        start({ stroke }) { canvas.addStroke(stroke); },
        points({ id, points }) { canvas.addPoints(id, points); },
        sync({ strokes }) { canvas.replace(strokes); }
    };

    connection = new Connection(
        message => handlers[message.type]?.(message),
        online => {
            $('connectionStatus').textContent = online ? 'Connected' : 'Disconnected, retrying';
            $('connectionStatus').classList.toggle('disconnected', !online);
        }
    );

    function selectTool(tool) {
        canvas.tool = tool;
        for (const name of ['brush', 'eraser']) {
            $(`${name}Tool`).classList.toggle('active', name === tool);
        }
    }

    const undo = () => connection.send({ type: 'undo' });
    const redo = () => connection.send({ type: 'redo' });

    $('brushTool').addEventListener('click', () => selectTool('brush'));
    $('eraserTool').addEventListener('click', () => selectTool('eraser'));
    $('colorPicker').addEventListener('input', e => { canvas.color = e.target.value; });
    $('brushSize').addEventListener('input', e => {
        canvas.size = Number(e.target.value);
        $('brushSizeValue').textContent = `${canvas.size}px`;
    });
    $('undoBtn').addEventListener('click', undo);
    $('redoBtn').addEventListener('click', redo);
    $('clearBtn').addEventListener('click', () => {
        if (confirm('Clear the canvas for everyone?')) connection.send({ type: 'clear' });
    });
    $('saveBtn').addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'drawing.png';
        link.href = $('drawingCanvas').toDataURL('image/png');
        link.click();
    });

    document.addEventListener('keydown', e => {
        if (!(e.ctrlKey || e.metaKey)) return;
        const key = e.key.toLowerCase();
        if (key === 'z' || key === 'y') {
            e.preventDefault();
            (key === 'y' || e.shiftKey ? redo : undo)();
        }
    });
});
