'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Clock, Trash2 } from 'lucide-react';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { TimeClock } from '@mui/x-date-pickers/TimeClock';
import dayjs from 'dayjs';
import { cn } from '@/lib/utils';

const getPeriodFromValue = (val) => {
  if (!val) return 'AM';
  return dayjs(`1970-01-01T${val}`).format('A');
};

const TimePickerDemo = ({
  value,
  onChange,
  disabled,
  className,
  children,
  align = 'start',
}) => {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('hours');
  const [period, setPeriod] = useState(() => getPeriodFromValue(value));

  useEffect(() => {
    setPeriod(getPeriodFromValue(value));
  }, [value]);

  const getTimeValue = () => {
    if (!value) return null;
    return dayjs(`1970-01-01T${value}`);
  };

  const handleTimeChange = (newValue) => {
    if (!newValue) {
      onChange('');
      return;
    }
    let hours = newValue.hour();
    if (period === 'PM' && hours < 12) hours += 12;
    if (period === 'AM' && hours >= 12) hours -= 12;
    const adjusted = newValue.hour(hours);
    onChange(adjusted.format('HH:mm'));
  };

  const setMeridiem = (newPeriod) => {
    if (newPeriod === period) return;
    setPeriod(newPeriod);
    if (value) {
      const currentTime = dayjs(`1970-01-01T${value}`);
      let hours = currentTime.hour();
      if (newPeriod === 'PM' && hours < 12) hours += 12;
      if (newPeriod === 'AM' && hours >= 12) hours -= 12;
      onChange(currentTime.hour(hours).format('HH:mm'));
    }
  };

  const handleClearTime = () => {
    onChange('');
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (newOpen) {
          setView('hours');
          setPeriod(getPeriodFromValue(value));
        }
      }}
    >
      <PopoverTrigger asChild>
        {children ? (
          children
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              'justify-start text-left font-normal',
              !value && 'text-muted-foreground',
              className
            )}
          >
            <Clock className="mr-1.5 h-4 w-4" />
            {value ? (
              dayjs(`1970-01-01T${value}`).format('h:mm A')
            ) : (
              <span>Time</span>
            )}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0 rounded-2xl shadow-xl" align={align}>
        <div className="p-0">
          {/* Header */}
          <div className="flex justify-between items-center p-2.5 border-b mb-2">
            <div className="flex gap-1 text-2xl font-bold ml-3 tabular-nums">
              <button
                type="button"
                className={`cursor-pointer transition-colors ${
                  view === 'hours'
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setView('hours')}
              >
                {value ? dayjs(`1970-01-01T${value}`).format('hh') : '12'}
              </button>
              <span className="text-muted-foreground">:</span>
              <button
                type="button"
                className={`cursor-pointer transition-colors ${
                  view === 'minutes'
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                onClick={() => setView('minutes')}
              >
                {value ? dayjs(`1970-01-01T${value}`).format('mm') : '00'}
              </button>
            </div>
            <div className="flex gap-1 mr-1.5">
              <Button
                type="button"
                variant={period === 'AM' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMeridiem('AM')}
                className="w-12 h-8 rounded-lg"
              >
                AM
              </Button>
              <Button
                type="button"
                variant={period === 'PM' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMeridiem('PM')}
                className="w-12 h-8 rounded-lg"
              >
                PM
              </Button>
            </div>
          </div>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimeClock
              view={view}
              onViewChange={setView}
              value={getTimeValue()}
              onChange={handleTimeChange}
              ampm
              className="mx-auto"
              sx={{
                width: 240,
                '& .MuiClockPointer-root': {
                  backgroundColor: 'hsl(var(--primary))',
                },
                '& .MuiClockPointer-thumb': {
                  backgroundColor: 'hsl(var(--primary))',
                  borderColor: 'hsl(var(--primary))',
                },
                '& .MuiClockNumber-root.Mui-selected': {
                  backgroundColor: 'hsl(var(--primary))',
                  color: 'hsl(var(--primary-foreground))',
                },
                '& .MuiClock-pin': {
                  backgroundColor: 'hsl(var(--primary))',
                },
                '& .MuiClock-clock': {
                  backgroundColor: 'hsl(var(--card))',
                },
                '& .MuiClockNumber-root': {
                  color: 'hsl(var(--foreground))',
                },
              }}
            />
          </LocalizationProvider>
          <div className="flex justify-between items-center h-10 m-3 mt-0">
            {value ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="hover:bg-destructive/10 text-destructive hover:text-destructive"
                aria-label="Clear time"
                onClick={handleClearTime}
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
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default TimePickerDemo;
