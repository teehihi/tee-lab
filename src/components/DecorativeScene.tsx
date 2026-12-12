import { Component, Suspense, type ReactNode } from "react";

/** An optional WebGL scene (or its lazy-loaded code) must not crash the page. */
export class DecorativeScene extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}
