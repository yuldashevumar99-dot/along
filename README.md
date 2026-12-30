# Along

A study timer with a cat who watches you work.

**[Open it in your browser](https://yuldashevumar99-dot.github.io/along/)**. No account, no install.

[![Along at dusk: a timer over an open window, a cat looking at the sea](docs/home.jpg)](https://yuldashevumar99-dot.github.io/along/)

Pick a window to sit at and press Start. Miso the cat stays with you until the timer runs out. You can rename the cat. You can't make it study.

![The other four windows: Tokyo rain, forest cabin, Alpine express, snowfall library](docs/scenes.jpg)

- **Five windows.** Seaside dusk, Tokyo rain, forest cabin, Alpine express, snowfall library. Or use your own picture.
- **Music nobody recorded.** The three lo-fi tracks, the rain, the waves and the wind are all made by [one Python script](music.py). No samples, just math.
- **A café.** Tell it the weather and it picks a drink, with a recipe and a brew timer.
- **It stays on your device.** Tasks, notes and history live in your browser. The only thing that goes out is a weather request to [Open-Meteo](https://open-meteo.com/), and only if you pick a city or share your location.

## Run it

You need Node 22.18 or later.

```bash
npm ci
npm run dev      # http://localhost:5173
npm run build    # makes dist/ and Along.html
```

`Along.html` is the whole app in one file, music included. Send it to a friend. It opens without internet.

## Made with

React, Vite, [Lucide](https://lucide.dev) icons, Nunito and Fraunces (SIL Open Font License). The pictures are AI-generated. The code is [MIT](LICENSE).
