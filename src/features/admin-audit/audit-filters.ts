import { AUDIT_ACTIONS, AUDIT_ENTITIES, AUDIT_PAGE_SIZE } from './admin-audit.constants';
import type { AuditLogQuery } from './audit.api';

const DAY = /^\d{4}-\d{2}-\d{2}$/;

const findIn = <T extends string>(values: readonly T[], value: string) =>
  values.find((item) => item === value);

export type AuditListParams = {
  page: number;
  entity: string;
  action: string;
  from: string;
  to: string;
};

/** The API query for the list's URL; a value the API would refuse is left out. */
export function toAuditQuery(params: AuditListParams): AuditLogQuery {
  const entity = findIn(AUDIT_ENTITIES, params.entity);
  const action = findIn(AUDIT_ACTIONS, params.action);
  return {
    page: params.page,
    pageSize: AUDIT_PAGE_SIZE,
    ...(entity && { entity }),
    ...(action && { action }),
    ...(DAY.test(params.from) && { from: params.from }),
    ...(DAY.test(params.to) && { to: params.to }),
  };
}
