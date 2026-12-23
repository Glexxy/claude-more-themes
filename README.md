# More themes for Claude Code

Twenty animated backdrops for the Code tab of the Claude desktop app. Dark windows only.

![Snow Day](previews/snow-day-preview.png)

Unofficial fan work. Not made by, endorsed by or affiliated with Anthropic. The little orange character is Anthropic's; it appears here as a tribute, drawn from scratch.

## Install

In Claude Code:

```
/plugin marketplace add Glexxy/claude-more-themes
/plugin install more-themes@more-themes
```

Restart the app, then run `/more-themes` and pick one on the card.

A mod is code that runs on your machine with your permissions. Read `plugins/more-themes/hooks/` before you install it, as you should with any mod.

## The themes

**The little orange one.** One pass at a time crosses the window, each different, then the loop repeats.

| Theme | What happens |
|---|---|
| Snow Day | Snowboarding down a night hill: a carve, a backflip, a flat spin, a frontflip, a double flip ridden backwards |
| Orbit | In space with a bubble helmet: a tumble, a rocket, an asteroid, a jetpack, a star |
| Deep Dive | Under the sea: a snorkel swim, a submarine, a school of fish, a jellyfish ride |
| Up and Away | A dusk sky: a hot-air balloon, party balloons, a paper plane, an umbrella |

![Orbit](previews/orbit-preview.png)
![Deep Dive](previews/deep-dive-preview.png)
![Up and Away](previews/up-and-away-preview.png)

These three previews show every pass at once. In the app only one is on screen at a time.

**Seasonal.** Christmas Eve: a snowed-in night with pines, a lit tree, a cabin, a string of lights and falling snow.

![Christmas Eve](previews/christmas-preview.png)

Pixel Christmas: the little pixel mascot out in the snow, trimming the tree and building a snowman, while others cross on a sledge, with a present, and hauling a tree home. They cross one at a time; the picture shows all three.

![Pixel Christmas](previews/pixel-christmas-preview.png)

**Plain.** Horizon (Cyan and Violet on the card, five more colours by name), Zinc Grid, Dot Matrix.

**Space, cyberpunk, retro.** Ringed Giant, Night City, Circuit, Laser Dusk, Supergraphic, Supergraphic Night.

## Commands

| Command | What it does |
|---|---|
| `/more-themes` | Opens the card |
| `/more-themes list` | Names every theme, including the ones kept off the card |
| `/more-themes <name>` | Applies a theme to this project |
| `/more-themes <name> session` | This session only |
| `/more-themes <name> everywhere` | Every project |
| `/more-themes off` | Clears it |

On the card, **Apply** sets the theme everywhere, **This session** sets it for one chat, and **Preview** shows it briefly.

## How they are built

Each scene is one SVG string animated by its own CSS: no scripts, no images, no filters. Only small elements move, by transform and opacity, so nothing large is repainted. Motion stops when the system asks for reduced motion.

The mod keeps a small tally of which themes you pick in its own local store. Nothing leaves your machine.

## Credit and licence

Forked from Anthropic's `theme-examples` plugin. Apache-2.0, see `plugins/more-themes/LICENSE`. The scenes in `hooks/scenes/extra.ts` are new; the card, the commands and the store handling are adapted from the original.
