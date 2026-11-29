import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  isQuotaError: boolean;
  isPermissionError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      isQuotaError: false,
      isPermissionError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const raw = error?.message || 'Unexpected error';
    const isQuotaError =
      raw.includes('Quota exceeded') || raw.includes('Free daily read units');
    const isPermissionError =
      raw.includes('Missing or insufficient permissions') ||
      raw.includes('PERMISSION_DENIED');

    let readable = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
      if (parsed?.error) {
        readable = `${parsed.error}${parsed.path ? ` (${parsed.operationType || 'op'}: ${parsed.path})` : ''}`;
      }
    } catch {
      // Keep raw message if not JSON
    }

    return {
      hasError: true,
      errorMessage: readable,
      isQuotaError,
      isPermissionError,
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('NEXUS ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060A12] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl bg-[#0B1221] border border-rose-500/40 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <div>
                <div className="text-xs font-mono uppercase tracking-widest">
                  NEXUS SYSTEM GUARD
                </div>
                <h1 className="font-display text-lg font-bold text-white">
                  {this.state.isQuotaError
                    ? 'Đã vượt hạn mức Firestore miễn phí'
                    : this.state.isPermissionError
                      ? 'Từ chối quyền truy cập dữ liệu (Security Rules)'
                      : 'Hệ thống gặp sự cố bất ngờ'}
                </h1>
              </div>
            </div>

            <p className="text-xs font-mono text-slate-300 bg-black/40 border border-white/10 rounded-lg p-3 break-words">
              {this.state.errorMessage}
            </p>

            {this.state.isQuotaError && (
              <p className="text-xs text-amber-300">
                Hạn mức đọc/ghi miễn phí sẽ tự động đặt lại vào ngày hôm sau. Bạn có thể tiếp tục ở chế độ ngoại tuyến hoặc nâng cấp gói Spark/Blaze trong Firebase Console.
              </p>
            )}

            <button
              onClick={() => {
                this.setState({
                  hasError: false,
                  errorMessage: '',
                  isQuotaError: false,
                  isPermissionError: false,
                });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold uppercase tracking-wider"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khởi động lại Terminal
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
