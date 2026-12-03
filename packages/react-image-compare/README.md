# 🖼️ React Image Compare

A privacy-first, lightweight React before/after image comparison slider. Built for Tailwind CSS, shadcn/ui, and zero-config DX.

🔒 **100% Client-Side:** Your images are processed locally in the browser. They are **never** uploaded to a server.

[![npm version](https://img.shields.io/npm/v/@privatetools/react-image-compare.svg)](https://www.npmjs.com/package/@privatetools/react-image-compare)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@privatetools/react-image-compare)](https://bundlephobia.com/package/@privatetools/react-image-compare)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ Live Preview

**Try it live on our website:** [Open the Image Comparison Slider](https://privatetools.in/tools/image/image-comparison-slider)

### 🎞️ Demo (GIF — auto-plays)

<img src="https://github.com/sikandardevbusiness/privatetools-packages/raw/main/packages/react-image-compare/assets/hero.gif" width="800" height="450" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); max-width: 100%;" />

### 🎥 Demo (Video — with controls)

<video width="800" height="450" controls style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); max-width: 100%;">
  <source src="https://github.com/sikandardevbusiness/privatetools-packages/raw/main/packages/react-image-compare/assets/hero.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

[📥 Watch full HD MP4](https://github.com/sikandardevbusiness/privatetools-packages/raw/main/packages/react-image-compare/assets/hero.mp4)

> **Note:** The video quality may appear low or experience slight stuttering due to the screen recording software used during capture. The actual package performance in your browser is smooth, fast, and highly optimized.

## 🚀 Installation

```bash
npm install @privatetools/react-image-compare
# or
yarn add @privatetools/react-image-compare
# or
pnpm add @privatetools/react-image-compare
```

## ⚡ Quick Start

```tsx
import { useState } from "react";
import { CompareSlider } from "@privatetools/react-image-compare";

export default function BeforeAfter() {
    const [position, setPosition] = useState(50);

    return (
        <div className="w-full h-[500px]">
            <CompareSlider
                before="/before.jpg"
                after="/after.jpg"
                position={position}
                onPositionChange={setPosition}
                orientation="horizontal"
                showLabels
            />
        </div>
    );
}
```

## 🔍 Zoom & Pan

The slider ships with built-in zoom and pan — no extra code required:

| Action              | How                                                       |
| ------------------- | --------------------------------------------------------- |
| `Zoom in/out`       | Mouse wheel / trackpad scroll (cursor-anchored)           |
| `Zoom buttons`      | `sliderRef.current.zoomIn()` / `zoomOut()`                |
| `Zoom keyboard`     | `+` / `-` keys, `0` to reset zoom                         |
| `Pan (when zoomed)` | Drag anywhere on the image                                |
| `Move slider`       | Drag the circular handle (always works, even when zoomed) |
| `Reset everything`  | `sliderRef.current.reset()` — position 50 + zoom 1        |

Zoom range is clamped to `1×–5×`. Pan is automatically bounded so the image never leaves the frame. When zoom is `1×`, dragging the image moves the slider; when zoom `> 1×`, dragging the image pans and only the handle moves the slider.

## ⌨️ Keyboard Navigation

Focus the slider (Tab) and use:

| Key     | Action                            |
| ------- | --------------------------------- |
| `← / ↑` | Move slider −2% (−10% with Shift) |
| `→ / ↓` | Move slider +2% (+10% with Shift) |
| `Home`  | Slider to 0%                      |
| `End`   | Slider to 100%                    |
| `+ / =` | Zoom in                           |
| `-`     | Zoom out                          |
| `0`     | Reset zoom to 100%                |

## 🌟 Why use this package?

| Feature                 | `react-compare-slider` | `react-before-after-slider` | `@privatetools/react-image-compare` |
| ----------------------- | ---------------------- | --------------------------- | ----------------------------------- |
| TypeScript First        | ⚠️ Partial             | ❌ No                       | ✅ 100% Strict                      |
| Tailwind / shadcn Ready | ❌ Custom CSS          | ❌ Custom CSS               | ✅ Native Support                   |
| Mobile Touch Gestures   | ✅ Yes                 | ⚠️ Basic                    | ✅ Pointer Events + Capture         |
| Vertical Orientation    | ✅ Yes                 | ❌ No                       | ✅ Built-in + correct axis/cursor   |
| Keyboard Accessible     | ✅ Yes                 | ❌ No                       | ✅ Arrows + Home/End + Zoom keys    |
| Zoom & Pan              | ❌ No                  | ❌ No                       | ✅ Wheel zoom + drag pan + buttons  |
| Full Image Visible      | ⚠️ `cover` crops       | ⚠️ `cover` crops            | ✅ contain — 100% visible           |
| Snapshot Export         | ❌ No                  | ❌ No                       | ✅ `getSnapshotBlob()` (PNG)        |
| Bundle Size             | ~8kb                   | ~12kb                       | ~4kb (Zero Dependencies)            |
| Privacy / Client-Side   | ✅ Yes                 | ✅ Yes                      | ✅ Explicitly Guaranteed            |

> **Note**: Comparison data may not be accurate because we haven't tested other packages extensively.

## 📖 API Reference

### `<CompareSlider />` Props

| Prop                   | Type                         | Default              | Description                                   |
| ---------------------- | ---------------------------- | -------------------- | --------------------------------------------- |
| `before`               | `string`                     | Required             | Data URL or public URL of the "before" image. |
| `after`                | `string`                     | Required             | Data URL or public URL of the "after" image.  |
| `position`             | `number`                     | `50`                 | Controlled slider position (0–100).           |
| `onPositionChange`     | `(position: number) => void` | `undefined`          | Called when user drags the slider.            |
| `orientation`          | `"horizontal" \| "vertical"` | `"horizontal"`       | Slider direction.                             |
| `showLabels`           | `boolean`                    | `true`               | Show corner labels.                           |
| `beforeLabel`          | `string`                     | `"BEFORE"`           | Custom before label text.                     |
| `afterLabel`           | `string`                     | `"AFTER"`            | Custom after label text.                      |
| `className`            | `string`                     | `""`                 | CSS class for the wrapper.                    |
| `style`                | `CSSProperties`              | `undefined`          | Inline styles for the wrapper.                |
| `disabled`             | `boolean`                    | `false`              | Disable interaction (read-only view).         |
| `altBefore / altAfter` | `string`                     | `"Before" / "After"` | Alt text for accessibility.                   |

### Imperative Ref API (`CompareSliderRef`)

Access via `useRef<CompareSliderRef>(null)`:

| Method                      | Description                                       |
| --------------------------- | ------------------------------------------------- |
| `getPosition()`             | Returns current position (0–100).                 |
| `setPosition(position)`     | Programmatically set position.                    |
| `reset()`                   | Reset position to 50 and zoom/pan to identity.    |
| `zoomIn()`                  | Zoom in by 1.2× (clamped to 5×).                  |
| `zoomOut()`                 | Zoom out by 1/1.2 (clamped to 1×).                |
| `getSnapshotBlob(options?)` | Returns Promise<Blob> of the current view as PNG. |

### `SnapshotOptions`

| Option            | Type      | Default             | Description                         |
| ----------------- | --------- | ------------------- | ----------------------------------- |
| `showLabels`      | `boolean` | `true`              | Bake BEFORE/AFTER labels into PNG.  |
| `backgroundColor` | `string`  | `"transparent"`     | Fill behind images (e.g. `"#fff"`). |
| `dividerColor`    | `string`  | `"#ffffff"`         | Divider line color.                 |
| `handleColor`     | `string`  | `"#ffffff"`         | Handle circle fill.                 |
| `labelColor`      | `string`  | `"#ffffff"`         | Label text color.                   |
| `labelBackground` | `string`  | `"rgba(0,0,0,0.6)"` | Label pill background.              |

### `useCompareSlider` Hook (Advanced)

For custom UIs, use the headless hook directly:

```tsx
import { useCompareSlider } from "@privatetools/react-image-compare";

const {
    containerRef,
    position,
    transform,
    isDragging,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleKeyDown,
    setPosition,
    zoomBy,
    reset,
} = useCompareSlider({
    initialPosition: 50,
    orientation: "horizontal",
    onPositionChange: (p) => console.log(p),
});
```

`transform` exposes `{ scale, offsetX, offsetY }` — apply it to your own layers however you like.

## 🧪 Export Example (Full)

```tsx
import { useRef } from "react";
import { CompareSlider, type CompareSliderRef } from "@privatetools/react-image-compare";

export default function ExportDemo() {
    const sliderRef = useRef<CompareSliderRef>(null);

    const handleExport = async () => {
        const blob = await sliderRef.current?.getSnapshotBlob({
            showLabels: true,
            backgroundColor: "#ffffff",
        });
        if (!blob) return;

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "comparison.png";
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div>
            <CompareSlider ref={sliderRef} before="/a.jpg" after="/b.jpg" />
            <button onClick={handleExport}>Download PNG</button>
        </div>
    );
}
```

## 🤝 Contributing & Support

Maintained by the team at [PrivateTools](https://privatetools.in) – 60+ free, privacy-first online tools.

If you find this package useful, please consider:

- Giving it a ⭐️ on GitHub!
- [Buying me a coffee](https://buymeacoffee.com/sikandardevbusiness) to support ongoing development.
