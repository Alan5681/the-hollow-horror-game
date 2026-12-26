# THE HOLLOW — Don't Look Back

A low-poly first-person browser horror prototype designed for iPhone and desktop.

## Features
- Mobile touch joystick and right-side look controls
- Desktop WASD + mouse controls
- Procedural low-poly forest, flashlight, keys, locked gate, and pursuing creature
- Solo mode and room-code online co-op player synchronization
- Responsive browser UI

## Run locally
```bash
npm install
npm start
``
Open http://localhost:10000

## Deploy on Render
Create a **Web Service** from this repository:
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Plan: Free

The server serves the game and relays player positions over WebSockets. Players join the same room code to see each other. This is an early playable prototype; co-op currently synchronizes player movement, while keys and monster state are local to each player.

## Controls
- Mobile: left thumb moves, drag the right side to look, INTERACT button collects keys
- Desktop: WASD, mouse to look, E to interact, Shift to run
