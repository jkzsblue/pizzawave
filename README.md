# Pizza Wave

A short neon night drive through a fictional city. Choose Malcolm or Josh, take three orders from Chase, and find out what Tyler is counting. Stay after the shift for a free drive.

## Play

Use a desktop browser with WebGL 2 and a keyboard. Select **Start Shift** and a driver. The cyan arrow is you, the pink dot is your destination, and the white dot marks your parked car.

| Key | Action |
| --- | --- |
| WASD or arrows | Move forward, reverse and turn |
| Space | Brake |
| F | Exit or reenter the car |
| E near the car | Take a pizza |
| E near the pink marker | Hand over the order or talk to Chase |
| Enter or click | Advance dialogue |
| Esc | Pause, resume or end the shift |
| R | Return to the car on a street |

There is no failure timer. A long trip changes Chase’s dialogue. Progress lasts for the current session.

## Run locally

Run `python3 -m http.server 3000` in this directory and visit http://localhost:3000. No build, API keys or external assets required. GitHub Pages can serve the root of the main branch directly.

## Files

- `game.js` handles the menu, controls, weather, dialogue and shift progression.
- `city.js` builds the city and renders the vehicles, characters and wet streets.
- `sound.js` synthesizes the music and rain locally using Web Audio.
- The title illustration and stylized portrait sheet are generated artwork. The original reference photos are not included.
- Three.js r180 (MIT), Pixelify Sans and Space Mono (SIL OFL) are bundled with their license files.
