/** Public entry of the checkout feature (client side: components). */
export { CheckoutView } from './components/CheckoutView';
export { PaymentStatus } from './components/PaymentStatus';
export { DestinationSearch } from './components/DestinationSearch';
export { useValidationMessage } from './hooks/useValidationMessage';
export { toIndonesianE164 } from './phone';
export { phoneField, requiredText } from './schemas';
export { toShippingDestination } from './checkout.defaults';
export type { ShippingDestination } from './checkout.api';
export { useProfile } from './hooks/useProfile';
export {
  FLAT_RATE_COURIER,
  PROFILE_QUERY_KEY,
  SAVED_ADDRESSES_QUERY_KEY,
} from './checkout.constants';
export type { Profile } from './checkout.api';
