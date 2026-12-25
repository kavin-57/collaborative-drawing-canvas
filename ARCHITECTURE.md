# Architecture

The server holds the only authoritative list of strokes. Browsers draw their own line immediately, send it to the server, and the server relays it to everyone else.

## Messages

| Direction | Type | Contents |
|---|---|---|
| client to server | `start` | stroke id, colour, size, first point |
| client to server | `points` | stroke id, new points |
| client to server | `undo`, `redo`, `clear` | none |
| server to client | `init` | your user, online users, visible strokes |
| server to client | `start`, `points` | another user's drawing |
| server to client | `sync` | full list of visible strokes, after undo, redo or clear |
| server to client | `user_join`, `user_leave` | presence |

## Decisions

- **Fixed 1600x900 canvas**, scaled with CSS, so coordinates mean the same on every screen.
- **Strokes, not pixels**, are stored, so undo is a matter of hiding a stroke and redrawing.
- **Per-user undo:** undo never removes another person's work.
- **Validation:** the server assigns identities and checks ids, colours, sizes and coordinates. User names are inserted as text, never as HTML.

## Limits

Messages are capped at 64 KB, a stroke at 5000 points and the history at 2000 strokes. The oldest strokes are dropped first. A user's redo history is discarded when they leave.

## Possible next steps

Multiple rooms, persistence, authentication, and smoothing of overlapping live strokes.
