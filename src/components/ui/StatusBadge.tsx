import React from 'react';
import { statusLabel } from '@/utils/format';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  return (
    <span className={`badge badge-${status} ${className}`}>
      <span className="badge-dot" />
      {statusLabel(status)}
    </span>
  );
};

export default StatusBadge;
