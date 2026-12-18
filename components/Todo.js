'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import TodoItem from '@/components/TodoItem';
import DatePicker from '@/components/DatePicker.js';
import TimePickerDemo from '@/components/TimePicker.js';
import ThemeToggle from '@/components/ThemeToggle';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronDown,
  Clock,
  Info,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  UserRound,
  X,
} from 'lucide-react';
import axios from 'axios';
import {
  classifyTaskSection,
  combineDateAndTimeMs,
  compareActiveTasks,
  compareCompletedTasks,
  dateStringToLocalMidnightMs,
  formatRelativeDate,
  formatTimeDisplay,
  SECTION_LABELS,
  SECTION_ORDER,
  TASK_SECTION,
  timeStringToMs,
  todayMidnightMs,
  toLocalDateString,
  tomorrowMidnightMs,
} from '@/lib/dateUtils';

const API_BASE_URL = 'https://tasksbackend.asiradnan.com/api/tasks/';
const MAX_TASK_NAME_LENGTH = 100;
const REMINDER_GRACE_WINDOW_MS = 2 * 60 * 1000;

function getCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  config.headers['X-CSRFToken'] = getCookie('csrftoken');
  return config;
});

function extractApiErrorMessage(error, fallback = 'Failed to perform action') {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data === 'object') {
    for (const value of Object.values(data)) {
      if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
      if (typeof value === 'string') return value;
    }
  }
  return fallback;
}

