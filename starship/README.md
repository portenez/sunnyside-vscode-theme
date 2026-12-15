# Sunnyside terminal setup

Install the Sunnyside Light and Dark Ghostty themes and an optional Starship prompt from this checkout. The prompt uses ANSI colors so it follows your active terminal palette.

With Ghostty, Starship, and the Node version in [`.node-version`](../.node-version) available, run from the repository root:

```sh
make terminal-setup
make terminal-setup APPLY=1
```

The first command previews the destinations. The second installs the themes under `ghostty/themes/` and the standalone `starship-sunnyside.toml` under `${XDG_CONFIG_HOME:-$HOME/.config}`. Both commands leave your existing shell startup files, Ghostty config, and default Starship config alone. If a destination contains a different file, the installer stops before copying. Review or move the conflicting file before rerunning it.

## Select the palette and prompt

Set the theme in your [Ghostty configuration](https://ghostty.org/docs/config) and reload it:

```ini
theme = Sunnyside Dark
```

To follow system appearance, use `theme = light:Sunnyside Light,dark:Sunnyside Dark`. Explicit `palette` settings in your Ghostty config override the theme's colors.

Preview the prompt from your shell:

```sh
STARSHIP_CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/starship-sunnyside.toml" starship prompt
```

To use it on every launch, add the following to your shell startup file before the [Starship initialization](https://starship.rs/guide/#step-2-set-up-your-shell):

```sh
export STARSHIP_CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/starship-sunnyside.toml"
```

If you want to keep your current Starship layout, copy the color styles you want from [`starship-sunnyside.toml`](starship-sunnyside.toml) into your existing config. The preset's Git branch icon uses a Nerd Font glyph.
