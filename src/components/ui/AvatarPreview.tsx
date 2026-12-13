"use client";

import type { AvatarProfile } from "@/lib/types";

interface AvatarPreviewProps {
  profile: AvatarProfile;
  size?: "small" | "large";
}

export function AvatarPreview({ profile, size = "small" }: AvatarPreviewProps) {
  if (size === "large") {
    return (
      <div className="mini-avatar-large" aria-hidden="true">
        <div className="la-hair" style={{ background: profile.hair }} />
        <div className="la-head" style={{ background: profile.skin }} />
        <div className="la-eye left" />
        <div className="la-eye right" />
        <div className="la-cheek left" />
        <div className="la-cheek right" />
        <div className="la-body" style={{ background: profile.outfit }} />
      </div>
    );
  }

  return (
    <span className="pixel-avatar" aria-hidden="true">
      <span className="avatar-hair" style={{ background: profile.hair }} />
      <span className="avatar-head" style={{ background: profile.skin }} />
      <span className="avatar-eye left" />
      <span className="avatar-eye right" />
      <span className="avatar-body" style={{ background: profile.outfit }} />
    </span>
  );
}
