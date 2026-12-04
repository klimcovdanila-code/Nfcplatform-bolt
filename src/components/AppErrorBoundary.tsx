import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NFC Platform: application render failed:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="grid min-h-screen place-items-center bg-ink-50 p-6">
          <section className="w-full max-w-xl rounded-3xl border border-rose-100 bg-white p-7 shadow-card">
            <div className="text-xs font-bold uppercase tracking-wider text-rose-600">
              Ошибка запуска
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900">
              Приложение не смогло загрузиться
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              Вместо пустого экрана показана причина сбоя. Скопируйте это сообщение для диагностики.
            </p>
            <pre className="mt-5 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-ink-50 p-4 text-xs text-ink-700">
              {this.state.error.message || 'Неизвестная ошибка JavaScript'}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white hover:bg-ink-800"
            >
              Перезагрузить приложение
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
