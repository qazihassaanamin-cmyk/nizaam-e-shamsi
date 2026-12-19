import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application rendering failed", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-shell" role="alert">
          <section className="launch-state">
            <p className="eyebrow">Application unavailable</p>
            <h1>The Solar System could not be opened.</h1>
            <p className="launch-copy">
              Refresh the page to try again.
            </p>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
