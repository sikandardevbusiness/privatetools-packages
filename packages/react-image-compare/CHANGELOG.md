# Changelog

All notable changes to this project are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-03

### Added
- **`<CompareSlider />` component** — fully typed React before/after image comparison slider.
- **`useCompareSlider` headless hook** — for custom UIs; exposes `containerRef`, `position`, `transform`, `isDragging`, pointer/key handlers, `setPosition`, `zoomBy`, `reset`.
- **`CompareSliderRef` imperative API** — `getPosition()`, `setPosition()`, `reset()`, `zoomIn()`, `zoomOut()`, `getSnapshotBlob(options)`.
- **Horizontal and vertical orientations** — toggle via `orientation` prop; correct axis, cursor (`ew-resize` / `ns-resize`), handle icon (`↔` / `↕`), and label placement.
- **Pointer event support** — mouse, touch, and pen via `setPointerCapture` / `releasePointerCapture`.
- **Wheel zoom** — non-passive `wheel` listener, cursor-anchored, clamped to `1×–5×`.
- **Drag pan when zoomed** — image drag pans the zoomed view; handle drag always moves the slider (via `stopPropagation`).
- **Keyboard navigation** — `←/→/↑/↓` move slider (±2%, ±10% with Shift), `Home`/`End` jump to 0%/100%, `+`/`-` zoom, `0` reset zoom.
- **ARIA attributes** — `role="slider"`, `aria-valuemin/max/now`, `aria-orientation`, focusable via `tabIndex`.
- **Customizable labels** — `beforeLabel`, `afterLabel`, `showLabels` props.
- **Controlled and uncontrolled modes** — pass `position` for controlled, omit for uncontrolled.
- **Snapshot export** — `getSnapshotBlob(options)` bakes current view (position, orientation, zoom, pan, labels) into a PNG `Blob`.
- **`SnapshotOptions`** — configurable `backgroundColor`, `dividerColor`, `handleColor`, `labelColor`, `labelBackground`, `showLabels`.
- **`SliderTransform` type** exported (`{ scale, offsetX, offsetY }`).
- **`objectFit: contain`** — both images are 100% visible (no cropping by default).
- **Tailwind / shadcn ready** — no custom CSS, uses inline styles + Tailwind utility classes.
- **Zero runtime dependencies** — ~4kb gzipped.

### Design Decisions
- **Contain over cover** — users expect to see the full image, not a cropped version.
- **Handle always moves slider** — even when zoomed, handle drag is isolated via `stopPropagation`.
- **Cursor-anchored zoom** — zoom centers on the pointer, matching native image viewer behavior.
- **Pan bounded** — image never leaves the frame; offset clamped to `(scale - 1) * size / 2`.
- **Snapshot matches screen** — `drawFit` applies the same contain + transform so exported PNG = what user sees.

### Fixed
- Vertical mode drag now reads `clientY` (not `clientX`).
- Vertical mode handle icon shows `↕` (not `↔`).
- Vertical mode cursor switches to `ns-resize` (not `ew-resize`).
- Vertical mode labels reposition to bottom-left (not top-right).
- Images no longer appear cropped or over-zoomed in horizontal mode.
- Ctrl+scroll / trackpad zoom now works inside the slider.
- `reset()` now resets position **and** zoom/pan transform to identity.

### Security & Privacy
- 100% client-side — images are processed locally in the browser.
- No server uploads, no analytics, no tracking.
- Works offline after initial load.

### Compatibility
- React 18+ and React 19+ (peer dependency).
- TypeScript 5.7+ (strict mode).
- Modern browsers with Pointer Events support (Chrome 55+, Firefox 59+, Safari 13+, Edge 79+).
