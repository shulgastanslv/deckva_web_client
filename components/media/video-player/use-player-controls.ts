"use client";

import * as React from "react";
import {
  createPlayerControls,
  type PlayerControls,
  type PlayerControlsInput,
} from "./controls";

export function usePlayerControls(input: PlayerControlsInput): PlayerControls {
  const apiRef = React.useRef<PlayerControls | null>(null);
  React.useLayoutEffect(() => {
    apiRef.current = createPlayerControls(input);
  });

  const togglePlay = React.useCallback((showCue?: boolean) => {
    apiRef.current?.togglePlay(showCue);
  }, []);
  const seekTo = React.useCallback((time: number, recordBookmark?: boolean) => {
    apiRef.current?.seekTo(time, recordBookmark);
  }, []);
  const jumpBackToBookmark = React.useCallback(() => {
    apiRef.current?.jumpBackToBookmark();
  }, []);
  const cycleSpeed = React.useCallback(() => {
    apiRef.current?.cycleSpeed();
  }, []);
  const toggleFullscreen = React.useCallback(() => {
    apiRef.current?.toggleFullscreen();
  }, []);
  const togglePiP = React.useCallback(() => {
    apiRef.current?.togglePiP();
  }, []);
  const handleRailPointerMove = React.useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    apiRef.current?.handleRailPointerMove(event);
  }, []);
  const handleRailPointerDown = React.useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    apiRef.current?.handleRailPointerDown(event);
  }, []);
  const handleRailPointerUp = React.useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    apiRef.current?.handleRailPointerUp(event);
  }, []);
  const handleRailPointerLeave = React.useCallback(() => {
    apiRef.current?.handleRailPointerLeave();
  }, []);
  const handleStageClick = React.useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    apiRef.current?.handleStageClick(event);
  }, []);
  const handleKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    apiRef.current?.handleKeyDown(event);
  }, []);

  return {
    togglePlay,
    seekTo,
    jumpBackToBookmark,
    cycleSpeed,
    toggleFullscreen,
    togglePiP,
    handleRailPointerMove,
    handleRailPointerDown,
    handleRailPointerUp,
    handleRailPointerLeave,
    handleStageClick,
    handleKeyDown,
  };
}
