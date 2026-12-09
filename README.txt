# Space Deception — STARFALL STATION update

## What changed
- Replaced `map.png` with the new STARFALL STATION top-down map.
- Added `collision.png`: white areas are walkable; black areas are blocked.
- Updated `map.js` room/task/vent/spawn locations to the new 1536 × 570 map.
- Updated `server.js` to use the collision image as the authoritative server-side movement boundary.
- Added the `pngjs` dependency for reading the collision PNG.
- Kept the existing Socket.IO multiplayer, roles, tasks, meetings, voting, and character customization.

## Run in VS Code
1. Extract this ZIP.
2. Open the `space-deception` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install`.
5. Run `npm start`.
6. Open `http://localhost:3000`.

For friends to join from other networks, deploy the folder to Render as a Node web service. Use `npm install` as the build command and `npm start` as the start command.

## Map and collision
- `map.png` is the visible game map.
- `collision.png` is the matching black-and-white movement mask.
- White = walkable.
- Black = blocked.
- Doorways are left open in the collision mask so players can walk between rooms.

Note: the collision mask was generated from the supplied map artwork. If you adjust the map image later, update the collision mask to keep the two aligned.
