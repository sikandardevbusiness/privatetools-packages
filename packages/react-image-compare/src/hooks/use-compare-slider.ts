import { useCallback, useEffect, useRef, useState } from "react";
import type { Orientation, SliderTransform } from "../types";

interface UseCompareSliderOptions {
    initialPosition?: number;
    orientation: Orientation;
    disabled?: boolean;
    onPositionChange?: (position: number) => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

export function useCompareSlider({
    initialPosition = 50,
    orientation,
    disabled = false,
    onPositionChange,
}: UseCompareSliderOptions) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [position, setPositionState] = useState(initialPosition);
    const [isDragging, setIsDragging] = useState(false);

    const [transform, setTransform] = useState<SliderTransform>({
        scale: 1,
        offsetX: 0,
        offsetY: 0,
    });

    // 'slider' = move divider, 'pan' = move images (only when zoomed)
    const dragModeRef = useRef<"slider" | "pan">("slider");
    const panStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

    // Keep latest values available inside stable listeners
    const stateRef = useRef({ position, transform, orientation });
    stateRef.current = { position, transform, orientation };

    const setPosition = useCallback(
        (raw: number) => {
            const clamped = Math.min(100, Math.max(0, raw));
            setPositionState(clamped);
            onPositionChange?.(clamped);
        },
        [onPositionChange],
    );

    const updateFromPointer = useCallback(
        (clientX: number, clientY: number) => {
            const el = containerRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const { orientation: ori } = stateRef.current;
            const raw =
                ori === "vertical"
                    ? ((clientY - rect.top) / rect.height) * 100
                    : ((clientX - rect.left) / rect.width) * 100;
            setPosition(raw);
        },
        [setPosition],
    );

    const clampPan = useCallback((ox: number, oy: number, scale: number) => {
        const el = containerRef.current;
        if (!el) return { ox, oy };
        const rect = el.getBoundingClientRect();
        const maxX = Math.max(0, ((scale - 1) * rect.width) / 2);
        const maxY = Math.max(0, ((scale - 1) * rect.height) / 2);
        return {
            ox: Math.min(maxX, Math.max(-maxX, ox)),
            oy: Math.min(maxY, Math.max(-maxY, oy)),
        };
    }, []);

    const handlePointerDown = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (disabled) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setIsDragging(true);

            const { transform: t } = stateRef.current;
            if (t.scale > 1) {
                // zoomed → pan the images
                dragModeRef.current = "pan";
                panStartRef.current = {
                    x: e.clientX,
                    y: e.clientY,
                    ox: t.offsetX,
                    oy: t.offsetY,
                };
            } else {
                // normal → move slider
                dragModeRef.current = "slider";
                updateFromPointer(e.clientX, e.clientY);
            }
        },
        [disabled, updateFromPointer],
    );

    const handlePointerMove = useCallback(
        (e: React.PointerEvent<HTMLDivElement>) => {
            if (!isDragging || disabled) return;

            if (dragModeRef.current === "pan") {
                const start = panStartRef.current;
                const { transform: t } = stateRef.current;
                const next = clampPan(
                    start.ox + (e.clientX - start.x),
                    start.oy + (e.clientY - start.y),
                    t.scale,
                );
                setTransform((prev) => ({ ...prev, offsetX: next.ox, offsetY: next.oy }));
            } else {
                updateFromPointer(e.clientX, e.clientY);
            }
        },
        [isDragging, disabled, updateFromPointer, clampPan],
    );

    const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        setIsDragging(false);
        dragModeRef.current = "slider";
        try {
            e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }
    }, []);

    // ✅ Wheel zoom (non-passive so preventDefault works)
    useEffect(() => {
        const el = containerRef.current;
        if (!el || disabled) return;

        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            const rect = el.getBoundingClientRect();
            const cx = e.clientX - rect.left - rect.width / 2;
            const cy = e.clientY - rect.top - rect.height / 2;

            const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;

            setTransform((prev) => {
                const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
                const k = nextScale / prev.scale;
                const raw = clampPan(
                    cx - (cx - prev.offsetX) * k,
                    cy - (cy - prev.offsetY) * k,
                    nextScale,
                );
                return { scale: nextScale, offsetX: raw.ox, offsetY: raw.oy };
            });
        };

        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [disabled, clampPan]);

    const zoomBy = useCallback(
        (factor: number) => {
            setTransform((prev) => {
                const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
                const k = nextScale / prev.scale;
                const raw = clampPan(prev.offsetX * k, prev.offsetY * k, nextScale);
                return { scale: nextScale, offsetX: raw.ox, offsetY: raw.oy };
            });
        },
        [clampPan],
    );

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLDivElement>) => {
            if (disabled) return;
            const step = e.shiftKey ? 10 : 2;
            if (["ArrowLeft", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                setPosition(stateRef.current.position - step);
            } else if (["ArrowRight", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                setPosition(stateRef.current.position + step);
            } else if (e.key === "Home") {
                e.preventDefault();
                setPosition(0);
            } else if (e.key === "End") {
                e.preventDefault();
                setPosition(100);
            } else if (e.key === "+" || e.key === "=") {
                e.preventDefault();
                zoomBy(1.2);
            } else if (e.key === "-") {
                e.preventDefault();
                zoomBy(1 / 1.2);
            } else if (e.key === "0") {
                e.preventDefault();
                setTransform({ scale: 1, offsetX: 0, offsetY: 0 });
            }
        },
        [disabled, setPosition, zoomBy],
    );

    const reset = useCallback(() => {
        setPosition(50);
        setTransform({ scale: 1, offsetX: 0, offsetY: 0 });
    }, [setPosition]);

    return {
        containerRef,
        position,
        isDragging,
        transform,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
        handleKeyDown,
        setPosition,
        setTransform,
        zoomBy,
        reset,
    };
}
