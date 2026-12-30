Glide Gestures 1.3.0
Independent clean-room Chrome extension. No original extension code, analytics, network fetch, remote code, or dependencies.

INSTALL
1. Disable CrxMouse and other gesture extensions.
2. Open chrome://extensions, enable Developer mode, click Load unpacked.
3. Select the extracted folder containing manifest.json.
4. Reload existing web tabs. Click the extension toolbar icon to edit settings.

DEFAULTS
Right drag: Left/Right = previous/next tab, Up = copy URL, Down = copy [title](URL) for Notion. Other preset gestures match the provided screenshot; pinned tabs are protected from close-other/right actions.
Configure each binding with a trigger, modifiers, arrow icons, and action. Click the direction row to edit the sequence, add arrow buttons, undo, clear, or draw a gesture. Wheel and rocker triggers do not need directions.
Add custom copy-template, HTTP(S) URL or selected-text search actions. No executable JavaScript actions.
For custom search, click + Add search action, choose a preset or enter an HTTP(S) search URL containing %s (e.g. https://shopee.co.id/search?keyword=%s). The selected text is automatically URL-encoded. Choose foreground/background, name the action, assign a gesture and save. Highlight text and perform the gesture. No selection means no search.
Super Drag: links/images left or right open in background/foreground; dragging selected text left/right searches, down copies. Link LDR copies text, RDL copies URL. Image down copies image URL.
Super Drag takes priority over unmodified left gestures on draggable content except matching custom searches on highlighted text; disable it to use plain left gestures.

APPEARANCE
Choose System, Light or Dark in the settings header. Changes preview immediately; Save settings stores the choice locally. System follows the browser/OS preference. This changes the extension settings page only, not websites.

PRIVACY
storage = local settings; sessions = restore closed tabs; clipboardWrite = copies only; search = default search provider only on command. HTTP(S) content scripts detect input in top-level pages. There is no clipboard reading, browser history scanning, telemetry, cookie access, remote JS or direct network fetch.
Copying and gesture recognition happen on the page. Chrome's built-in pages, Chrome Web Store, browser UI, and embedded frames are not supported.
Mouse 4/5, middle-button autoscroll, native dragging and page-specific event handling may differ. Unmodified left gestures can conflict with text selection; choose Alt+left for native selection. A configured middle gesture suppresses autoscroll on press. 
Source syntax, core configuration and mocked event routing tested; not installed in a real Chrome session.

UPGRADE: To retain existing settings, export a JSON backup first. Replace the extension files in the same unpacked folder and reload it in chrome://extensions. When loading into a different folder, import the JSON backup.
