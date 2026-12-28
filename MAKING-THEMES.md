# How to make a theme

A theme is one folder in a public GitHub repository. You need no tools: a text editor and some pictures are enough. Moving things with code is extra, and you can leave it out.

Themes work on Serene 1.1.3-beta.5 or newer, on Windows and Android.

## Your first theme in ten minutes

1. Copy the [`starter`](starter) folder. It is a small green theme that already works.
2. Rename the folder, and in `theme.json` change `id`, `name`, `author` and the colours.
3. Put the folder in a public GitHub repository of your own.
4. In Serene, open **Settings, Look and feel, Imported themes**. Paste the link to your folder, such as `github.com/you/your-repo/tree/main/your-theme`, press **Show me**, then **Add**.
5. Changed something? Raise `version`, push, and press **Look for an update** in the same place.

## What is in the folder

```
my-theme/
  theme.json    the theme itself
  leaf.svg      pictures: svg, webp, png or jpg
  fonts/        letters: ttf or otf (up to 4)
  moves.js      your own animations (not needed)
  CREDITS.md    where your pictures come from
```

The most a theme may be: 4 MB a file, 24 MB and 300 files in all, 256 KB of code. File names use letters, numbers, `-`, `_` and `.` only.

Anything Serene does not know is skipped, so a mistake in one part does not break the rest.

## theme.json

| Name | What it is |
|---|---|
| `format` | Always `1` |
| `id` | Small letters, numbers and dashes. Never change it later: it is how updates find your theme |
| `name`, `author`, `about` | What people see |
| `version`, `changes` | Raise `version` each time. `changes` is a list, newest first: `[{"version": "1.1", "text": "Softer petals."}]` |
| `icon` | The theme's picture in the list, and its app icon on Windows |
| `fonts` | `{"My Font": "fonts/MyFont.ttf"}` |
| `shape` | Corners and titles, see below |
| `art`, `sprites`, `effects`, `launch`, `code` | See below |
| `modes` | `dark`, `light` or both |

### Colours

Each side in `modes` has a `name`, its colours in `vars`, and a `scene`: the big picture on Home. A side can also have its own `art`, `sprites`, `effects` and `launch`, which win over the shared ones.

Write colours as `#rgb`, `#rrggbb`, `#rrggbbaa` or `rgb(…)`.

| Colour | Where |
|---|---|
| `bg` | Behind everything |
| `panel` | The large areas |
| `card`, `card2` | Cards, and cards that stand out |
| `bar` | The player bar |
| `wash` | The tint at the top of a page |
| `ink`, `ink2`, `ink3` | Words: main, second, quiet |
| `on`, `onink` | The main colour (play button, what is chosen), and words on top of it |
| `hot` | Words in the main colour |
| `gold` | Small decorations |
| `line`, `dim` | Thin lines, and parts that are off |

**Words must be readable.** If a word colour is too close to the colours behind it, Serene uses one of its own instead. If your colour does not show up, make it lighter or darker.

### Shape

`rHero`, `rPanel` and `rCard` are how round the corners are (0 to 60px). `title` names one of your `fonts` for the big titles, with `titleWeight` (100 to 900) and `titleSpace` (such as `-.02em`). `edgeH` is the height of the player bar's edge on a PC.

### Pictures in fixed places: `art`

| Name | Where |
|---|---|
| `mark` | The logo |
| `heartOn`, `heartOff` | The like button |
| `thumb` | The knob on sliders |
| `ring` | Round the cover of the song. Square, with an empty middle. It turns while music plays |
| `playing` | Beside the song that is playing |
| `heroFront` | In front of the `scene`, kept to the right |
| `panel` | Top right corner of the PC pages |
| `barEdge` | The top edge of the PC player bar, repeated. It must be an `svg` |
| `selected` | Beside the page you are on, on a PC |

A `scene` of about 1536 by 591 works well. Keep the left side calm, because words are on it.

## Effects without code

`sprites` gives names to pictures. `effects` says what they do, and when:

`tap`, `tab`, `page`, `song`, `play`, `pause`, `next`, `prev`, `shuffle`, `like`, `unlike`, `drag` and `drop` (the sliders), `move` (the mouse), `theme` and `mode` (light and dark).

An effect is a list of layers that play together. Write another effect's name to use the same one: `"tab": "tap"`.

```json
"like": [
  { "type": "bloom", "sprite": "leaf", "count": 6, "size": 22, "life": 0.9 },
  { "type": "ring", "color": "#7BD8A4", "to": 40, "life": 0.5 }
]
```

| `type` | What it does | Its own settings |
|---|---|---|
| `burst` | Throws pieces out | `count`, `speed`, `gravity`, `drag`, `spread`, `angle`, `sway`, `spin`, `flap` (wings), `stagger`, `follow` |
| `stamp` | One picture grows and fades | `from`, `to`, `rise`, `spin`, `ease` |
| `bloom` | A flower opens. Draw one petal, its base at the bottom middle | `count`, `reach`, `step`, `open`, `centre`, `centreSize` |
| `ring` | A thin circle grows | `color`, `from`, `to`, `width`, `count`, `gap`, `squash`, `dash` |
| `glow` | Soft light | `color`, `radius` |
| `beam` | A stage light from above | `color`, `height`, `width`, `angle` |
| `flock` | Pictures cross the whole screen | `from` (`"top"` or `"bottom"`, else the left), `count`, `sway`, `flap`, `window` |
| `sweep` | A wide ring runs over the screen | `color`, `width` |

