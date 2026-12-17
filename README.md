# Pizza Wave

[Play on GitHub Pages](https://jkzsblue.github.io/pizzawave/) in a desktop browser with WebGL 2 and a keyboard.

Drive and walk in first person as Malcolm or Josh. Deliver three pizzas, investigate a public-access broadcast in Lantern Park, return to Chase and head home to Winston or Clem. Keep exploring after the shift. There is no failure timer.

## Late orders and Moonrise Highway

Choose Story, Late orders, Highway or Defense before selecting a driver. After the story, leave home to start late orders. Walk up to Pizza Wave and press E to load the next order into your car. Take the pizza out at the destination and deliver it as usual. Eight orders rotate indefinitely, paying $30–$42 each. Your browser saves the number completed for each driver.

To take a break, press M and drive north under the Moonrise Highway sign at the top center of the map. The 5.4 km road returns to town in about five minutes on cruise. The car follows the bends while you steer within the road. The highway is driving only. You can return early without losing your order.

## Lantern Range and Channel 12

Select Defense to jump straight to the firing line, or press V on foot in Lantern Park. Protect the transmitter from twelve zombies across three waves. Each breach costs a plank. Losing four ends the round. Aim with the mouse and click, or use arrows to aim and J to fire. Retry or leave with your earnings.

In Story, meet Tony at the west path. Choose defense or his melody to rescue the Twelve. Return to Chase, complete the broadcast and head home for the ending. The city figures can be shot on foot or left alone. Watch for the backwards timecode.

## Controls

| Key | Action |
| --- | --- |
| WASD or arrows | Move forward, reverse and turn |
| Space | Brake |
| M | Mark the mountain exit in town or return early on the highway |
| C | Toggle cruise on the highway. Braking or reversing disengages it |
| F | Exit or reenter the car |
| E | Take a pizza by the car, deliver at a door, inspect a curio or meet a character |
| Enter or click | Advance dialogue |
| G | Garage and gear shop |
| H | Toggle a detour home |
| Right drag | Look around on foot |
| Click or J | Fire the loaner launcher on foot |
| V | Start defense on foot inside the park |
| K | Fire the bass cannon in an 11 m radius |
| 1, 2, 3 | Echo the flute notes |
| L | Play Tony’s lullaby once earned |
| Esc | Pause, resume or leave a menu |
| R | Return to the car on a street |

The cyan arrow is you. Orange marks your goal, white marks the parked car, H marks home, and gold dots are nearby curios. Buy Night Scan to reveal all five. Nugblood temporarily shifts the city’s colors.

Each driver starts with $20 and earns $25 per delivery. Each zombie pays $5. The garage’s launcher upgrade improves the rate of fire. Both routes through Tony’s story pay $30 and unlock a reusable ten-second lullaby for future shifts. Each driver’s cash, upgrades, gear and flute unlock are saved in local storage for the current browser and site. The story and collectibles restart each shift.

## Development

Serve this folder with `python3 -m http.server 3000` and visit http://localhost:3000. GitHub Pages serves the root of main. No build or external services are required.

- `game.js` handles menus, interactions, weather and the wallet.
- `night.js` holds dialogue, routes, gear prices and curios.
- `highway.js` renders the mountain drive.
- `city.js` builds the 3D city, vehicles, park and characters.
- `view.js` draws the cockpit, reticle and tape interference.
- `encounters.js` runs the street encounters and defense waves.
- `sound.js` synthesizes music and ambience using Web Audio.
- The title illustration, mountain panorama, home scenes and portraits are generated artwork. The original reference photos are not included.
- Three.js r180 (MIT), Pixelify Sans and Space Mono (SIL OFL) are bundled with their license files.
