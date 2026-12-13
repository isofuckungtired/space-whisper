"use client";

import { useCallback, useEffect, useRef } from "react";
import { Move } from "lucide-react";
import { controlState } from "@/lib/controls";

export default function VirtualJoystick() {
  const knobRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);

  const reset = useCallback(() => {
    activePointer.current = null;
    controlState.joystickX = 0;
    controlState.joystickZ = 0;
    if (knobRef.current) {
      knobRef.current.style.transform = "translate(-50%, -50%)";
    }
  }, []);

  useEffect(() => {
    return () => {
      controlState.joystickX = 0;
      controlState.joystickZ = 0;
    };
  }, []);

  const updateFromPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.34;
    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;
    const distance = Math.hypot(dx, dy);

    if (distance > maxRadius) {
      dx = (dx / distance) * maxRadius;
      dy = (dy / distance) * maxRadius;
    }

    controlState.joystickX = dx / maxRadius;
    controlState.joystickZ = dy / maxRadius;

    if (knobRef.current) {
      knobRef.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    }
  };

  return (
    <div
      className="mobile-joystick"
      role="group"
      aria-label="虛擬搖桿：拖曳以移動角色"
      onPointerDown={(event) => {
        activePointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromPointer(event);
      }}
      onPointerMove={(event) => {
        if (activePointer.current !== event.pointerId) return;
        updateFromPointer(event);
      }}
      onPointerUp={(event) => {
        if (activePointer.current !== event.pointerId) return;
        event.currentTarget.releasePointerCapture(event.pointerId);
        reset();
      }}
      onPointerCancel={reset}
    >
      <div ref={knobRef} className="joystick-knob">
        <Move size={19} />
      </div>
    </div>
  );
}
