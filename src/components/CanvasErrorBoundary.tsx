import React from 'react';

interface Props {
  children: React.ReactNode;
  onFallback: () => void;
}

interface State {
  hasError: boolean;
}

export class CanvasErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFallback();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#FAF6F0] p-6 text-center text-[#1F3A2E]">
          <div>
            <p className="font-display text-2xl font-bold">Switching to Classic View...</p>
            <p className="mt-2 text-sm text-[#5E7B6A]">
              WebGL isn&apos;t available on this device right now.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
