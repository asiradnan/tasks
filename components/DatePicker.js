'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { parseLocalDateString, toLocalDateString } from '@/lib/dateUtils';

const DatePicker = ({
  value,
  onChange,
  disabled,
  className,
  placeholder = 'Date',
  children,
  align = 'start',
}) => {
  const [open, setOpen] = useState(false);
  const selectedDate = value ? parseLocalDateString(value) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {children ? (
          children
        ) : (
          <Button
            type="button"
            variant="outline"
            className={cn(
              'justify-start text-left font-normal',
              !value && 'text-muted-foreground',
              className
            )}
            disabled={disabled}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {selectedDate ? format(selectedDate, 'MMM d') : <span>{placeholder}</span>}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 shadow-xl rounded-2xl" align={align}>
        <Calendar
          mode="single"
          selected={selectedDate}
          defaultMonth={selectedDate}
          onSelect={(date) => {
            onChange(date ? toLocalDateString(date) : '');
          }}
          initialFocus
          className="rounded-2xl border-none"
        />
        <div className="flex justify-between items-center p-3 pt-0 mt-1">
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hover:bg-destructive/10 text-destructive hover:text-destructive"
              aria-label="Clear date"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : (
            <div />
          )}
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => setOpen(false)}
          >
            OK
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;
