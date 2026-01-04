'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Circle, ListTodo } from 'lucide-react';

interface TaskStatisticsProps {
  total: number;
  active: number;
  completed: number;
}

export function TaskStatistics({ total, active, completed }: TaskStatisticsProps) {
  const t = useTranslations('dashboard.tasks');

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      {/* Total Tasks */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-300">
            {t('total')}
          </CardTitle>
          <ListTodo className="h-4 w-4 text-purple-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{total}</div>
        </CardContent>
      </Card>

      {/* Active Tasks */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-300">
            {t('active')}
          </CardTitle>
          <Circle className="h-4 w-4 text-blue-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{active}</div>
        </CardContent>
      </Card>

      {/* Completed Tasks */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-300">
            {t('completed')}
          </CardTitle>
          <CheckCircle2 className="h-4 w-4 text-green-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{completed}</div>
        </CardContent>
      </Card>
    </div>
  );
}
