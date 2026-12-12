const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DEFAULT_RANGE_DAYS = 30;

const normalizeQueryParam = (value) => {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed === '' ? undefined : trimmed;
    }
    return value;
};

/**
 * Check whether a string matches YYYY-MM-DD and represents a valid calendar date.
 */
const isValidDateRegex = (value) => {
    if (typeof value !== 'string') {
        return false;
    }

    const trimmed = value.trim();
    if (!DATE_ONLY_REGEX.test(trimmed)) {
        return false;
    }

    const [year, month, day] = trimmed.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
};

/**
 * Parse a query date string (YYYY-MM-DD or ISO timestamp) into a UTC Date boundary.
 */
const parseBoundaryDate = (value, isEnd = false) => {
    if (typeof value !== 'string' || !value.trim()) {
        return null;
    }

    const trimmed = value.trim();

    if (DATE_ONLY_REGEX.test(trimmed)) {
        if (!isValidDateRegex(trimmed)) {
            return null;
        }

        const [year, month, day] = trimmed.split('-').map(Number);
        return isEnd
            ? new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999))
            : new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Resolve current [start, end] and immediately preceding [prevStart, prevEnd] UTC windows.
 * Supports both snake_case (start_date, end_date) and camelCase (startDate, endDate).
 */
const resolveDateRanges = ({ startDate, endDate, start_date, end_date, range } = {}) => {
    const rawStart = normalizeQueryParam(start_date) ?? normalizeQueryParam(startDate);
    const rawEnd = normalizeQueryParam(end_date) ?? normalizeQueryParam(endDate);
    const normalizedRange = normalizeQueryParam(range);

    let start;
    let end;

    if (rawStart !== undefined) {
        start = parseBoundaryDate(rawStart, false);
        if (!start) {
            return { error: 'Invalid start_date format. Use YYYY-MM-DD or ISO date.' };
        }
    }

    if (rawEnd !== undefined) {
        end = parseBoundaryDate(rawEnd, true);
        if (!end) {
            return { error: 'Invalid end_date format. Use YYYY-MM-DD or ISO date.' };
        }
    }

    if (!start && !end) {
        const now = new Date();
        end = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate(),
            23, 59, 59, 999
        ));

        let days = DEFAULT_RANGE_DAYS;
        if (normalizedRange === 'today') days = 1;
        else if (normalizedRange === 'week') days = 7;

        start = new Date(end.getTime() - days * MS_PER_DAY + 1);
    } else if (start && !end) {
        const now = new Date();
        end = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate(),
            23, 59, 59, 999
        ));
    } else if (!start && end) {
        start = new Date(end.getTime() - DEFAULT_RANGE_DAYS * MS_PER_DAY + 1);
    }

    if (start > end) {
        return { error: 'start_date cannot be greater than end_date.' };
    }

    const periodMs = end.getTime() - start.getTime() + 1;
    const prevEnd = new Date(start.getTime() - 1);
    const prevStart = new Date(start.getTime() - periodMs);

    return { start, end, prevStart, prevEnd };
};

module.exports = {
    DATE_ONLY_REGEX,
    isValidDateRegex,
    parseBoundaryDate,
    resolveDateRanges
};
