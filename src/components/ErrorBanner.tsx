import { AlertCircle } from 'lucide-react';

interface ErrorBannerProps {
  message: string | null | undefined;
  requestId?: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, requestId, onDismiss }: ErrorBannerProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div>
          <p className="font-medium">{message}</p>
          {requestId && (
            <p className="mt-0.5 font-mono text-[11px] text-rose-600">
              Request ID: {requestId}
            </p>
          )}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 text-xs font-medium text-rose-700 hover:underline"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
