const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;

export const TASK_SECTION = {
  OVERDUE: 'OVERDUE',
  TODAY: 'TODAY',
  TOMORROW: 'TOMORROW',
  UPCOMING: 'UPCOMING',
  NO_DATE: 'NO_DATE',
};

export const SECTION_ORDER = [
  TASK_SECTION.OVERDUE,
  TASK_SECTION.TODAY,
  TASK_SECTION.TOMORROW,
  TASK_SECTION.UPCOMING,
  TASK_SECTION.NO_DATE,
];

export const SECTION_LABELS = {
  [TASK_SECTION.OVERDUE]: 'Overdue',
  [TASK_SECTION.TODAY]: 'Today',
  [TASK_SECTION.TOMORROW]: 'Tomorrow',
  [TASK_SECTION.UPCOMING]: 'Upcoming',
  [TASK_SECTION.NO_DATE]: 'No date',
};

/**
 * Parses a "yyyy-MM-dd" string into a local-midnight Date object,
 * avoiding the UTC-midnight off-by-one-day bug of `new Date("yyyy-MM-dd")`.
 */
export function parseLocalDateString(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

/**
 * Formats a Date or epoch ms into a local "yyyy-MM-dd" string.
 */
export function toLocalDateString(value) {
  if (value == null) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Converts a "yyyy-MM-dd" string into local-midnight epoch ms.
 */
export function dateStringToLocalMidnightMs(dateStr) {
  const d = parseLocalDateString(dateStr);
  return d ? d.getTime() : null;
}

export function todayMidnightMs(nowMs = Date.now()) {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function tomorrowMidnightMs(nowMs = Date.now()) {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return d.getTime();
}

export function getHourFromMs(timeMs) {
  const safe = Math.max(0, Number(timeMs) || 0);
  return Math.floor(safe / HOUR_MS) % 24;
}

export function getMinuteFromMs(timeMs) {
  const safe = Math.max(0, Number(timeMs) || 0);
  return Math.floor((safe % HOUR_MS) / MINUTE_MS);
}

export function msToTimeString(timeMs) {
  if (timeMs == null) return '';
  const h = String(getHourFromMs(timeMs)).padStart(2, '0');
  const m = String(getMinuteFromMs(timeMs)).padStart(2, '0');
  return `${h}:${m}`;
}

export function timeStringToMs(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const [hStr, mStr] = timeStr.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * HOUR_MS + m * MINUTE_MS;
}

/**
 * Combines a local-midnight date timestamp and time-since-midnight offset into
 * an exact local epoch timestamp, safe across DST transitions.
 */
export function combineDateAndTimeMs(dateMs, timeMs) {
  const d = new Date(dateMs);
  const h = getHourFromMs(timeMs);
  const m = getMinuteFromMs(timeMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m, 0, 0).getTime();
}

function startOfLocalDay(ms) {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function dayDiffFromToday(dateMs, nowMs = Date.now()) {
  const taskDay = startOfLocalDay(dateMs);
  const today = startOfLocalDay(nowMs);
  const utcTask = Date.UTC(taskDay.getFullYear(), taskDay.getMonth(), taskDay.getDate());
  const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((utcTask - utcToday) / 86_400_000);
}

const SAME_YEAR_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

const FULL_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const TIME_FORMATTER_12H = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

/**
 * Matches Android DateUtils.toFormattedDate:
 * "Today", "Tomorrow", "Yesterday", "Fri, Dec 18" (same year), or "Dec 18, 2027".
 */
export function formatRelativeDate(dateMs, { nowMs = Date.now(), alwaysIncludeYear = false } = {}) {
  if (dateMs == null) return '';
  const diff = dayDiffFromToday(dateMs, nowMs);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';

  const taskDate = new Date(dateMs);
  const today = new Date(nowMs);

  if (!alwaysIncludeYear && taskDate.getFullYear() === today.getFullYear()) {
    return SAME_YEAR_DATE_FORMATTER.format(taskDate);
  }

  return FULL_DATE_FORMATTER.format(taskDate);
}

export function formatFullDate(dateMs) {
  if (dateMs == null) return '';
  return FULL_DATE_FORMATTER.format(new Date(dateMs));
}

export function formatTimeDisplay(timeMs) {
  if (timeMs == null) return '';
  const h = getHourFromMs(timeMs);
  const m = getMinuteFromMs(timeMs);
  return TIME_FORMATTER_12H.format(new Date(1970, 0, 1, h, m));
}

export function formatTaskSchedule(dateMs, timeMs, nowMs = Date.now()) {
  const parts = [];
  if (dateMs != null) parts.push(formatRelativeDate(dateMs, { nowMs }));
  if (timeMs != null) parts.push(formatTimeDisplay(timeMs));
  return parts.join(', ');
}

/**
 * Matches Android DateUtils.classifyTaskSection:
 * Tasks scheduled for today stay under TODAY even after their time passes.
 */
export function classifyTaskSection(dateMs, nowMs = Date.now()) {
  if (dateMs == null) return TASK_SECTION.NO_DATE;
  const diff = dayDiffFromToday(dateMs, nowMs);
  if (diff < 0) return TASK_SECTION.OVERDUE;
  if (diff === 0) return TASK_SECTION.TODAY;
  if (diff === 1) return TASK_SECTION.TOMORROW;
  return TASK_SECTION.UPCOMING;
}

/**
 * Matches Android TaskDAO ordering:
 * date IS NULL ASC, date ASC, time IS NULL DESC, time ASC, last_modified DESC, uuid ASC
 */
export function compareActiveTasks(a, b) {
  const aHasDate = a.date != null;
  const bHasDate = b.date != null;
  if (aHasDate !== bHasDate) return aHasDate ? -1 : 1;

  if (aHasDate && bHasDate && a.date !== b.date) {
    return a.date - b.date;
  }

  const aHasTime = a.time != null;
  const bHasTime = b.time != null;
  if (aHasTime !== bHasTime) return aHasTime ? 1 : -1;

  if (aHasTime && bHasTime && a.time !== b.time) {
    return a.time - b.time;
  }

  const aMod = a.last_modified ?? 0;
  const bMod = b.last_modified ?? 0;
  if (aMod !== bMod) return bMod - aMod;

  return String(a.uuid).localeCompare(String(b.uuid));
}

/**
 * Matches Android HomeViewModel completed ordering: most recently modified first.
 */
export function compareCompletedTasks(a, b) {
  const aMod = a.last_modified ?? 0;
  const bMod = b.last_modified ?? 0;
  if (aMod !== bMod) return bMod - aMod;
  return String(a.uuid).localeCompare(String(b.uuid));
}
