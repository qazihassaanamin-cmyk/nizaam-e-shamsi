export function createSelfieCameraConstraints(): MediaStreamConstraints {
  return {
    audio: false,
    video: {
      facingMode: { exact: "user" },
      width: { ideal: 320, max: 640 },
      height: { ideal: 240, max: 480 },
      frameRate: { ideal: 15, max: 20 },
    },
  };
}

export function isUserFacingCamera(facingMode: string | undefined) {
  return facingMode === undefined || facingMode === "user";
}
