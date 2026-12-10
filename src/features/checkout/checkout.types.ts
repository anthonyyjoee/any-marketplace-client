import type { components } from '@/types/api';

type CheckoutRequest = components['schemas']['CheckoutRequest'];

/** Who the order is for, as the API takes it (phone in E.164). */
export type CheckoutContact = CheckoutRequest['contact'];
