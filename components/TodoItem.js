'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Calendar as CalendarIcon,
  Check,
  Clock,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import TimePickerDemo from '@/components/TimePicker.js';
import DatePicker from '@/components/DatePicker.js';
import {
  dateStringToLocalMidnightMs,
  formatFullDate,
  formatTaskSchedule,
  formatTimeDisplay,
  msToTimeString,
  timeStringToMs,
  todayMidnightMs,
  toLocalDateString,
  tomorrowMidnightMs,
} from '@/lib/dateUtils';

const MAX_TASK_NAME_LENGTH = 100;

const TodoItem = ({ todo, nowMs, isOverdue = false, onToggle, onDelete, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editedName, setEditedName] = useState(todo.name);
  const [editedDate, setEditedDate] = useState(
    todo.date != null ? toLocalDateString(todo.date) : ''
  );
  const [editedTime, setEditedTime] = useState(
    todo.time != null ? msToTimeString(todo.time) : ''
  );

  // Always sync edit fields from the latest todo when opening the dialog
  useEffect(() => {
    if (isEditing) {
      setEditedName(todo.name);
      setEditedDate(todo.date != null ? toLocalDateString(todo.date) : '');
      setEditedTime(todo.time != null ? msToTimeString(todo.time) : '');
    }
  }, [isEditing, todo]);

  const todayStr = toLocalDateString(todayMidnightMs(nowMs));
  const tomorrowStr = toLocalDateString(tomorrowMidnightMs(nowMs));

  const trimmedName = editedName.trim();

  const handleTimeChange = (nextTime) => {
    setEditedTime(nextTime || '');
    // Match Android: auto-default date to Today when picking a time without a date
    if (nextTime && !editedDate) {
      setEditedDate(todayStr);
    }
  };

  const handleSave = async () => {
    if (!trimmedName || isSaving) return;

    const dateMs = editedDate ? dateStringToLocalMidnightMs(editedDate) : null;
    const timeMs = editedTime ? timeStringToMs(editedTime) : null;

    setIsSaving(true);
    const ok = await onEdit(todo.uuid, {
      name: trimmedName,
      date: dateMs,
      time: timeMs,
    });
    setIsSaving(false);
    if (ok) {
      setIsEditing(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    const ok = await onDelete(todo.uuid);
    setIsDeleting(false);
    if (ok) {
      setShowDeleteConfirm(false);
      setIsEditing(false);
    }
  };

  const handleToggleFromDialog = () => {
    onToggle(todo, !todo.completed);
    setIsEditing(false);
  };

  const scheduleText = formatTaskSchedule(todo.date, todo.time, nowMs);
  const editedDateMs = editedDate ? dateStringToLocalMidnightMs(editedDate) : null;
  const editedTimeMs = editedTime ? timeStringToMs(editedTime) : null;

  return (
    <>
      <div className="group flex items-start gap-1 px-2 py-2.5 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.04]">
        <button
          type="button"
          role="checkbox"
          aria-checked={todo.completed}
          aria-label={todo.completed ? `Mark "${todo.name}" incomplete` : `Mark "${todo.name}" completed`}
          onClick={() => onToggle(todo, !todo.completed)}
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/[0.06] dark:hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {todo.completed ? (
            <Check className="h-[19px] w-[19px] text-muted-foreground transition-transform duration-150" strokeWidth={2.2} />
          ) : (
            <span className="h-[19px] w-[19px] rounded-full border-[1.75px] border-foreground transition-colors group-hover:border-foreground/80" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="flex min-w-0 flex-1 flex-col items-start py-1.5 pr-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
        >
          <span
            className={`w-full break-words text-[15px] leading-snug transition-colors ${
              todo.completed
                ? 'line-through text-foreground/45'
                : 'text-foreground'
            }`}
          >
            {todo.name}
          </span>

          {scheduleText && (
            <span
              className={`mt-1 inline-flex items-center gap-1.5 text-xs ${
                todo.completed
                  ? 'text-muted-foreground/60'
                  : isOverdue
                  ? 'text-destructive'
                  : 'text-muted-foreground'
              }`}
            >
              {todo.time != null ? (
                <Clock className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{scheduleText}</span>
            </span>
          )}
        </button>
      </div>

      {/* Edit Task Dialog (Android TaskScreen style) */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="w-[min(440px,calc(100vw-1.5rem))] rounded-2xl bg-popover p-5 sm:p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="text-base font-medium">Edit task</DialogTitle>
            <DialogDescription className="sr-only">
              Update task title, date, or time, or delete this task.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Input
                value={editedName}
                maxLength={MAX_TASK_NAME_LENGTH}
                onChange={(e) => setEditedName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    e.preventDefault();
                    if (trimmedName && !isSaving) handleSave();
                  }
                }}
                placeholder="Task name"
                aria-label="Task name"
                className="border-0 bg-card text-base font-medium h-11 rounded-xl px-3.5 focus-visible:ring-1"
              />
              {!trimmedName && (
                <p className="mt-1.5 text-xs text-destructive px-1">
                  Task title cannot be empty
                </p>
              )}
            </div>

            {/* Quick Today / Tomorrow chips */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditedDate(editedDate === todayStr ? '' : todayStr)}
                className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                  editedDate === todayStr
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-transparent text-muted-foreground border-border hover:text-foreground hover:bg-secondary'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setEditedDate(editedDate === tomorrowStr ? '' : tomorrowStr)}
                className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                  editedDate === tomorrowStr
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-transparent text-muted-foreground border-border hover:text-foreground hover:bg-secondary'
                }`}
              >
                Tomorrow
              </button>
            </div>

            {/* Grouped Date & Time surface card (Android TaskBody style) */}
            <div className="rounded-[14px] bg-card overflow-hidden">
              <div className="flex items-center">
                <DatePicker
                  value={editedDate}
                  onChange={setEditedDate}
                  align="start"
                >
                  <button
                    type="button"
                    className="flex flex-1 items-center gap-3.5 px-4 py-3 text-left text-sm transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                  >
                    <CalendarIcon
                      className={`h-4 w-4 shrink-0 ${
                        editedDate ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    />
                    <span className={editedDate ? 'text-foreground' : 'text-muted-foreground'}>
                      {editedDateMs != null ? formatFullDate(editedDateMs) : 'Select date'}
                    </span>
                  </button>
                </DatePicker>
                {editedDate && (
                  <button
                    type="button"
                    aria-label="Clear date"
                    onClick={() => setEditedDate('')}
                    className="mr-1.5 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-black/[0.06] dark:hover:bg-white/[0.08] hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mx-4 border-t border-border/60" />

              <div className="flex items-center">
                <TimePickerDemo
                  value={editedTime}
                  onChange={handleTimeChange}
                  align="start"
                >
                  <button
                    type="button"
                    className="flex flex-1 items-center gap-3.5 px-4 py-3 text-left text-sm transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                  >
                    <Clock
                      className={`h-4 w-4 shrink-0 ${
                        editedTime ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    />
                    <span className={editedTime ? 'text-foreground' : 'text-muted-foreground'}>
                      {editedTimeMs != null ? formatTimeDisplay(editedTimeMs) : 'Select time'}
                    </span>
                  </button>
                </TimePickerDemo>
                {editedTime && (
                  <button
                    type="button"
                    aria-label="Clear time"
                    onClick={() => setEditedTime('')}
                    className="mr-1.5 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-black/[0.06] dark:hover:bg-white/[0.08] hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-between pt-1 gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
                className="text-destructive hover:text-destructive hover:bg-destructive/10 px-2.5 rounded-full"
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Delete
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleToggleFromDialog}
                  className="rounded-full"
                >
                  {todo.completed ? 'Mark incomplete' : 'Complete'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSave}
                  disabled={!trimmedName || isSaving}
                  className="rounded-full px-4"
                >
                  {isSaving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                  {isSaving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Deletion Dialog (matches Android ConfirmDeletionAlert) */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="w-[min(360px,calc(100vw-2rem))] rounded-2xl bg-popover p-6">
          <DialogHeader className="text-left">
            <DialogTitle className="text-base font-semibold">Delete task</DialogTitle>
            <DialogDescription className="pt-1 text-sm text-muted-foreground">
              Are you sure you want to delete &ldquo;{todo.name}&rdquo;?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 flex-row justify-end gap-2 sm:space-x-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={isDeleting}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="rounded-full px-4"
            >
              {isDeleting && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TodoItem;
