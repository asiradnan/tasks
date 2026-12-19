'use client';

import { memo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import DatePicker from '@/components/DatePicker.js';
import TimePickerDemo from '@/components/TimePicker.js';
import { toast } from 'sonner';
import { Calendar as CalendarIcon, Clock, Plus, X } from 'lucide-react';
import {
  dateStringToLocalMidnightMs,
  formatRelativeDate,
  formatTimeDisplay,
  timeStringToMs,
  todayMidnightMs,
} from '@/lib/dateUtils';

const MAX_TASK_NAME_LENGTH = 100;

const QuickAddForm = memo(function QuickAddForm({
  todayStr,
  tomorrowStr,
  nowMs,
  onAdd,
}) {
  const [newTodo, setNewTodo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [isInputError, setIsInputError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const dueDateMs = dueDate ? dateStringToLocalMidnightMs(dueDate) : null;
  const dueTimeMs = dueTime ? timeStringToMs(dueTime) : null;

  const handleQuickTimeChange = (nextTime) => {
    setDueTime(nextTime || '');
    // Match Android: auto-default date to Today when picking a time without a date
    if (nextTime && !dueDate) {
      setDueDate(todayStr);
    }
  };

  const handleSubmit = async (e) => {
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

      const ok = await onAdd({
        name: trimmed,
        date: dateMs,
        time: timeMs,
      });

      if (ok) {
        setNewTodo('');
        setDueDate('');
        setDueTime('');
      }
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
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
        {!dueDate && (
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
          </>
        )}

        <div
          key="quick-date-picker"
          className={
            dueDate
              ? 'inline-flex items-center rounded-lg bg-primary text-primary-foreground text-xs font-medium overflow-hidden'
              : 'inline-flex items-center'
          }
        >
          <DatePicker value={dueDate} onChange={setDueDate} disabled={isAdding}>
            <button
              type="button"
              disabled={isAdding}
              className={
                dueDate
                  ? 'inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 hover:opacity-90 transition-opacity'
                  : 'inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'
              }
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>{dueDate ? formatRelativeDate(dueDateMs, { nowMs }) : 'Date'}</span>
            </button>
          </DatePicker>
          {dueDate && (
            <button
              type="button"
              aria-label="Clear date"
              onClick={() => setDueDate('')}
              className="pr-2 pl-0.5 py-1.5 hover:opacity-75 transition-opacity"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          key="quick-time-picker"
          className={
            dueTime
              ? 'inline-flex items-center rounded-lg bg-primary text-primary-foreground text-xs font-medium overflow-hidden'
              : 'inline-flex items-center'
          }
        >
          <TimePickerDemo
            value={dueTime}
            onChange={handleQuickTimeChange}
            disabled={isAdding}
          >
            <button
              type="button"
              disabled={isAdding}
              className={
                dueTime
                  ? 'inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 hover:opacity-90 transition-opacity'
                  : 'inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'
              }
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{dueTime ? formatTimeDisplay(dueTimeMs) : 'Time'}</span>
            </button>
          </TimePickerDemo>
          {dueTime && (
            <button
              type="button"
              aria-label="Clear time"
              onClick={() => setDueTime('')}
              className="pr-2 pl-0.5 py-1.5 hover:opacity-75 transition-opacity"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </form>
  );
});

export default QuickAddForm;
