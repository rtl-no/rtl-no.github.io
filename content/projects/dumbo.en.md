---
title: "Dumbo’s Adventures"
translationKey: project-dumbo
layout: game
years: "2026"
status: Active
weight: 60
summary: "Play as Dumbo the Pomeranian or Millie the Yorkshire Terrier and sniff out ten hidden treasures in Hovseter, Oslo."
game_url: "/games/dumbo/"
play_label: "Play Dumbo’s Adventures"
hero_image: "images/dumbo.webp"
hero_alt: "Dumbo, an orange Pomeranian, and Millie, a silver and tan Yorkshire Terrier, together at Setra in the game."
tags: ["Games", "Three.js", "Hovseter"]
---

Choose **Play as Millie** and Dumbo will trot along behind her. Choose **Play as Dumbo** and Millie will follow him. Start at Setra, open **Finds** for your first clue and walk up to the treasure to pick it up.

To switch dogs mid-walk, press **C** or open the pause menu and choose the other dog. You keep your finds and the scent trail you're following. **Play again** keeps your chosen dog for the next hunt.

Each new hunt sends all ten treasures to different areas. Each area has three hiding spots, and the spot changes too. Press **N** to visit Hov-Meklenborg barnehage behind Hovseterveien 64. Will the clue lead you to the slide, the red building or the swings?

## Follow the scent

Use the **arrow keys** or **WASD** to walk and hold **Shift** to run. Drag to look around. On a phone, move with the on-screen joystick and swipe to turn the camera.

- Press **Space** or tap **Sniff** to reveal a scent trail. If it fades, sniff again.
- Open **Finds** for clues. Choose **Sniff** beside a missing item to follow its trail.
- Open the **map** with **M** to jump between neighbourhood landmarks.
- Press **V** for a bird’s-eye view. Press **V** again to return to the dogs.

The game runs in a browser with WebGL 2. Pausing and travelling keep the same clues. **Play again** starts a fresh hunt. Reloading clears your progress. When browser storage is available, the game remembers the last hiding places to avoid repeats.

## A walk past the schools

Press **G** to visit the new park at Hovseter skole. Can you find the two table tennis tables and the silver arch? Follow the steps down to the school, walk around the building and head under the enclosed bridge to Hovsetertorget.

Cross the footbridge at Hovseter station to reach Huseby skole (**J**). Look up from the basketball court to find the clock on the yellow school building.

At the other end of the map, follow the paths through Hovseterdalen to Voksen kirkegård (**K**). You can find the treasure without leaving the paths. Then head east to Voksen skole (**L**) and see if you can walk all the way around the school and back to the entrance.

## Getting the hill right

One part of Hovseter I wanted to get right was the walk down into Hovseterdalen. Press **H** and follow the path straight ahead. The elevation profile shows the path dropping about 26 metres on the way to the junction below.

I built the neighbourhood in Three.js using building outlines and paths from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and terrain and surface heights from [Kartverket](https://hoydedata.no/), adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). I used aerial views and local photos to place the greenery and model details like Setra’s balconies. The buildings and trees are simplified, and Dumbo is a little larger than life.
