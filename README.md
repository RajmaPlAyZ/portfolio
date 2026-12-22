# Aryan Kaul

A SolidJS portfolio for people interested in my open-source work. Explore six projects, see how to contribute, browse my research and certifications, or [join Code Brawlers](https://discord.gg/7rk8Rhe9wE).

## Development

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Vite serves the local app. Run `npm run build` followed by `npm test` to check the production build at mobile and desktop sizes. The tests use Microsoft Edge on Windows and Chrome on other systems. Set `CHROME_PATH` to use another Chromium executable.

## Hosting

Amplify Gen 3 uses `amplify.jsonc` to build and serve `dist/` in ap-southeast-2. The static build also works on other hosts. Routes use URL fragments, including `#projects/cardclaw`, `#about`, `#community` and `#contact`.

Run `npm run standalone` to create a self-contained HTML file next to this directory. The fonts, music and graphics work offline. External links still need an internet connection.

## Design and content

- Edit project details, skills, credentials and links in `src/content.js`. Research and contact details live in `src/Pages.jsx`.
- The home poster uses an original illustration. About uses the portrait in `public/aryan.webp`. The community invite lives in `src/Artwork.jsx`.
- Choose an accent in the palette menu and toggle night mode separately. Both settings persist in local storage when available.
- Drag the Three.js sculptures horizontally on touchscreens or rotate them with the arrow keys. Reduced motion disables automatic movement and the Anime.js entrance effects. Browsers without WebGL 2 display rendered stills.
- The player keeps its place as you navigate and starts only on request. The clock shows India time.
- See [third-party credits](public/credits.txt) and the [license](LICENSE).
