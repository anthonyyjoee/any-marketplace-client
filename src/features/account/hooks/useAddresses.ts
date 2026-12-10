'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createAddress, deleteAddress, fetchAddresses, updateAddress } from '../account.api';
import { accountQueryKeys } from '../account.constants';
import type { CreateAddressRequest, UpdateAddressRequest } from '../account.types';

export function useAddresses() {
  return useQuery({ queryKey: accountQueryKeys.addresses, queryFn: fetchAddresses });
}

/** Saving, deleting or setting the default changes others too, so the list loads again. */
function useAddressMutation<Input>(mutationFn: (input: Input) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accountQueryKeys.addresses }),
  });
}

/** A new address, or the changes to a saved one. */
export type SaveAddressInput =
  { id?: undefined; body: CreateAddressRequest } | { id: string; body: UpdateAddressRequest };

export function useSaveAddress() {
  return useAddressMutation((input: SaveAddressInput) =>
    input.id === undefined ? createAddress(input.body) : updateAddress(input.id, input.body),
  );
}

export function useSetDefaultAddress() {
  return useAddressMutation((id: string) => updateAddress(id, { isDefault: true }));
}

export function useDeleteAddress() {
  return useAddressMutation((id: string) => deleteAddress(id));
}
