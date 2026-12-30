# Chrome Web Store listing and review draft

**Important:** Review the current Developer Dashboard before certifying privacy statements. This is a draft aligned with Glide Gestures v1.3.0, not a submitted or approved listing.

## Listing

**Name:** Glide Gestures

**Short description:** Local, customizable mouse gestures and formatted link copying.

**Suggested category:** Workflow & Planning (or the closest productivity category available).

**Long description**

Navigate Chrome with a flick. Glide Gestures lets you assign configurable mouse movements to tab navigation, scrolling, clipboard copying, and more. Build your own gestures using arrow buttons or record a movement.

- Customize triggers using left, right, middle, auxiliary mouse buttons, modifiers, wheel and rocker gestures.
- Create named copy templates, including the Markdown/Notion format `[%title](%url)`.
- Create customizable selected-text search actions using editable search URL templates, with foreground or background tabs.
- Open links and search selected text using Super Drag.
- Adjust trail appearance and sensitivity, choose light/dark/system settings appearance, and exclude individual websites.
- Import and export settings locally.

Glide Gestures has no analytics, tracking scripts, advertisements, or remotely hosted executable code. Gesture recognition and settings run on your device. User-initiated searches use the default search provider or an explicitly configured search URL; opening links or custom URLs navigates to the intended destination.

Mouse gestures run on supported webpages; Chrome-internal pages and the Chrome Web Store are restricted. Some mouse-button behavior depends on the browser.

## Single purpose

Provide configurable mouse-driven shortcuts to navigate webpages and tabs and perform related clipboard and link actions.

## Permissions justifications

| Permission / host access | Justification |
| --- | --- |
| storage | Save user-defined gesture bindings, custom templates and visual settings on the device. |
| sessions | Restore the most recently closed tab or window when the user triggers the restore action. |
| clipboardWrite | Copy the current URL, title, selected text or user-defined formatted template to the clipboard when expressly triggered. |
| search | Search selected text through the user's configured default search engine when a Super Drag search gesture is used. |
| http://*/* and https://*/* (content scripts) | Detect configured gesture input and scroll or obtain page details on supported webpages. Users can exclude hostnames. |

**Remote code:** No remote executable code is used.

## Data use review

The extension handles current URL/hostname, page title, selected text, link/image URL/text and mouse input temporarily to execute requested actions. It uses Chrome local storage for settings, does not log browsing history or read the clipboard, and does not send telemetry to a developer server. Searches and custom URL-open actions intentionally transmit the required query or URL to the user-selected/default destination. Review dashboard definitions for website content, web browsing activity/history and user activity (mouse interaction), including locally processed data; do not inaccurately declare that data is never handled. Confirm only disclosures and certifications that accurately reflect the implementation.

**Privacy policy:** Publish the included `docs/privacy.html` under GitHub Pages and use its final public HTTPS URL.

## Review instructions

1. Load the release ZIP as an unpacked development extension when testing locally; use the ZIP itself for Store upload.
2. Open any ordinary HTTPS page (not chrome:// or the Web Store). Reload existing tabs after installation.
3. Right-drag left/right to switch tabs; right-drag up to copy the URL; right-drag down to copy the title and URL in Markdown format.
4. Open the toolbar icon to view settings. Click Edit on a binding to use arrow buttons, or use Draw. Add a named custom action and assign a gesture. Save settings.
5. Select text and Super Drag right for a default-provider search, or drag a link right to open it in a foreground tab.
6. Add a custom search action using a URL with %s, assign a gesture and save. Highlight text and perform the gesture to check the selected search destination and tab focus.

## Assets

- **Package:** `../docs/downloads/Glide_Gestures_v1.3.0.zip` (manifest at its root).
- **Store icon:** `icon128.png`, 128×128.
- **Screenshots:** Capture at least one actual installed-extension screenshot at 1280×800 (preferred) or 640×400; show the gesture editor and custom action template. No unrelated browser data or personal content.
- **Optional promotional tiles:** 440×280 small; 1400×560 marquee.

## Before submission

- Perform a live Chrome manual test of core gestures, custom copy/open templates, Super Drag, and import/export.
- Disable conflicting extensions and test normal right-click and text selection.
- Confirm permission explanations and privacy policy match actual behavior.
- Set a support email or functioning GitHub Issues support URL.
- Supply the final public privacy URL and images.
- Set visibility as intended (public or unlisted), then submit for Google review.

Official guidance:
- [Register developer account](https://developer.chrome.com/docs/webstore/register)
- [Publish an item](https://developer.chrome.com/docs/webstore/publish)
- [Images](https://developer.chrome.com/docs/webstore/images)
- [Privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)
- [User data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)
