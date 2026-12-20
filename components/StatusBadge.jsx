import { STATUS_STYLES, statusLabel } from '@/lib/utils';

export const StatusBadge = ({ status }) => (
  <span className={`badge ${STATUS_STYLES[status] || 'bg-sand text-ink'}`}>{statusLabel(status)}</span>
);
