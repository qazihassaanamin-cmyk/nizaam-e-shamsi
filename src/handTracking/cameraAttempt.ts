// Each permission attempt exclusively owns its resources. Adoption after
// cancellation immediately releases the late resource, not the current attempt.
export class CameraAttempt {
  private disposed = false;
  private cleanups: (() => void)[] = [];

  get cancelled() { return this.disposed; }

  own(cleanup: () => void) {
    if (this.disposed) {
      this.runCleanup(cleanup);
      return false;
    }
    this.cleanups.push(cleanup);
    return true;
  }

  private runCleanup(cleanup: () => void) {
    try { cleanup(); }
    catch (error) { console.warn("Camera resource cleanup failed.", error); }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const cleanup of this.cleanups.reverse()) this.runCleanup(cleanup);
    this.cleanups = [];
  }
}

export class CameraSessions {
  private current: CameraAttempt | null = null;

  begin() {
    if (this.current) return null;
    const attempt = new CameraAttempt();
    this.current = attempt;
    return attempt;
  }

  owns(attempt: CameraAttempt) {
    return this.current === attempt && !attempt.cancelled;
  }

  finish(attempt: CameraAttempt) {
    const wasCurrent = this.current === attempt;
    if (wasCurrent) this.current = null;
    attempt.dispose();
    return wasCurrent;
  }

  stop() {
    if (this.current) this.finish(this.current);
  }

  get running() { return this.current !== null; }
}
