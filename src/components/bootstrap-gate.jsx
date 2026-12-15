import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";

const BootstrapGate = ({ isBootstrapping, error, onRetry, t }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f1f5f9] text-[#1e293b] p-4">
      {error ? (
        <div
          data-testid="bootstrap-error"
          role="alert"
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center space-y-4"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="m-0 text-lg font-bold text-slate-900">
              {t(error.titleKey || "bootstrapErrorHeading")}
            </h1>
            <p className="m-0 text-sm text-slate-500">
              {t(error.messageKey || "errUnknownMsg")}
            </p>
          </div>
          <button
            type="button"
            data-testid="bootstrap-retry"
            data-accent-bg="true"
            onClick={onRetry}
            disabled={isBootstrapping}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white border-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
          >
            <RefreshCw className="w-4 h-4" />
            {t("retryButton")}
          </button>
        </div>
      ) : (
        <div
          data-testid="bootstrap-loading"
          role="status"
          aria-live="polite"
          className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-center space-y-3"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <div className="space-y-1">
            <p className="m-0 text-base font-semibold text-slate-900">
              {t("bootstrappingTitle")}
            </p>
            <p className="m-0 text-xs text-slate-500">
              {t("bootstrappingSubtitle")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BootstrapGate;
