import React from "react";
type Props = { children: React.ReactNode; fallback?: React.ReactNode; };
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Error caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <div>⚠️ Component failed, hidden for now.</div>;
    }
    return this.props.children;
  }
}

export default ErrorBoundary;