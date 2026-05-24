import React from 'react';

const StatCard = ({ title, value, color, iconClass }) => {
  return (
    <div className={`rounded-2xl p-6 text-white shadow-md ${color}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium opacity-75">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        {iconClass ? (
          <i className={`${iconClass} text-3xl opacity-80`} aria-hidden="true" />
        ) : null}
      </div>
    </div>
  );
};

export default StatCard;