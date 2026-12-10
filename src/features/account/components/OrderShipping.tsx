import { useTranslations } from 'next-intl';

import { FLAT_RATE_COURIER } from '@/features/checkout';
import { formatPhone } from '@/lib/format';

import { trackingUrl } from '../account.constants';
import type { CustomerOrder } from '../account.types';

type OrderShippingProps = { shipping: NonNullable<CustomerOrder['shipping']> };

/** Where the order goes, with which courier, and its tracking number once shipped. */
export function OrderShipping({ shipping }: OrderShippingProps) {
  const t = useTranslations('account.order');
  const { address } = shipping;
  return (
    <section aria-labelledby="order-shipping" className="flex flex-col gap-2 text-sm">
      <h2 id="order-shipping" className="text-lg">
        {t('shipping')}
      </h2>
      <address className="flex flex-col not-italic">
        <span className="font-medium">
          {address.recipient} · {formatPhone(address.phone)}
        </span>
        <span>{address.line}</span>
        <span>
          {[address.subdistrict, address.district, address.city, address.province]
            .filter(Boolean)
            .join(', ')}{' '}
          {address.postalCode}
        </span>
      </address>
      {shipping.courier === FLAT_RATE_COURIER ? (
        <p>{t('courierFlat')}</p>
      ) : shipping.courier ? (
        <p>
          {t('courier', {
            courier: shipping.courier.toUpperCase(),
            service: shipping.service ?? '',
          })}
        </p>
      ) : null}
      {shipping.trackingNo ? (
        <p>
          {t('trackingNo', { trackingNo: shipping.trackingNo })}{' '}
          <a
            href={trackingUrl(shipping.trackingNo)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-4"
          >
            {t('track')}
          </a>
        </p>
      ) : null}
    </section>
  );
}
