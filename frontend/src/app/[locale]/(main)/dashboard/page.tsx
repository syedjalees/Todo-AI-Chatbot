'use client';

import { useEffect, useState, useMemo } from 'react';
import withAuth from '@/components/auth/withAuth';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, LogOut, CheckCircle2, Pencil, Save, X, Sun, Moon } from 'lucide-react';
import { TaskStatistics } from '@/components/dashboard/TaskStatistics';
import { TaskFilters } from '@/components/dashboard/TaskFilters';
import { LanguageSwitcher } from '@/components/language/LanguageSwitcher';
import FloatingChatbot from '@/components/FloatingChatbot';
import { ChatDrawer } from '@/components/ChatDrawer';
import { useTheme } from 'next-themes';

interface Task {
  id: number;
  title: string;
  description?: string;
  is_completed: boolean;
  priority?: string;
  tags?: string[];
}

interface DashboardStats {
  total: number;
  active: number;
  completed: number;
}

const DashboardPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ total: 0, active: 0, completed: 0 });
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // Chat drawer state
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);

  // Filter state
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [selectedPriority, selectedStatus, searchQuery]);

  const fetchTasks = async () => {
    try {
      // Build query parameters for filtering
      const params = new URLSearchParams();
      if (selectedPriority !== 'all') {
        params.append('priority', selectedPriority);
      }
      if (selectedStatus !== 'all') {
        params.append('status', selectedStatus);
      }

      const queryString = params.toString();
      const url = queryString ? `/tasks/?${queryString}` : '/tasks/';

      const response = await api.get(url);

      // Filter tasks by search query in client-side (case-insensitive)
      let filteredTasks = response.data;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        filteredTasks = filteredTasks.filter((task: Task) => {
          const titleMatch = task.title.toLowerCase().includes(query);
          const descMatch = task.description ? task.description.toLowerCase().includes(query) : false;
          return titleMatch || descMatch;
        });
      }

      setTasks(filteredTasks);
    } catch (error) {
      toast.error('Failed to fetch tasks.');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/stats');
      setStats(response.data);
    } catch (error) {
      // Silently fail stats fetch
      console.error('Failed to fetch stats:', error);
    }
  };

  // Refetch tasks function for chat drawer integration
  const refetchTasks = async () => {
    await fetchTasks();
    await fetchStats();
  };

  // Listen for task updates from chat drawer
  useEffect(() => {
    const handleTaskUpdate = () => {
      refetchTasks();
    };

    window.addEventListener('task-update', handleTaskUpdate);
    return () => window.removeEventListener('task-update', handleTaskUpdate);
  }, [selectedPriority, selectedStatus, searchQuery]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      toast.error('Task title cannot be empty.');
      return;
    }
    try {
      const response = await api.post('/tasks/', { title: newTaskTitle });
      setTasks([...tasks, response.data]);
      setNewTaskTitle('');
      toast.success('Task added!');
      fetchStats(); // Update stats
    } catch (error) {
      toast.error('Failed to add task.');
    }
  };

  const toggleTaskCompletion = async (task: Task) => {
    try {
      const updatedTask = { ...task, is_completed: !task.is_completed };
      await api.put(`/tasks/${task.id}`, { is_completed: updatedTask.is_completed });
      setTasks(tasks.map((t) => (t.id === task.id ? updatedTask : t)));
      fetchStats(); // Update stats
    } catch (error) {
      toast.error('Failed to update status.');
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((t) => t.id !== taskId));
      toast.success('Task deleted.');
      fetchStats(); // Update stats
    } catch (error) {
      toast.error('Failed to delete task.');
    }
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditTitle('');
  };

  const saveEdit = async (taskId: number) => {
    if (!editTitle.trim()) return;
    try {
        const response = await api.put(`/tasks/${taskId}`, { title: editTitle });
        setTasks(tasks.map((t) => (t.id === taskId ? response.data : t)));
        setEditingTaskId(null);
        toast.success('Task updated successfully!');
    } catch (error) {
        toast.error('Failed to update task.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-900 dark:via-purple-900 dark:to-slate-900 text-gray-900 dark:text-white transition-colors duration-300">
      <header className="sticky top-0 z-10 flex justify-between items-center px-6 py-4 bg-white/80 dark:bg-black/30 backdrop-blur-md border-b border-gray-200 dark:border-white/10 shadow-sm transition-colors duration-300">
        <div className="flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">TaskFlow</h1>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            variant="ghost"
            className="hover:bg-indigo-100 dark:hover:bg-white/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all duration-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button onClick={logout} variant="ghost" className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-white/10 transition-colors duration-300">
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      <main className="p-4 md:p-8 max-w-4xl mx-auto">
        {/* Statistics */}
        <TaskStatistics total={stats.total} active={stats.active} completed={stats.completed} />

        {/* Filters */}
        <TaskFilters
          selectedPriority={selectedPriority}
          selectedStatus={selectedStatus}
          searchQuery={searchQuery}
          onPriorityChange={setSelectedPriority}
          onStatusChange={setSelectedStatus}
          onSearchChange={setSearchQuery}
        />

        <Card className="border-none shadow-xl rounded-2xl bg-white/10 dark:bg-white/10 backdrop-blur-md transition-all duration-300">
          <CardHeader className="pb-4 border-b border-gray-100 dark:border-white/20">
            <CardTitle className="text-xl font-semibold text-gray-700 dark:text-white">
                My Tasks ({tasks.filter(t => !t.is_completed).length} remaining)
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">

            <form onSubmit={handleAddTask} className="mb-8">
              <div className="flex gap-3">
                <Input
                  placeholder="What needs to be done?"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="flex-1 h-12 text-lg px-4 border-gray-200 focus-visible:ring-indigo-500 dark:border-white/30 dark:bg-white/10 dark:text-white dark:focus-visible:ring-indigo-400 rounded-xl transition-colors duration-300"
                />
                <Button type="submit" className="h-12 px-6 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white rounded-xl font-medium transition-all shadow-md hover:shadow-lg duration-300">
                  Add Task
                </Button>
              </div>
            </form>

            <ul className="space-y-3">
              {tasks.length === 0 && (
                <div className="text-center py-10 text-gray-400 dark:text-gray-400">
                    <p>No tasks yet. Add one above! 🚀</p>
                </div>
              )}

              {tasks.map((task) => (
                <li
                  key={task.id}
                  className={`
                    group flex items-center justify-between gap-4 p-4 rounded-xl border transition-all duration-300
                    ${task.is_completed
                        ? 'bg-white/5 border-gray-100 dark:bg-white/5 dark:border-white/10 opacity-75'
                        : 'bg-white/10 border-gray-200 dark:bg-white/10 dark:border-white/20 shadow-sm hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-400/30'
                    }
                  `}
                >
                  {editingTaskId === task.id ? (
                      <div className="flex w-full gap-2 items-center animate-in fade-in zoom-in-95 duration-200">
                          <Input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="h-10 text-lg bg-white/10 dark:bg-white/10 dark:text-white"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEdit(task.id);
                                if (e.key === 'Escape') cancelEditing();
                              }}
                          />
                          <Button size="icon" onClick={() => saveEdit(task.id)} className="bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white h-10 w-10 shrink-0">
                              <Save className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={cancelEditing} className="h-10 w-10 shrink-0 hover:bg-red-50 hover:text-red-600 dark:hover:bg-white/10 dark:hover:text-red-400">
                              <X className="h-4 w-4" />
                          </Button>
                      </div>
                  ) : (
                      <>
                        <div className="flex items-start gap-4 flex-grow">
                            <div className="flex-shrink-0 mt-1">
                                <Checkbox
                                checked={task.is_completed}
                                onCheckedChange={() => toggleTaskCompletion(task)}
                                id={`task-${task.id}`}
                                className="h-6 w-6 border-2 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 dark:border-white/40 dark:data-[state=checked]:bg-indigo-500"
                                />
                            </div>

                            <div className="flex flex-col gap-2 flex-grow">
                                <label
                                htmlFor={`task-${task.id}`}
                                className={`text-lg cursor-pointer select-none transition-all ${
                                    task.is_completed
                                    ? 'line-through text-gray-400 dark:text-gray-400 decoration-2'
                                    : 'text-gray-700 dark:text-white font-medium'
                                }`}
                                >
                                {task.title}
                                </label>
                                {task.tags && task.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                        {task.tags.map((tag, index) => (
                                            <span
                                                key={index}
                                                className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/50"
                                            >
                                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* ✅ FIX: Removed opacity classes, now buttons are always visible */}
                        <div className="flex gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => startEditing(task)}
                                className="text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-white/10 dark:hover:text-indigo-300 rounded-lg"
                            >
                                <Pencil className="h-4 w-4" />
                            </Button>

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteTask(task.id)}
                                className="text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-white/10 dark:hover:text-red-400 rounded-lg"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                      </>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>

      <FloatingChatbot onClick={() => setIsChatDrawerOpen(true)} />
      <ChatDrawer isOpen={isChatDrawerOpen} onClose={() => setIsChatDrawerOpen(false)} />
    </div>
  );
};

export default withAuth(DashboardPage);