# Glide Gestures

<img src="docs/assets/icon128.png" width="88" alt="Glide Gestures icon">

**Customizable mouse gestures and formatted link copying for Chrome.**

Glide Gestures is an independent, local-first Manifest V3 extension. Configure left, right, middle, auxiliary mouse buttons, modifiers, wheel and rocker gestures using a directional arrow editor. Create named actions to copy formatted text or open user-configured URLs.

## Install

Before enabling Glide Gestures, disable other mouse-gesture extensions to prevent conflicts.

1. [Download v1.1.0](docs/downloads/Glide_Gestures_v1.1.0.zip).
2. Extract it to a permanent folder.
3. Open `chrome://extensions`, enable Developer mode, and click **Load unpacked**.
4. Select the folder containing `manifest.json`. Click the toolbar icon to edit gestures.

You can also clone this repository and load the `extension/` directory directly. The Chrome Web Store listing has not yet been published.

## Default gestures

Hold the right button and draw the direction(s), then release.

| Gesture | Action |
| --- | --- |
| ← | Previous tab |
| → | Next tab |
| ↑ | Copy page URL |
| ↓ | Copy Notion/Markdown link |
| ← ↑ | Reopen closed tab |
| → ↓ | Scroll to bottom |
| → ↑ | Scroll to top |
| ↑ ↓ | Reload |
| → ↓ ← ↑ | Settings |
| → ← | Close tab |
| → ← → ← | Close other unpinned tabs |
| → ← → | Close unpinned tabs to the right |

## Custom actions

Add a named action from settings, choose a copy template or HTTP(S) URL, and bind a gesture. For example:

```
[%title](%url)
```

Available placeholders: `%title`, `%url`, `%domain`, `%selection`, `%date`, `%time`, `%titleEncoded`, `%urlEncoded`, and `%selectionEncoded`.

## Privacy

No analytics, tracking scripts, advertisements, developer-operated data collection server, or remote code. Page information and input events are processed locally to perform the requested action. User-initiated searches and open-URL actions send data to the chosen destination as needed. Read the [privacy policy](docs/privacy.html).

## Limitations

The extension runs on supported top-level HTTP(S) pages, not browser-owned pages or the Chrome Web Store. Native selection/dragging may conflict with unmodified left gestures; Super Drag takes priority on supported content. Some auxiliary buttons are reserved by the browser. Middle-button gestures can suppress native autoscroll. Use site exclusions to avoid interference.

## Repository

- `extension/` — plain JavaScript, HTML, CSS and icons; no build step or dependencies.
- `docs/` — static GitHub Pages product site, privacy policy and release ZIP.
- `store/` — Chrome Web Store listing draft, review checklist and store icon.
- `PUBLISHING.md` — deployment and store submission instructions.

## Contribute

Open an issue describing the browser version, gesture, expected action and observed result. Please remove personal page content, URLs or settings before sharing reports.

## License

MIT. See [LICENSE](LICENSE).
