# Serene themes

Themes for [Serene Music](https://github.com/Serenity-MIST/Serene-Music), on Windows and Android. A theme changes the colours, the letters, the pictures, what happens when you press things, and how the app opens.

## Add a theme

1. In Serene, open **Settings, Look and feel, Imported themes**.
2. Paste `github.com/Serenity-MIST/serene-themes` and press **Show me**.
3. Press **Add** on the one you like.

You can turn off any part of a theme there, or go back to Serene's own look. "Look for an update" shows what is new before you update. It needs Serene 1.1.3-beta.4 or newer.

## Themes

### Hu Tao

Plum blossom, lantern light and fire butterflies. The light side wears her winter outfit, Cherries Snow-Laden.

![Hu Tao, dark, on a PC](pictures/hu-tao-dark-pc-home.webp)
![Hu Tao, light, on a PC](pictures/hu-tao-light-pc-home.webp)

<img src="pictures/hu-tao-dark-phone-home.webp" width="260" alt="Hu Tao, dark, on a phone"> <img src="pictures/hu-tao-light-phone-home.webp" width="260" alt="Hu Tao, light, on a phone">

Furina is being made and comes next.

What changed in each version is in the [changelog](CHANGELOG.md).

## Make your own

A theme is a folder with a `theme.json` beside its pictures (`svg`, `webp`, `png`, `jpg`) and letters (`ttf`, `otf`). There is no code in it: Serene never runs anything from a theme. Copy `hu-tao`, change it, and put it in a public GitHub repository. People add it with the link to your repository or to the folder.

- `format` is 1. `id` is small letters, numbers and dashes. `name`, `author`, `version` and `about` are yours.
- `changes` is what people see when you update, newest first: `[{"version": "1.1", "text": "Softer petals."}]`. Raise `version` each time.
- `modes` holds `dark`, `light` or both, each with its colours in `vars`. Keep text easy to read on every background.
- `themes.json` in the top folder lists the theme folders, if a repository has more than one.
- At most 4 MB a file, 24 MB and 300 files a theme.

## Credits

Every theme says where its pictures come from in its own `CREDITS.md`. These are fan-made and not official. Hu Tao, Furina and Genshin Impact belong to HoYoverse.
