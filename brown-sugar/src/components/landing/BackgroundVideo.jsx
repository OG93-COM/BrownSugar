"use client";

import { useEffect, useRef } from "react";

/**
 * Full-screen background video, played ONCE then frozen.
 * - autoplay + muted + playsInline (muted is forced in JS: React does not
 *   always render the attribute in server HTML, and iOS then blocks autoplay).
 * - freezeAt (seconds): the video pauses on that frame and stays there.
 *   null = play to the very end and stay on the last frame.
 */
export default function BackgroundVideo({ src, freezeAt = null }) {
  const videoRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    let frameHandle = null;

    // Stop on the final frame and never restart.
    const hold = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      video.pause();
      if (freezeAt != null) video.currentTime = freezeAt;
    };

    // Precise stop: checks every decoded frame (Chrome, Safari, Edge).
    const watchFrames = (_now, meta) => {
      if (doneRef.current) return;
      if (meta.mediaTime >= freezeAt) {
        hold();
        return;
      }
      frameHandle = video.requestVideoFrameCallback(watchFrames);
    };

    // Fallback (Firefox): ~4 checks per second.
    const onTimeUpdate = () => {
      if (video.currentTime >= freezeAt) hold();
    };

    const useFrameCallback = freezeAt != null && "requestVideoFrameCallback" in video;
    if (useFrameCallback) frameHandle = video.requestVideoFrameCallback(watchFrames);
    else if (freezeAt != null) video.addEventListener("timeupdate", onTimeUpdate);

    // Without freezeAt: when the video ends it stays on its last frame.
    const onEnded = () => {
      doneRef.current = true;
    };
    video.addEventListener("ended", onEnded);

    // Autoplay blocked (e.g. iOS low-power mode): show the final frame directly.
    const showFinalFrame = () => {
      doneRef.current = true;
      const goToEnd = () => {
        video.currentTime = freezeAt ?? Math.max(video.duration - 0.05, 0);
      };
      if (video.readyState >= 1) goToEnd();
      else video.addEventListener("loadedmetadata", goToEnd, { once: true });
    };

    if (!doneRef.current) video.play().catch(showFinalFrame);

    return () => {
      if (frameHandle !== null && "cancelVideoFrameCallback" in video) {
        video.cancelVideoFrameCallback(frameHandle);
      }
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
    };
  }, [freezeAt]);

  return (
    <div className="stage__media" aria-hidden="true">
      <video
        ref={videoRef}
        className="stage__video"
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className="stage__overlay" />
    </div>
  );
}