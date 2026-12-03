import { forwardRef, useImperativeHandle, useMemo } from "react";
import { canvasToBlob, getSnapshotCanvas } from "../export";
import { useCompareSlider } from "../hooks/use-compare-slider";
import type { CompareSliderProps, CompareSliderRef, SnapshotOptions } from "../types";

export const CompareSlider = forwardRef<CompareSliderRef, CompareSliderProps>(
    function CompareSlider(
        {
            before,
            after,
            position: controlledPosition,
            onPositionChange,
            orientation = "horizontal",
            showLabels = true,
            beforeLabel = "BEFORE",
            afterLabel = "AFTER",
            className = "",
            style,
            disabled = false,
            altBefore = "Before",
            altAfter = "After",
        },
        ref,
    ) {
        const {
            containerRef,
            position,
            isDragging,
            transform,
            handlePointerDown,
            handlePointerMove,
            handlePointerUp,
            handleKeyDown,
            setPosition,
            zoomBy,
            reset,
        } = useCompareSlider({
            initialPosition: controlledPosition ?? 50,
            orientation,
            disabled,
            onPositionChange,
        });

        useImperativeHandle(
            ref,
            (): CompareSliderRef => ({
                getPosition: () => position,
                setPosition,
                reset,
                zoomIn: () => zoomBy(1.2),
                zoomOut: () => zoomBy(1 / 1.2),
                getSnapshotBlob: async (options?: SnapshotOptions) => {
                    const canvas = await getSnapshotCanvas(
                        before,
                        after,
                        position,
                        orientation,
                        transform,
                        options,
                    );
                    if (!canvas) return null;
                    return canvasToBlob(canvas);
                },
            }),
            [before, after, position, orientation, transform, setPosition, zoomBy, reset],
        );

        const displayPosition = controlledPosition ?? position;

        const beforeClip = useMemo(() => {
            return orientation === "vertical"
                ? `inset(0 0 ${100 - displayPosition}% 0)`
                : `inset(0 ${100 - displayPosition}% 0 0)`;
        }, [displayPosition, orientation]);

        const imgTransform = `translate(${transform.offsetX}px, ${transform.offsetY}px) scale(${transform.scale})`;

        const imageBaseStyle: React.CSSProperties = {
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain", // ✅ 100% visible, no crop
            display: "block",
            pointerEvents: "none",
            userSelect: "none",
            transform: imgTransform,
            transformOrigin: "center center",
        };

        const dividerStyle: React.CSSProperties =
            orientation === "vertical"
                ? {
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: `${displayPosition}%`,
                      height: 2,
                      transform: "translateY(-1px)",
                      background: "#ffffff",
                      pointerEvents: "none",
                      zIndex: 5,
                  }
                : {
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: `${displayPosition}%`,
                      width: 2,
                      transform: "translateX(-1px)",
                      background: "#ffffff",
                      pointerEvents: "none",
                      zIndex: 5,
                  };

        const handleStyle: React.CSSProperties =
            orientation === "vertical"
                ? {
                      position: "absolute",
                      left: "50%",
                      top: `${displayPosition}%`,
                      transform: "translate(-50%, -50%)",
                  }
                : {
                      position: "absolute",
                      top: "50%",
                      left: `${displayPosition}%`,
                      transform: "translate(-50%, -50%)",
                  };

        return (
            <div
                ref={containerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleKeyDown}
                className={`relative w-full h-full overflow-hidden select-none ${
                    isDragging ? "cursor-grabbing" : ""
                } ${className}`}
                style={{
                    touchAction: "none",
                    cursor: isDragging
                        ? "grabbing"
                        : orientation === "vertical"
                          ? "ns-resize"
                          : "ew-resize",
                    ...style,
                }}
                role="slider"
                aria-label="Image comparison slider"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(displayPosition)}
                aria-orientation={orientation}
                tabIndex={0}
            >
                {/* AFTER = base layer */}
                <img src={after} alt={altAfter} draggable={false} style={imageBaseStyle} />

                {/* BEFORE = clipped layer */}
                <img
                    src={before}
                    alt={altBefore}
                    draggable={false}
                    style={{ ...imageBaseStyle, clipPath: beforeClip }}
                />

                {/* Divider */}
                <div style={dividerStyle} />

                {/* Handle — its own pointerdown → always slider, never pan */}
                <div
                    style={handleStyle}
                    onPointerDown={(e) => {
                        e.stopPropagation();
                        const el = containerRef.current;
                        if (!el) return;
                        el.setPointerCapture(e.pointerId);
                        const rect = el.getBoundingClientRect();
                        const raw =
                            orientation === "vertical"
                                ? ((e.clientY - rect.top) / rect.height) * 100
                                : ((e.clientX - rect.left) / rect.width) * 100;
                        setPosition(raw);
                    }}
                    className="z-10 flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-lg ring-2 ring-black/20 outline-none focus-visible:ring-blue-500 cursor-grab active:cursor-grabbing"
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-black"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        {orientation === "vertical" ? (
                            <>
                                <path d="M10 8l4-4 4 4" />
                                <path d="M10 16l4 4 4-4" />
                            </>
                        ) : (
                            <>
                                <path d="M10 8l-4 4 4 4" />
                                <path d="M14 8l4 4-4 4" />
                            </>
                        )}
                    </svg>
                </div>

                {/* Labels */}
                {showLabels && (
                    <>
                        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md bg-black/60 text-white text-xs font-semibold pointer-events-none">
                            {beforeLabel}
                        </span>
                        <span
                            className={
                                orientation === "vertical"
                                    ? "absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-md bg-black/60 text-white text-xs font-semibold pointer-events-none"
                                    : "absolute top-3 right-3 z-10 px-2.5 py-1 rounded-md bg-black/60 text-white text-xs font-semibold pointer-events-none"
                            }
                        >
                            {afterLabel}
                        </span>
                    </>
                )}
            </div>
        );
    },
);
