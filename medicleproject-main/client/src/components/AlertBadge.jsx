import React from 'react';

export const AlertBadge = ({ status }) => {
  const getBadgeClass = (sts) => {
    const s = sts.toLowerCase();
    if (s.includes('paid') || s.includes('active') || s.includes('true') || s.includes('got')) {
      return 'success';
    }
    if (s.includes('pending') || s.includes('warn') || s.includes('oos') || s.includes('stock')) {
      return 'warning';
    }
    if (s.includes('expired') || s.includes('false') || s.includes('give') || s.includes('expire')) {
      return 'danger';
    }
    return 'info';
  };

  const getLabel = (sts) => {
    const s = sts.toLowerCase();
    if (s === 'true' || s === 'got') return 'RECEIVABLE';
    if (s === 'false' || s === 'give') return 'PAYABLE';
    return sts.toUpperCase();
  };

  return (
    <span className={`badge ${getBadgeClass(status)}`}>
      {getLabel(status)}
    </span>
  );
};
