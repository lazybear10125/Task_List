export const ERROR_CODES = {
  CONFLICT: "CONFLICT",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  SERVER_ERROR: "SERVER_ERROR",
  NETWORK_ERROR: "NETWORK_ERROR",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
};

export class RepositoryError extends Error {
  constructor({
    status = null,
    code = ERROR_CODES.UNKNOWN_ERROR,
    message = "",
    isNetworkError = false,
  } = {}) {
    super(message || code);
    this.name = "RepositoryError";
    this.status = status;
    this.code = code;
    this.isNetworkError = isNetworkError;
  }
}

const STATUS_MAPPING = {
  401: {
    code: ERROR_CODES.UNAUTHORIZED,
    titleKey: "errUnauthorizedTitle",
    messageKey: "errUnauthorizedMsg",
  },
  403: {
    code: ERROR_CODES.FORBIDDEN,
    titleKey: "errForbiddenTitle",
    messageKey: "errForbiddenMsg",
  },
  404: {
    code: ERROR_CODES.NOT_FOUND,
    titleKey: "errNotFoundTitle",
    messageKey: "errNotFoundMsg",
  },
  409: {
    code: ERROR_CODES.CONFLICT,
    titleKey: "errConflictTitle",
    messageKey: "errConflictMsg",
  },
  422: {
    code: ERROR_CODES.VALIDATION_ERROR,
    titleKey: "errValidationTitle",
    messageKey: "errValidationMsg",
  },
};

const CODE_MAPPING = {
  [ERROR_CODES.CONFLICT]: STATUS_MAPPING[409],
  [ERROR_CODES.VALIDATION_ERROR]: STATUS_MAPPING[422],
  [ERROR_CODES.UNAUTHORIZED]: STATUS_MAPPING[401],
  [ERROR_CODES.FORBIDDEN]: STATUS_MAPPING[403],
  [ERROR_CODES.NOT_FOUND]: STATUS_MAPPING[404],
  [ERROR_CODES.SERVER_ERROR]: {
    code: ERROR_CODES.SERVER_ERROR,
    titleKey: "errServerTitle",
    messageKey: "errServerMsg",
  },
  [ERROR_CODES.NETWORK_ERROR]: {
    code: ERROR_CODES.NETWORK_ERROR,
    titleKey: "errNetworkTitle",
    messageKey: "errNetworkMsg",
  },
  [ERROR_CODES.UNKNOWN_ERROR]: {
    code: ERROR_CODES.UNKNOWN_ERROR,
    titleKey: "errUnknownTitle",
    messageKey: "errUnknownMsg",
  },
};

const NETWORK_ERROR_CODES = new Set([
  "NETWORK_ERROR",
  "ERR_NETWORK",
  "ECONNABORTED",
  "ETIMEDOUT",
  "ECONNREFUSED",
]);

const isLikelyNetworkError = (error) => {
  if (!error || typeof error !== "object") return false;
  if (error.isNetworkError === true) return true;
  if (NETWORK_ERROR_CODES.has(String(error.code || "").toUpperCase())) {
    return true;
  }
  if (error.status === 0) return true;

  const rawMsg = String(error.message || "").toLowerCase();
  if (
    error.name === "TypeError" &&
    (rawMsg.includes("failed to fetch") ||
      rawMsg.includes("networkerror") ||
      rawMsg.includes("network request failed") ||
      rawMsg.includes("load failed"))
  ) {
    return true;
  }

  return (
    rawMsg.includes("network error") ||
    rawMsg.includes("failed to fetch") ||
    rawMsg.includes("err_internet_disconnected")
  );
};

export const normalizeAppError = (error) => {
  const rawStatus =
    error?.status ?? error?.statusCode ?? error?.response?.status ?? null;
  const numericStatus =
    typeof rawStatus === "number" && Number.isFinite(rawStatus)
      ? rawStatus
      : null;

  if (numericStatus && STATUS_MAPPING[numericStatus]) {
    const entry = STATUS_MAPPING[numericStatus];
    return {
      status: numericStatus,
      code: entry.code,
      titleKey: entry.titleKey,
      messageKey: entry.messageKey,
    };
  }

  if (numericStatus && numericStatus >= 500) {
    return {
      status: numericStatus,
      ...CODE_MAPPING[ERROR_CODES.SERVER_ERROR],
    };
  }

  if (isLikelyNetworkError(error)) {
    return {
      status: 0,
      ...CODE_MAPPING[ERROR_CODES.NETWORK_ERROR],
    };
  }

  const normalizedCode = String(error?.code || "").toUpperCase();
  if (normalizedCode && CODE_MAPPING[normalizedCode]) {
    return {
      status: numericStatus,
      ...CODE_MAPPING[normalizedCode],
    };
  }

  return {
    status: numericStatus,
    ...CODE_MAPPING[ERROR_CODES.UNKNOWN_ERROR],
  };
};

export const formatUserError = (error, t) => {
  const mapped = normalizeAppError(error);
  return {
    ...mapped,
    title: typeof t === "function" ? t(mapped.titleKey) : mapped.titleKey,
    message: typeof t === "function" ? t(mapped.messageKey) : mapped.messageKey,
  };
};
