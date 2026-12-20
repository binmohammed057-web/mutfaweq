import React from 'react';
import { RefreshIcon } from './Icons';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('UI ErrorBoundary caught:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] p-6 text-center" dir="rtl">
          <div className="max-w-md w-full bg-white rounded-2xl border border-[#DCE6F3] p-8 soft-panel-shadow">
            <h1 className="text-xl font-bold text-[#15366B] mb-2">حدث خطأ غير متوقع</h1>
            <p className="text-sm text-[#4B607C] mb-6 leading-relaxed">
              نعتذر عن هذا الخلل المؤقت. يمكنك إعادة تحميل الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-semibold hover:bg-[#2166C1] transition-colors cursor-pointer"
            >
              <RefreshIcon className="w-4 h-4" />
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
