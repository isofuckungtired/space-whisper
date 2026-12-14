"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Move } from "lucide-react";
import { controlState } from "@/lib/controls";

export default function VirtualJoystick() {
  const knobRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);
  const [active, setActive] = useState(false);

  const reset = useCallback(() => {
    activePointer.current = null;
    controlState.joystickX = 0;
    controlState.joystickZ = 0;
    setActive(false);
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
    const maxRadius = rect.width * 0.38;
    const deadZone = 0.12;
    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;
    const distance = Math.hypot(dx, dy);

    if (distance > maxRadius) {
      dx = (dx / distance) * maxRadius;
      dy = (dy / distance) * maxRadius;
    }

    const nx = dx / maxRadius;
    const ny = dy / maxRadius;
    const mag = Math.hypot(nx, ny);
    if (mag < deadZone) {
      controlState.joystickX = 0;
      controlState.joystickZ = 0;
    } else {
      const scaled = (mag - deadZone) / (1 - deadZone);
      controlState.joystickX = (nx / mag) * scaled;
      controlState.joystickZ = (ny / mag) * scaled;
    }

    if (knobRef.current) {
      knobRef.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    }
  };

  return (
    <div
      className={`mobile-joystick ${active ? "active" : ""}`}
      role="group"
      aria-label="虛擬搖桿：拖曳以移動角色"
      onPointerDown={(event) => {
        activePointer.current = event.pointerId;
        setActive(true);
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
      onLostPointerCapture={reset}
    >
      <div ref={knobRef} className="joystick-knob">
        <Move size={19} />
      </div>
    </div>
  );
}