export default function TodoList() {
  const [newTodo, setNewTodo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isInputError, setIsInputError] = useState(false);

  // Search & About UI state (matching Android top app bar)
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAbout, setShowAbout] = useState(false);
  const searchInputRef = useRef(null);

  // Current timestamp refreshed periodically so Today/Tomorrow/Overdue stay accurate
  const [nowMs, setNowMs] = useState(() => Date.now());
  const lastFetchTime = useRef(0);

  // Reminder modal + deduplication
  const [showNotification, setShowNotification] = useState(false);
  const [currentNotification, setCurrentNotification] = useState(null);
  const notifiedKeysRef = useRef(new Set());
  const notificationSound = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      notificationSound.current = new Audio('/notification.mp3');
    }
  }, []);

  const handleError = useCallback((error, fallbackMessage) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      const currentUrl = encodeURIComponent(window.location.href);
      window.location.href = `https://accounts.asiradnan.com/users/login?next=${currentUrl}`;
    } else {
      toast.error(extractApiErrorMessage(error, fallbackMessage));
    }
  }, []);

  const fetchTodos = useCallback(
    async ({ manual = false } = {}) => {
      if (manual) setIsRefreshing(true);
      try {
        lastFetchTime.current = Date.now();
        const response = await api.get();
        setTodos(response.data);
        setNowMs(Date.now());
      } catch (error) {
        handleError(error, 'Failed to load tasks');
      } finally {
        setLoading(false);
        if (manual) setIsRefreshing(false);
      }
    },
    [handleError]
  );

  useEffect(() => {
    fetchTodos();

    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        setNowMs(Date.now());
        if (Date.now() - lastFetchTime.current > 60_000) {
          fetchTodos();
        }
      }
    };

    const refreshInterval = setInterval(() => {
      setNowMs(Date.now());
      if (document.visibilityState === 'visible') {
        fetchTodos();
      }
    }, 5 * 60 * 1000);

    document.addEventListener('visibilitychange', handleFocusOrVisible);
    window.addEventListener('focus', handleFocusOrVisible);

    return () => {
      clearInterval(refreshInterval);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
      window.removeEventListener('focus', handleFocusOrVisible);
    };
  }, [fetchTodos]);

  // Focus search input when activated
  useEffect(() => {
    if (isSearchActive) {
      searchInputRef.current?.focus();
    }
  }, [isSearchActive]);

  // Deduplicated, DST-safe reminder check with background-throttle grace window
  const checkDueTasks = useCallback(() => {
    const now = Date.now();
    for (const todo of todos) {
      if (todo.completed) continue;
      if (todo.date == null || todo.time == null) continue;

      const dueMs = combineDateAndTimeMs(todo.date, todo.time);
      const elapsed = now - dueMs;
      if (elapsed >= 0 && elapsed <= REMINDER_GRACE_WINDOW_MS) {
        const key = `${todo.uuid}:${dueMs}`;
        if (!notifiedKeysRef.current.has(key)) {
          notifiedKeysRef.current.add(key);
          notificationSound.current?.play()?.catch(() => {});
          setCurrentNotification(todo);
          setShowNotification(true);
        }
      }
    }
  }, [todos]);

  useEffect(() => {
    checkDueTasks();
    const interval = setInterval(checkDueTasks, 5_000);
    return () => clearInterval(interval);
  }, [checkDueTasks]);

  // Group and sort tasks identically to Android HomeViewModel + TaskDAO
  const { sections, completedTodos, totalTaskCount } = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? todos.filter((t) => t.name.toLowerCase().includes(query))
      : todos;

    const active = filtered.filter((t) => !t.completed).sort(compareActiveTasks);
    const completed = filtered.filter((t) => t.completed).sort(compareCompletedTasks);

    const grouped = new Map();
    for (const task of active) {
      const section = classifyTaskSection(task.date, nowMs);
      if (!grouped.has(section)) grouped.set(section, []);
      grouped.get(section).push(task);
    }

    const orderedSections = SECTION_ORDER.map((section) => {
      const tasks = grouped.get(section) || [];
      return tasks.length > 0 ? { section, tasks } : null;
    }).filter(Boolean);

    return {
      sections: orderedSections,
      completedTodos: completed,
      totalTaskCount: todos.length,
    };
  }, [todos, searchQuery, nowMs]);

  const todayStr = toLocalDateString(todayMidnightMs(nowMs));
  const tomorrowStr = toLocalDateString(tomorrowMidnightMs(nowMs));

  const handleQuickTimeChange = (nextTime) => {
    setDueTime(nextTime || '');
    // Match Android: auto-default date to Today when picking a time without a date
    if (nextTime && !dueDate) {
      setDueDate(todayStr);
    }
  };

  const addTodo = async (e) => {
    e.preventDefault();
    const trimmed = newTodo.trim();
    if (!trimmed) {
      setIsInputError(true);
      toast.warning('Please enter a task name');
      return;
    }
    if (isAdding) return;

    setIsInputError(false);
    setIsAdding(true);
    try {
      const timeMs = dueTime ? timeStringToMs(dueTime) : null;
      let dateMs = dueDate ? dateStringToLocalMidnightMs(dueDate) : null;
      if (timeMs != null && dateMs == null) {
        dateMs = todayMidnightMs();
      }

      const response = await api.post('', {
        name: trimmed,
        date: dateMs,
        time: timeMs,
      });

      if (response?.data?.uuid) {
        setTodos((prev) => [response.data, ...prev]);
      } else {
        await fetchTodos();
      }

      setNewTodo('');
      setDueDate('');
      setDueTime('');
      setNowMs(Date.now());
      toast.success('Task added');
    } catch (error) {
      handleError(error, 'Failed to add task');
    } finally {
      setIsAdding(false);
    }
  };

  // Optimistic toggle with Undo toast (matching Android HomeViewModel)
  const toggleTodo = useCallback(
    async (todo, nextCompleted, { showUndo = true } = {}) => {
      const previousCompleted = todo.completed;
      const optimisticMod = Date.now();

      setTodos((prev) =>
        prev.map((item) =>
          item.uuid === todo.uuid
            ? { ...item, completed: nextCompleted, last_modified: optimisticMod }
            : item
        )
      );

      try {
        const response = await api.patch(`${todo.uuid}/`, {
          completed: nextCompleted,
        });
        if (response?.data?.uuid) {
          setTodos((prev) =>
            prev.map((item) => (item.uuid === todo.uuid ? response.data : item))
          );
        }

        if (showUndo) {
          toast(nextCompleted ? 'Task completed' : 'Marked incomplete', {
            action: {
              label: 'Undo',
              onClick: () => {
                toggleTodo(
                  { ...todo, completed: nextCompleted },
                  previousCompleted,
                  { showUndo: false }
                );
              },
            },
          });
        }
      } catch (error) {
        setTodos((prev) =>
          prev.map((item) =>
            item.uuid === todo.uuid
              ? { ...item, completed: previousCompleted }
              : item
          )
        );
        handleError(error, 'Failed to update task');
      }
    },
    [handleError]
  );

  const deleteTodo = useCallback(
    async (uuid) => {
      try {
        await api.delete(`${uuid}/`);
        setTodos((prev) => prev.filter((item) => item.uuid !== uuid));
        toast.success('Task deleted');
        return true;
      } catch (error) {
        handleError(error, 'Failed to delete task');
        return false;
      }
    },
    [handleError]
  );

  const editTodo = useCallback(
    async (uuid, updates) => {
      try {
        const payload = {
          ...updates,
          date: updates.date === '' ? null : updates.date,
          time: updates.time === '' ? null : updates.time,
        };
        if (payload.time != null && payload.date == null) {
          payload.date = todayMidnightMs();
        }

        const response = await api.patch(`${uuid}/`, payload);
        if (response?.data?.uuid) {
          setTodos((prev) =>
            prev.map((item) => (item.uuid === uuid ? response.data : item))
          );
        } else {
          await fetchTodos();
        }
        setNowMs(Date.now());
        toast.success('Task updated');
        return true;
      } catch (error) {
        handleError(error, 'Failed to update task');
        return false;
      }
    },
    [fetchTodos, handleError]
  );

  const dueDateMs = dueDate ? dateStringToLocalMidnightMs(dueDate) : null;
  const dueTimeMs = dueTime ? timeStringToMs(dueTime) : null;

  return (
    <div className="flex flex-col flex-grow">
      {/* Top App Bar (matches Android AsirTasksTopAppBar, aligned to 680px column) */}
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 dark:bg-background/95 backdrop-blur-sm py-3 mb-2">
        {isSearchActive ? (
          <div className="flex items-center gap-2 h-11">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full shrink-0"
              aria-label="Close search"
              onClick={() => {
                setIsSearchActive(false);
                setSearchQuery('');
              }}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsSearchActive(false);
                  setSearchQuery('');
                }
              }}
              placeholder="Search tasks..."
              aria-label="Search tasks"
              className="flex-1 border-0 bg-card rounded-full h-10 px-4 text-sm focus-visible:ring-1"
            />
            {searchQuery && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full shrink-0"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between h-11">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.svg"
                alt="Asir Tasks Logo"
                width={30}
                height={30}
                priority
                className="dark:invert"
              />
              <h1 className="text-lg font-semibold tracking-tight">Asir Tasks</h1>
            </div>

            <nav className="flex items-center gap-0.5" aria-label="Header actions">
              {totalTaskCount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                  aria-label="Search tasks"
                  title="Search tasks"
                  onClick={() => setIsSearchActive(true)}
                >
                  <Search className="h-[19px] w-[19px]" />
                </Button>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full"
                aria-label="Refresh tasks"
                title="Refresh tasks"
                disabled={isRefreshing}
                onClick={() => fetchTodos({ manual: true })}
              >
                <RefreshCw
                  className={`h-[18px] w-[18px] ${isRefreshing ? 'animate-spin' : ''}`}
                />
              </Button>

              <ThemeToggle />

              <Link
                href="https://accounts.asiradnan.com/users/profile"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="User Profile"
                title="Account"
              >
                <UserRound className="h-[19px] w-[19px]" />
              </Link>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full"
                aria-label="About Asir Tasks"
                title="About"
                onClick={() => setShowAbout(true)}
              >
                <Info className="h-[19px] w-[19px]" />
              </Button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content Panel */}
      <div className="rounded-2xl border border-neutral-400/70 dark:border-neutral-700 bg-background dark:bg-[#0A0A0A] p-3.5 sm:p-5">
      {/* Quick Add Composer (Android QuickAddTaskSheet chips + always-accessible web bar) */}
      <form
        onSubmit={addTodo}
        className={`mb-6 rounded-[14px] bg-card p-3 transition-shadow ${
          isInputError ? 'ring-1 ring-destructive' : ''
        }`}
      >
        <div className="flex items-center gap-2">
          <Input
            type="text"
            value={newTodo}
            maxLength={MAX_TASK_NAME_LENGTH}
            onChange={(e) => {
              setIsInputError(false);
              setNewTodo(e.target.value);
            }}
            placeholder="New task..."
            aria-label="New task"
            className="flex-1 border-0 bg-transparent px-2 h-10 text-[15px] placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
            disabled={isAdding}
          />
          <Button
            type="submit"
            size="sm"
            disabled={isAdding || !newTodo.trim()}
            className="rounded-full px-4 h-9 shrink-0 font-medium"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>

        {/* Quick Date & Time Chips (matches Android QuickAddTaskSheet) */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 px-1">
          {dueDate ? (
            <div className="inline-flex items-center rounded-lg bg-primary text-primary-foreground text-xs font-medium overflow-hidden">
              <DatePicker value={dueDate} onChange={setDueDate} disabled={isAdding}>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 hover:opacity-90 transition-opacity"
                >
                  <CalendarIcon className="h-3.5 w-3.5" />
                  <span>{formatRelativeDate(dueDateMs, { nowMs })}</span>
                </button>
              </DatePicker>
              <button
                type="button"
                aria-label="Clear date"
                onClick={() => setDueDate('')}
                className="pr-2 pl-0.5 py-1.5 hover:opacity-75 transition-opacity"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={isAdding}
                onClick={() => setDueDate(todayStr)}
                className="inline-flex items-center rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                Today
              </button>
              <button
                type="button"
                disabled={isAdding}
                onClick={() => setDueDate(tomorrowStr)}
                className="inline-flex items-center rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                Tomorrow
              </button>
              <DatePicker value={dueDate} onChange={setDueDate} disabled={isAdding}>
                <button
                  type="button"
                  disabled={isAdding}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <CalendarIcon className="h-3.5 w-3.5" />
                  <span>Date</span>
                </button>
              </DatePicker>
            </>
          )}

          {dueTime ? (
            <div className="inline-flex items-center rounded-lg bg-primary text-primary-foreground text-xs font-medium overflow-hidden">
              <TimePickerDemo
                value={dueTime}
                onChange={handleQuickTimeChange}
                disabled={isAdding}
              >
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 hover:opacity-90 transition-opacity"
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>{formatTimeDisplay(dueTimeMs)}</span>
                </button>
              </TimePickerDemo>
              <button
                type="button"
                aria-label="Clear time"
                onClick={() => setDueTime('')}
                className="pr-2 pl-0.5 py-1.5 hover:opacity-75 transition-opacity"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <TimePickerDemo
              value={dueTime}
              onChange={handleQuickTimeChange}
              disabled={isAdding}
            >
              <button
                type="button"
                disabled={isAdding}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Time</span>
              </button>
            </TimePickerDemo>
          )}
        </div>
      </form>

      {/* Main Content */}
      {loading ? (
        <div className="flex flex-grow items-center justify-center min-h-[280px]">
          <div
            className="h-7 w-7 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground"
            role="status"
            aria-label="Loading tasks"
          />
        </div>
      ) : totalTaskCount === 0 ? (
        <div className="flex flex-grow flex-col items-center justify-center py-16 text-center px-6">
          <CheckCircle2 className="h-12 w-12 text-muted-foreground/50 mb-4" strokeWidth={1.5} />
          <h2 className="text-base font-medium text-foreground">No tasks yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first task above to get started.
          </p>
        </div>
      ) : sections.length === 0 && completedTodos.length === 0 && searchQuery.trim() ? (
        <div className="flex flex-grow flex-col items-center justify-center py-16 text-center px-6">
          <SearchX className="h-12 w-12 text-muted-foreground/50 mb-4" strokeWidth={1.5} />
          <h2 className="text-base font-medium text-foreground">No matching tasks</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            &ldquo;{searchQuery.trim()}&rdquo;
          </p>
        </div>
      ) : (
        <div className="space-y-5 pb-4">
          {/* All Caught Up Banner when only completed tasks remain */}
          {sections.length === 0 && completedTodos.length > 0 && !searchQuery.trim() && (
            <div className="flex flex-col items-center rounded-[14px] bg-card px-5 py-7 text-center">
              <CheckCircle2
                className="h-10 w-10 mb-2.5 text-[hsl(var(--synced))]"
                strokeWidth={1.75}
              />
              <h2 className="text-base font-medium text-foreground">All caught up</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                You&apos;ve completed all your tasks.
              </p>
            </div>
          )}

          {/* Grouped Active Sections: Overdue, Today, Tomorrow, Upcoming, No date */}
          {sections.map(({ section, tasks }) => {
            const isOverdue = section === TASK_SECTION.OVERDUE;
            return (
              <section key={section} aria-label={SECTION_LABELS[section]}>
                <div className="flex items-center gap-2 px-1.5 mb-2">
                  <h2
                    className={`text-[13px] font-semibold tracking-tight ${
                      isOverdue ? 'text-destructive' : 'text-muted-foreground'
                    }`}
                  >
                    {SECTION_LABELS[section]}
                  </h2>
                  <span className="text-xs text-muted-foreground/70 tabular-nums">
                    {tasks.length}
                  </span>
                </div>

                <div className="rounded-[14px] bg-card overflow-hidden py-1">
                  {tasks.map((todo) => (
                    <TodoItem
                      key={todo.uuid}
                      todo={todo}
                      nowMs={nowMs}
                      isOverdue={isOverdue}
                      onToggle={toggleTodo}
                      onDelete={deleteTodo}
                      onEdit={editTodo}
                    />
                  ))}
                </div>
              </section>
            );
          })}

          {/* Collapsible Completed Section (native <details> matching Android accordion) */}
          {completedTodos.length > 0 && (
            <details className="completed-accordion rounded-[14px] bg-card overflow-hidden">
              <summary className="flex cursor-pointer select-none items-center justify-between px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.03]">
                <span>Completed ({completedTodos.length})</span>
                <ChevronDown className="accordion-chevron h-4 w-4 text-muted-foreground" />
              </summary>
              <div className="pb-1">
                {completedTodos.map((todo) => (
                  <TodoItem
                    key={todo.uuid}
                    todo={todo}
                    nowMs={nowMs}
                    isOverdue={false}
                    onToggle={toggleTodo}
                    onDelete={deleteTodo}
                    onEdit={editTodo}
                  />
                ))}
              </div>
            </details>
          )}
        </div>
      )}
      </div>

      {/* Due Task Reminder Dialog */}
      <Dialog open={showNotification} onOpenChange={setShowNotification}>
        <DialogContent className="w-[min(380px,calc(100vw-2rem))] rounded-2xl bg-popover p-6">
          <DialogHeader>
            <DialogTitle className="text-center text-lg">Task Due Now</DialogTitle>
            <DialogDescription className="sr-only">
              Reminder for a scheduled task
            </DialogDescription>
          </DialogHeader>
          <div className="py-3 text-center">
            <p className="text-base font-medium text-foreground">
              {currentNotification?.name}
            </p>
            <div className="mt-5 flex justify-center">
              <Button
                type="button"
                onClick={() => setShowNotification(false)}
                className="rounded-full px-6"
              >
                Dismiss
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* About Dialog (matches Android AboutAppDialog) */}
      <Dialog open={showAbout} onOpenChange={setShowAbout}>
        <DialogContent className="w-[min(380px,calc(100vw-2rem))] rounded-2xl bg-popover p-6">
          <DialogHeader className="text-left">
            <div className="flex items-center gap-2.5">
              <Image
                src="/logo.svg"
                alt="Asir Tasks Logo"
                width={26}
                height={26}
                className="dark:invert"
              />
              <DialogTitle className="text-lg">Asir Tasks</DialogTitle>
            </div>
            <DialogDescription className="pt-2 text-sm text-foreground leading-relaxed">
              Minimalist task manager synced across web and Android.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              Made by{' '}
              <a
                href="https://asiradnan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-4 hover:opacity-80"
              >
                Asir Adnan
              </a>
            </p>
          </div>
          <div className="mt-2 flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowAbout(false)}
              className="rounded-full"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
