'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Clock, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const CLOCK_SIZE = 224;
const CLOCK_CENTER = CLOCK_SIZE / 2;
const NUMBER_RADIUS = 86;
const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES_MARKERS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function parseTimeValue(val) {
  if (!val || typeof val !== 'string' || !val.includes(':')) {
    return { hour12: 12, minute: 0, period: 'AM', hasValue: false };
  }
  const [hStr, mStr] = val.split(':');
  const h24 = parseInt(hStr, 10);
  const minute = parseInt(mStr, 10);
  if (Number.isNaN(h24) || Number.isNaN(minute)) {
    return { hour12: 12, minute: 0, period: 'AM', hasValue: false };
  }
  const period = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hour12,
    minute: Math.max(0, Math.min(59, minute)),
    period,
    hasValue: true,
  };
}

function to24HourString(hour12, minute, period) {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  const hh = String(h24).padStart(2, '0');
  const mm = String(Math.max(0, Math.min(59, minute))).padStart(2, '0');
  return `${hh}:${mm}`;
}

function format12HourLabel(val) {
  const { hour12, minute, period, hasValue } = parseTimeValue(val);
  if (!hasValue) return '';
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

function getAngleFromPointer(clientX, clientY, rect) {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;
  return deg;
}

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
  const [isDragging, setIsDragging] = useState(false);
  const dialRef = useRef(null);

  const parsed = parseTimeValue(value);
  const [hour12, setHour12] = useState(parsed.hour12);
  const [minute, setMinute] = useState(parsed.minute);
  const [period, setPeriod] = useState(parsed.period);
  const [hasSelection, setHasSelection] = useState(parsed.hasValue);

  useEffect(() => {
    const next = parseTimeValue(value);
    setHour12(next.hour12);
    setMinute(next.minute);
    setPeriod(next.period);
    setHasSelection(next.hasValue);
  }, [value]);

  const computeValueFromEvent = (e) => {
    const rect = dialRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const deg = getAngleFromPointer(e.clientX, e.clientY, rect);
    if (view === 'hours') {
      const step = Math.round(deg / 30) % 12;
      return step === 0 ? 12 : step;
    }
    return Math.round(deg / 6) % 60;
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    dialRef.current?.setPointerCapture?.(e.pointerId);
    setIsDragging(true);

    const nextVal = computeValueFromEvent(e);
    if (nextVal == null) return;

    setHasSelection(true);
    if (view === 'hours') {
      setHour12(nextVal);
    } else {
      setMinute(nextVal);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const nextVal = computeValueFromEvent(e);
    if (nextVal == null) return;

    if (view === 'hours') {
      setHour12(nextVal);
    } else {
      setMinute(nextVal);
    }
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    dialRef.current?.releasePointerCapture?.(e.pointerId);
    setIsDragging(false);

    const nextVal = computeValueFromEvent(e);
    const finalHour = view === 'hours' && nextVal != null ? nextVal : hour12;
    const finalMinute = view === 'minutes' && nextVal != null ? nextVal : minute;

    setHasSelection(true);
    setHour12(finalHour);
    setMinute(finalMinute);
    onChange(to24HourString(finalHour, finalMinute, period));

    if (view === 'hours') {
      setView('minutes');
    }
  };

  const handlePeriodChange = (nextPeriod) => {
    if (nextPeriod === period) return;
    setPeriod(nextPeriod);
    if (hasSelection) {
      onChange(to24HourString(hour12, minute, nextPeriod));
    }
  };

  const handleClearTime = () => {
    setHasSelection(false);
    setHour12(12);
    setMinute(0);
    setPeriod('AM');
    onChange('');
    setOpen(false);
  };

  const handAngle =
    view === 'hours' ? (hour12 % 12) * 30 : minute * 6;
  const showMinuteDot = view === 'minutes' && minute % 5 !== 0;

  return (
    <Popover
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (newOpen) {
          setView('hours');
          setIsDragging(false);
          const next = parseTimeValue(value);
          setHour12(next.hour12);
          setMinute(next.minute);
          setPeriod(next.period);
          setHasSelection(next.hasValue);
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
            {value ? format12HourLabel(value) : <span>Time</span>}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-[272px] p-0 rounded-2xl shadow-xl" align={align}>
        {/* Header */}
        <div className="flex justify-between items-center p-2.5 border-b">
          <div className="flex items-center gap-0.5 text-2xl font-bold ml-3 tabular-nums">
            <button
              type="button"
              onClick={() => setView('hours')}
              className={cn(
                'px-1 rounded-md cursor-pointer transition-colors',
                view === 'hours'
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {hasSelection ? String(hour12).padStart(2, '0') : '12'}
            </button>
            <span className="text-muted-foreground select-none">:</span>
            <button
              type="button"
              onClick={() => setView('minutes')}
              className={cn(
                'px-1 rounded-md cursor-pointer transition-colors',
                view === 'minutes'
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {hasSelection ? String(minute).padStart(2, '0') : '00'}
            </button>
          </div>
          <div className="flex gap-1 mr-1.5">
            <Button
              type="button"
              variant={period === 'AM' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handlePeriodChange('AM')}
              className="w-12 h-8 rounded-lg"
            >
              AM
            </Button>
            <Button
              type="button"
              variant={period === 'PM' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handlePeriodChange('PM')}
              className="w-12 h-8 rounded-lg"
            >
              PM
            </Button>
          </div>
        </div>

        {/* Circular Analog Clock Dial */}
        <div className="flex items-center justify-center py-4 px-3">
          <div
            ref={dialRef}
            role="slider"
            aria-label={view === 'hours' ? 'Select hour' : 'Select minute'}
            aria-valuemin={view === 'hours' ? 1 : 0}
            aria-valuemax={view === 'hours' ? 12 : 59}
            aria-valuenow={view === 'hours' ? hour12 : minute}
            tabIndex={0}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => setIsDragging(false)}
            style={{ width: CLOCK_SIZE, height: CLOCK_SIZE }}
            className="relative rounded-full bg-card select-none touch-none cursor-pointer"
          >
            {/* Center Pin */}
            <div
              className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary pointer-events-none z-10"
            />

            {/* Clock Hand + Selection Thumb */}
            {hasSelection && (
              <div
                style={{
                  height: NUMBER_RADIUS,
                  transform: `translate(-50%, -100%) rotate(${handAngle}deg)`,
                  transition: isDragging ? 'none' : 'transform 150ms ease-out',
                }}
                className="absolute left-1/2 top-1/2 w-[2px] origin-bottom bg-primary pointer-events-none"
              >
                <div className="absolute -top-[18px] left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-primary">
                  {showMinuteDot && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                  )}
                </div>
              </div>
            )}

            {/* Clock Numbers */}
            {(view === 'hours' ? HOURS_12 : MINUTES_MARKERS).map((num, idx) => {
              const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
              const x = CLOCK_CENTER + NUMBER_RADIUS * Math.cos(angleRad);
              const y = CLOCK_CENTER + NUMBER_RADIUS * Math.sin(angleRad);
              const isSelected =
                hasSelection &&
                (view === 'hours' ? hour12 === num : minute === num);

              return (
                <span
                  key={num}
                  style={{ left: x, top: y }}
                  className={cn(
                    'absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium tabular-nums pointer-events-none z-10 transition-colors',
                    isSelected ? 'text-primary-foreground' : 'text-foreground'
                  )}
                >
                  {view === 'minutes' ? String(num).padStart(2, '0') : num}
                </span>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-3 pb-3 pt-0">
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 hover:bg-destructive/10 text-destructive hover:text-destructive"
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
      </PopoverContent>
    </Popover>
  );
};

export default TimePickerDemo;
