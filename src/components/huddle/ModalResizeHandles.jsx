// components/ModalResizeHandles.jsx
import React from "react";

export default function ModalResizeHandles({ startResize }) {
  const resizeDirections = [
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
    "top",
    "bottom",
    "left",
    "right",
  ];

  const getHandleClass = (direction) => {
    switch (direction) {
      case "top-left":
        return "top-0 left-0 w-3 h-3 cursor-nw-resize";
      case "top-right":
        return "top-0 right-0 w-3 h-3 cursor-ne-resize";
      case "bottom-left":
        return "bottom-0 left-0 w-3 h-3 cursor-sw-resize";
      case "bottom-right":
        return "bottom-0 right-0 w-3 h-3 cursor-se-resize";
      case "top":
        return "top-0 left-3 right-3 h-3 cursor-ns-resize";
      case "bottom":
        return "bottom-0 left-3 right-3 h-3 cursor-ns-resize";
      case "left":
        return "left-0 top-3 bottom-3 w-3 cursor-ew-resize";
      case "right":
        return "right-0 top-3 bottom-3 w-3 cursor-ew-resize";
      default:
        return "";
    }
  };

  return (
    <>
      {resizeDirections.map((direction) => (
        <div
          key={direction}
          className={`absolute z-50 ${getHandleClass(direction)}`}
          onMouseDown={(e) => startResize(e, direction)}
        />
      ))}
    </>
  );
}
