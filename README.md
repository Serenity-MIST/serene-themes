# Serene themes

Themes for [Serene Music](https://github.com/Serenity-MIST/Serene-Music), on Windows and Android. A theme changes the colours, the letters, the pictures, what happens when you press things, and how the app opens.

## Add a theme

1. In Serene, open **Settings, Look and feel, Imported themes**.
2. Paste `github.com/Serenity-MIST/serene-themes` and press **Show me**.
3. Press **Add** on the one you like.

You can turn off any part of a theme there, or go back to Serene's own look. "Look for an update" shows what is new before you update. The themes need Serene 1.1.3-beta.5 or newer.

## Themes

### Hu Tao

Plum blossom, lantern light and fire butterflies. The light side wears her winter outfit, Cherries Snow-Laden. Fire runs round the cover, and her ghost and hat join in.

![Hu Tao, dark, on a PC](pictures/hu-tao-dark-pc-home.webp)
![Hu Tao, light, on a PC](pictures/hu-tao-light-pc-home.webp)

<img src="pictures/hu-tao-dark-phone-home.webp" width="260" alt="Hu Tao, dark, on a phone"> <img src="pictures/hu-tao-light-phone-home.webp" width="260" alt="Hu Tao, light, on a phone">

### Furina

Night on the stage, or morning by clear water. One switch turns one side of her into the other.

![Furina, dark, on a PC](pictures/furina-dark-pc-home.webp)
![Furina, light, on a PC](pictures/furina-light-pc-home.webp)

<img src="pictures/furina-dark-phone-home.webp" width="260" alt="Furina, dark, on a phone"> <img src="pictures/furina-light-phone-home.webp" width="260" alt="Furina, light, on a phone">

What changed in each version is in the [changelog](CHANGELOG.md).

## Make your own

A theme is a folder with a `theme.json` beside its pictures (`svg`, `webp`, `png`, `jpg`) and letters (`ttf`, `otf`). It may also bring one file of code for its animations (see below). Copy `hu-tao`, change it, and put it in a public GitHub repository. People add it with the link to your repository or to the folder.

- `format` is 1. `id` is small letters, numbers and dashes. `name`, `author`, `version` and `about` are yours.
- `changes` is what people see when you update, newest first: `[{"version": "1.1", "text": "Softer petals."}]`. Raise `version` each time.
- `modes` holds `dark`, `light` or both, each with its colours in `vars`. Keep text easy to read on every background.
- `themes.json` in the top folder lists the theme folders, if a repository has more than one.
- At most 4 MB a file, 24 MB and 300 files a theme.

### Animations in code

From Serene 1.1.3-beta.5 a theme can draw its own animations. Put a `.js` file in the theme's folder and name it in `theme.json`: `"code": "moves.js"`.

```js
serene.on('like', (e) => {
  serene.animate(0.6, (pen, t) => {
    pen.circle(e.x, e.y, 60 * serene.ease.out(t), '#ff6a4a', { line: 2, opacity: 1 - t });
    pen.sprite('petal', e.x, e.y - 40 * t, 24, { turn: t, opacity: 1 - t });
  });
});
```

- `serene.on(name, what)` answers an effect: `tap`, `play`, `pause`, `next`, `prev`, `like`, `unlike`, `tab` and the others named under `effects` in `theme.json`. An effect without code keeps its recipe there.
- `serene.animate(seconds, draw)` calls `draw(pen, t, seconds)` each frame, with `t` from 0 to 1. The pen has `sprite`, `circle`, `glow`, `rect`, `path`, `text` and `group`.
- `serene.dark`, `serene.phone`, `serene.screen` and `serene.pointer` say where it runs. `serene.room` is 1, and less on a device that cannot keep up: draw fewer things then.
- The code runs in a locked box. It can only draw. It has no internet, no files, no clock and nothing about the person's music, and code that is too heavy is stopped.

## Credits

Every theme says where its pictures come from in its own `CREDITS.md`. These are fan-made and not official. Hu Tao, Furina and Genshin Impact belong to HoYoverse.