Shared settings: `life` (seconds), `delay` and `opacity` for nearly all of them. `size` (pixels) and `hold` (when it starts to fade, 0 to 1) are for pictures.

- Most numbers in `burst` can be a pair, `[9, 14]`: each piece gets one in between.
- `sprite` can be a list, and each piece takes one of them.
- `"at": "screen"` puts a layer in the middle of the screen, `"at": "element"` in the middle of what was pressed.
- `drag` and `move` follow the finger. Write them as `{"every": 40, "distance": 6, "layers": [ … ]}`: at most once in 40 ms, and 6 pixels apart.

### Many drawings in one picture

For something that bends or opens, put the drawings side by side in one `webp` or `png`, in rows, all the same size:

```json
"sprites": { "ribbon": { "film": "ribbon.webp", "frames": 22, "across": 4 } }
```

That is 22 drawings (64 at most), 4 in a row. A `stamp` with this sprite plays them one after another. `pace` is the seconds for each, and `play` picks which: `[0, 1, 2, 1, 0]`.

## The opening

`launch` plays when Serene opens. Think of a stage 300 wide and 640 high, always in the middle of the window.

- `length`: in seconds, 6 at most. Under 3 is kinder.
- `background`: a colour or a CSS gradient. It fills the whole window.
- `items`: pictures (`sprite`, `width`) or words (`text`, `font` such as `"700 34px"`, `face`, `color`).
- Each item has `keys`, the places it moves between: `[second, x, y, scale, turn, opacity, ease]`.
- `ease` is `out`, `in`, `back` or `lin`. Leave it out for a soft start and end.
- `fire`: plays one of your effects at a moment: `[[0.6, "like", 150, 260]]`.

Without `launch`, Serene's own opening plays.

## Your own animations, in code

Name a file in `theme.json`: `"code": "moves.js"`. It is plain JavaScript.

```js
serene.on('like', (e) => {
  serene.animate(0.6, (pen, t) => {
    pen.circle(e.x, e.y, 60 * serene.ease.out(t), '#7BD8A4', { line: 2, opacity: 1 - t });
    pen.sprite('leaf', e.x, e.y - 40 * t, 24, { turn: 90 * t, opacity: 1 - t });
  });
});
```

**`serene.on(name, what)`** answers one of the effects named above. `e.x` and `e.y` are where. `e.box` is what was pressed (`x` and `y` of its middle, `width`, `height`), or null. An effect you answer in code does not play its recipe. Write the recipe anyway: people can turn code off.

**`serene.animate(seconds, draw)`** calls `draw(pen, t, seconds)` for every frame. `t` goes from 0 to 1. It lasts 12 seconds at most, and gives back something with `stop()`.

| The pen | |
|---|---|
| `pen.sprite(name, x, y, width, {turn, opacity, scaleX, scaleY, frame, blend})` | A picture. `frame` picks a drawing of a film |
| `pen.circle(x, y, r, colour, {line, opacity, blend})` | Filled, or only its edge with `line` |
| `pen.glow(x, y, r, colour, {opacity, blend})` | Soft light |
| `pen.rect(x, y, width, height, colour, {round, turn, line, opacity, blend})` | |
| `pen.path([x1, y1, x2, y2, …], colour, {line, closed, smooth, opacity, blend})` | |
| `pen.text(words, x, y, size, colour, {opacity, weight, turn})` | |
| `pen.group({x, y, turn, scale}, () => { … })` | Moves everything drawn inside it |

Turns are in degrees. `blend` is `screen`, `add`, `multiply`, `overlay`, `lighten` or `soft-light`.

| Also there | |
|---|---|
| `serene.dark`, `serene.phone` | True or false |
| `serene.screen`, `serene.pointer` | `width` and `height`; `x` and `y` |
| `serene.room` | 1 when the device keeps up, down to 0.45 when it does not. Draw fewer things then |
| `serene.play(name, x, y)` | Plays a recipe from `effects` |
| `serene.random(a, b)`, `serene.pick(list)`, `serene.mix(a, b, t)` | |
| `serene.ease.in`, `out`, `both`, `back`, `bounce` | Give it `t` |

### The locked box

The code can only draw. It has no internet, no files, and knows nothing about the person or their music. A frame that takes too long is broken off, and code that stays too heavy is stopped. The theme then goes on with its recipes.

## Keep it light

Many people have an old phone or PC.

- At most 60 things at once on a PC, 35 on a phone.
- Keep small effects under 0.7 seconds. People press buttons a lot.
- Ready-made pictures are quicker than `glow`, `blend` and large `path`s.
- Make pictures no bigger than they are shown. Twice the size is plenty.
- Keep effects small enough to read the words round them. People can also make each one smaller or larger in Serene, or turn it off; the app does that for you, also for your own code.
- Do not cover words for long.

Serene writes how smooth each effect was in its log (Settings, About), and why code was stopped.

## Before you share it

- [ ] Both sides look right, if you made two
- [ ] You tried it on a phone and on a PC
- [ ] It still looks good with "The theme's own animations" turned off
- [ ] `version` and `changes` are right
- [ ] `CREDITS.md` says where every picture and font comes from, and you may share them

More than one theme in a repository? List the folders in a `themes.json` at the top: `{"themes": ["one", "two"]}`. People then paste the link to the repository.
