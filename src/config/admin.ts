/** Where the admin area lives: outside the localized store, so client and server code share it. */
export const ADMIN_HOME = '/admin';
export const ADMIN_LOGIN = '/admin/login';
/** The second sign-in step, for admins with an authenticator app. */
export const ADMIN_VERIFY = '/admin/verify';
export const ADMIN_ORDERS = '/admin/orders';
export const ADMIN_CUSTOMERS = '/admin/customers';
export const ADMIN_PRODUCTS = '/admin/products';
export const ADMIN_CATEGORIES = '/admin/categories';
export const ADMIN_CONTENT = '/admin/content';
export const ADMIN_AUDIT_LOGS = '/admin/audit-logs';
export const ADMIN_STORE_SETTINGS = '/admin/settings/store';
export const ADMIN_SHIPPING_SETTINGS = '/admin/settings/shipping';
export const ADMIN_SECURITY = '/admin/settings/security';

/**
 * Admin pages are outside the localized store, so their URLs carry no language: it comes from this
 * cookie, which the admin's language switcher sets, and is Indonesian until then.
 */
export const ADMIN_LOCALE_COOKIE = 'admin_locale';
