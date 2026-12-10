import { ApiError } from './api-error';
import type { ApiErrorCode } from './api-error';

/** Every code in the generated types; a new server code fails typecheck until it is added here. */
const KNOWN_CODES: Record<ApiErrorCode, true> = {
  VALIDATION_ERROR: true,
  UNAUTHENTICATED: true,
  FORBIDDEN: true,
  MFA_REQUIRED: true,
  NOT_FOUND: true,
  PAYLOAD_TOO_LARGE: true,
  UNSUPPORTED_MEDIA_TYPE: true,
  SLUG_TAKEN: true,
  CATEGORY_IN_USE: true,
  SKU_TAKEN: true,
  STOCK_CHANGED: true,
  OUT_OF_STOCK: true,
  CART_FULL: true,
  CART_EMPTY: true,
  CART_NOT_READY: true,
  CART_CHANGED: true,
  SHIPPING_RATE_CHANGED: true,
  IDEMPOTENCY_KEY_REUSED: true,
  CHECKOUT_IN_PROGRESS: true,
  DOWNLOAD_LIMIT_REACHED: true,
  ADDRESS_BOOK_FULL: true,
  ACCOUNT_HAS_OPEN_ORDERS: true,
  RATE_LIMITED: true,
  SHIPPING_PROVIDER_ERROR: true,
  PAYMENT_PROVIDER_ERROR: true,
  INVALID_STATUS_TRANSITION: true,
  REFUND_NOT_SUPPORTED: true,
  PARTIAL_REFUND_NOT_SUPPORTED: true,
  REFUND_TOO_LARGE: true,
  INTERNAL_ERROR: true,
};

/** Codes the client adds for failures that never reached the API. */
type ClientErrorCode = 'NETWORK_ERROR';

export type ErrorMessageKey = `errors.${ApiErrorCode | ClientErrorCode}`;

function isKnownCode(code: string): code is ApiErrorCode {
  return Object.hasOwn(KNOWN_CODES, code);
}

/**
 * The `messages` key to show for any thrown error: `t(errorMessageKey(error))`. A code this build
 * doesn't know yet (the server shipped first) falls back to INTERNAL_ERROR.
 */
export function errorMessageKey(error: unknown): ErrorMessageKey {
  if (error instanceof ApiError) {
    return isKnownCode(error.code) ? `errors.${error.code}` : 'errors.INTERNAL_ERROR';
  }
  // fetch rejects with a TypeError when the request never got a response.
  if (error instanceof TypeError) return 'errors.NETWORK_ERROR';
  return 'errors.INTERNAL_ERROR';
}
