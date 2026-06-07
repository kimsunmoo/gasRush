import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <main className="fixed inset-0 flex items-center justify-center bg-black p-6 text-white">
        <div className="max-w-xl text-center">
          <h1 className="text-3xl font-bold text-fuel-low">앗, 오류 발생</h1>
          <p className="mt-2 text-sm text-white/60">
            예기치 못한 문제로 화면이 멈췄습니다. 새로고침해서 다시 시작해 주세요.
          </p>
          <pre className="mt-6 max-h-48 overflow-auto rounded-lg bg-white/5 p-3 text-left text-xs text-white/70">
            {error.message}
          </pre>
          <button
            type="button"
            onClick={() => location.reload()}
            className="mt-6 rounded-lg bg-fuel-high px-6 py-3 font-bold text-black"
          >
            새로고침
          </button>
        </div>
      </main>
    );
  }
}
