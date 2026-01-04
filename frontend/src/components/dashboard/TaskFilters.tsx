'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';

interface TaskFiltersProps {
  selectedPriority: string;
  selectedStatus: string;
  searchQuery: string;
  onPriorityChange: (priority: string) => void;
  onStatusChange: (status: string) => void;
  onSearchChange: (query: string) => void;
}

export function TaskFilters({
  selectedPriority,
  selectedStatus,
  searchQuery,
  onPriorityChange,
  onStatusChange,
  onSearchChange
}: TaskFiltersProps) {
  const t = useTranslations('dashboard.filters');

  return (
    <Card className="bg-slate-800 border-slate-700 mb-4">
      <CardContent className="pt-6">
        <div className="flex flex-wrap gap-4">
          {/* Priority Filter */}
          <div className="flex-1 min-w-[200px]">
            <label className="text-sm font-medium text-slate-300 mb-2 block">
              {t('priority')}
            </label>
            <select
              value={selectedPriority}
              onChange={(e) => onPriorityChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="all">{t('all')}</option>
              <option value="high">{t('high')}</option>
              <option value="medium">{t('medium')}</option>
              <option value="low">{t('low')}</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex-1 min-w-[200px]">
            <label className="text-sm font-medium text-slate-300 mb-2 block">
              {t('status')}
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <option value="all">{t('all')}</option>
              <option value="active">{t('active')}</option>
              <option value="completed">{t('completed')}</option>
            </select>
          </div>

          {/* Search Bar - Replaces Tags Filter */}
          <div className="flex-1 min-w-[250px]">
            <label className="text-sm font-medium text-slate-300 mb-2 block">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tasks..."
                className="w-full pl-10 px-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
