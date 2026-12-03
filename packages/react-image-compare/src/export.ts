import type { Orientation, SliderTransform, SnapshotOptions } from "./types";

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

// ✅ contain-fit + shared transform (matches on-screen exactly)
function drawFit(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    w: number,
    h: number,
    t: SliderTransform,
): void {
    const base = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const s = base * t.scale;
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    ctx.drawImage(img, (w - dw) / 2 + t.offsetX, (h - dh) / 2 + t.offsetY, dw, dh);
}

function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

export function getSnapshotCanvas(
    beforeSrc: string,
    afterSrc: string,
    position: number,
    orientation: Orientation,
    transform: SliderTransform,
    options: SnapshotOptions = {},
): Promise<HTMLCanvasElement | null> {
    return Promise.all([loadImage(beforeSrc), loadImage(afterSrc)]).then(
        ([beforeImg, afterImg]) => {
            // canvas aspect = container aspect; use larger image dims for quality
            const canvas = document.createElement("canvas");
            const W = Math.max(beforeImg.naturalWidth, afterImg.naturalWidth);
            const H = Math.max(beforeImg.naturalHeight, afterImg.naturalHeight);
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext("2d");
            if (!ctx) return null;

            const {
                backgroundColor = "transparent",
                dividerColor = "#ffffff",
                handleColor = "#ffffff",
                labelColor = "#ffffff",
                labelBackground = "rgba(0,0,0,0.6)",
                showLabels = true,
            } = options;

            const ratio = position / 100;

            if (backgroundColor !== "transparent") {
                ctx.fillStyle = backgroundColor;
                ctx.fillRect(0, 0, W, H);
            }

            drawFit(ctx, afterImg, W, H, transform);

            ctx.save();
            ctx.beginPath();
            if (orientation === "horizontal") {
                ctx.rect(0, 0, W * ratio, H);
            } else {
                ctx.rect(0, 0, W, H * ratio);
            }
            ctx.clip();
            drawFit(ctx, beforeImg, W, H, transform);
            ctx.restore();

            ctx.fillStyle = dividerColor;
            if (orientation === "horizontal") {
                ctx.fillRect(W * ratio - 2, 0, 4, H);
            } else {
                ctx.fillRect(0, H * ratio - 2, W, 4);
            }

            const hx = orientation === "horizontal" ? W * ratio : W / 2;
            const hy = orientation === "horizontal" ? H / 2 : H * ratio;
            ctx.beginPath();
            ctx.arc(hx, hy, 18, 0, Math.PI * 2);
            ctx.fillStyle = handleColor;
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#0f1115";
            ctx.stroke();

            if (showLabels) {
                ctx.font = "600 14px system-ui, sans-serif";
                ctx.fillStyle = labelBackground;
                roundRect(ctx, 12, 12, 64, 28, 6);
                ctx.fill();
                ctx.fillStyle = labelColor;
                ctx.fillText("BEFORE", 22, 31);

                const ay = orientation === "vertical" ? H - 40 : 12;
                ctx.fillStyle = labelBackground;
                roundRect(ctx, 12, ay, 64, 28, 6);
                ctx.fill();
                ctx.fillStyle = labelColor;
                ctx.fillText("AFTER", 22, ay + 19);
            }

            return canvas;
        },
    );
}

export function canvasToBlob(canvas: HTMLCanvasElement, quality = 0.92): Promise<Blob | null> {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), "image/png", quality);
    });
}
