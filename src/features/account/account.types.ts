import type { components, paths } from '@/types/api';

export type CustomerOrder = components['schemas']['CustomerOrder'];
export type CustomerOrderListItem = components['schemas']['CustomerOrderListItem'];
export type OrderStatus = CustomerOrder['status'];
export type PageMeta = components['schemas']['PageMeta'];
export type Address = components['schemas']['Address'];
export type CreateAddressRequest = components['schemas']['CreateAddressRequest'];
export type UpdateAddressRequest = components['schemas']['UpdateAddressRequest'];
export type LibraryItem = components['schemas']['LibraryItem'];
export type AccountExport = components['schemas']['AccountExport'];
export type UpdateProfileRequest = NonNullable<
  paths['/api/v1/me']['patch']['requestBody']
>['content']['application/json'];
