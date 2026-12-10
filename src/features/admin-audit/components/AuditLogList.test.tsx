import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import * as api from '../audit.api';
import type { AuditLogItem } from '../audit.api';
import { AuditLogList } from './AuditLogList';

vi.mock('../audit.api');

const navigation = vi.hoisted(() => ({ search: '', replace: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/audit-logs',
  useRouter: () => ({ replace: navigation.replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const admin = { id: '0b8f3c1e-8f7a-4c2b-9d1e-2f3a4b5c6d7e', name: 'Rina' };
const logs: AuditLogItem[] = [
  {
    id: 'l1',
    entity: 'order',
    entityId: 'o1',
    label: 'INV-20261209-0001',
    action: 'status.update',
    before: { status: 'processing' },
    after: { status: 'shipped', trackingNo: 'JNE123' },
    actor: admin,
    at: '2026-12-09T03:00:00.000Z',
  },
  {
    id: 'l2',
    entity: 'order',
    entityId: 'o1',
    label: 'INV-20261209-0001',
    action: 'refund.create',
    before: { refundable: 150_000 },
    after: { amount: 50_000, method: 'manual_bank_transfer' },
    actor: admin,
    at: '2026-12-09T04:00:00.000Z',
  },
  {
    id: 'l3',
    entity: 'product_variant',
    entityId: 'v1',
    label: 'KOPI-250',
    action: 'price.update',
    before: { price: 90_000, compareAtPrice: null },
    after: { price: 85_000, compareAtPrice: 90_000 },
    actor: { id: admin.id, name: null },
    at: '2026-12-09T05:00:00.000Z',
  },
  {
    id: 'l4',
    entity: 'product_variant',
    entityId: 'v2',
    label: null,
    action: 'stock.update',
    before: { stock: 5 },
    after: { stock: 4, orderNumber: 'INV-20261209-0002' },
    actor: null,
    at: '2026-12-09T06:00:00.000Z',
  },
];

beforeEach(() => {
  navigation.search = '';
  navigation.replace.mockReset();
  vi.mocked(api.fetchAuditLogs).mockResolvedValue({
    data: logs,
    meta: { page: 1, pageSize: 20, total: 4, totalPages: 1 },
  });
});

const row = (text: string) =>
  screen.getAllByRole('row').find((tr) => tr.textContent?.includes(text));

describe('AuditLogList', () => {
  it('shows each change with its values before and after, and who made it', async () => {
    renderWithProviders(<AuditLogList />);

    await screen.findByText('KOPI-250');
    const shipped = row('Status changed');
    expect(
      within(shipped as HTMLElement).getByRole('link', { name: 'INV-20261209-0001' }),
    ).toHaveAttribute('href', '/admin/orders/INV-20261209-0001');
    expect(shipped).toHaveTextContent('Status:Processing → Shipped');
    expect(shipped).toHaveTextContent('Tracking number:JNE123');
    expect(shipped).toHaveTextContent('Rina');

    const refund = row('Refund');
    expect(refund).toHaveTextContent(/Refundable:Rp\s?150\.000/);
    expect(refund).toHaveTextContent('Method:By bank transfer');

    const price = row('Price changed');
    expect(price).toHaveTextContent(/Compare-at price:none → Rp\s?90\.000/);
    expect(price).toHaveTextContent('KOPI-250');
    expect(price).toHaveTextContent('Admin');

    const stock = row('Stock changed');
    expect(stock).toHaveTextContent('(deleted)');
    expect(stock).toHaveTextContent('Stock:5 → 4');
    expect(stock).toHaveTextContent('System');
  });

  it('filters by record, change and day through the URL', async () => {
    navigation.search = 'entity=order&action=refund.create&from=2026-12-01&page=2';
    const user = userEvent.setup();
    renderWithProviders(<AuditLogList />);

    await screen.findByText('KOPI-250');
    expect(api.fetchAuditLogs).toHaveBeenCalledWith({
      page: 2,
      pageSize: 20,
      entity: 'order',
      action: 'refund.create',
      from: '2026-12-01',
    });
    await chooseOption(user, 'Change', 'Price changed');
    expect(navigation.replace).toHaveBeenLastCalledWith(
      '/admin/audit-logs?entity=order&action=price.update&from=2026-12-01',
      { scroll: false },
    );
  });

  it('offers to retry when the list does not load', async () => {
    vi.mocked(api.fetchAuditLogs).mockRejectedValue(new Error('offline'));
    renderWithProviders(<AuditLogList />);

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
