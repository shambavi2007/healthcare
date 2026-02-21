import React from 'react';
import { HiOutlineClipboardListIcon, HiOutlineCalendar, HiOutlineHeart, HiOutlineDocumentText } from './Icons';

const icons = {
  appointments: HiOutlineCalendar,
  health: HiOutlineHeart,
  records: HiOutlineDocumentText,
  default: HiOutlineClipboardListIcon
};

export default function EmptyState({ type = 'default', title, subtitle }) {
  const Icon = icons[type] || icons.default;
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-400">
        <Icon className="w-10 h-10" />
      </div>
      <h3 className="text-lg font-semibold text-slate-700 mb-2">{title || 'No data yet'}</h3>
      <p className="text-slate-500 text-sm max-w-sm">{subtitle || 'Get started by adding your first record.'}</p>
    </div>
  );
}
