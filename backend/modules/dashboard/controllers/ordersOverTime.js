const Order = require('../../../models/Order');
const { resolveDateRanges } = require('../../orders/utils/dateUtils');

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CANDIDATE_BUCKET_COUNTS = [6, 7, 5, 4];
const NICE_STEP_FACTORS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10];

const paiseToRupees = (paise = 0) => Number((paise / 100).toFixed(2));

const toISODateUTC = (date) => date.toISOString().slice(0, 10);

const formatSingleDayLabel = (date) => {
    const month = SHORT_MONTHS[date.getUTCMonth()];
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${month} ${day}`;
};

const formatMultiDayLabel = (startDate, endDate, includeYear = false) => {
    const sMonth = SHORT_MONTHS[startDate.getUTCMonth()];
    const sDay = startDate.getUTCDate();
    const sYear = startDate.getUTCFullYear();

    const eMonth = SHORT_MONTHS[endDate.getUTCMonth()];
    const eDay = endDate.getUTCDate();
    const eYear = endDate.getUTCFullYear();

    if (sYear === eYear && sMonth === eMonth && sDay === eDay) {
        return includeYear ? `${sMonth} ${sDay} '${String(sYear).slice(-2)}` : `${sMonth} ${String(sDay).padStart(2, '0')}`;
    }

    if (sYear === eYear && sMonth === eMonth) {
        const suffix = includeYear ? ` '${String(sYear).slice(-2)}` : '';
        return `${sMonth} ${sDay}–${eDay}${suffix}`;
    }

    if (sYear === eYear) {
        const suffix = includeYear ? ` '${String(sYear).slice(-2)}` : '';
        return `${sMonth} ${sDay}–${eMonth} ${eDay}${suffix}`;
    }

    return `${sMonth} ${sDay} '${String(sYear).slice(-2)}–${eMonth} ${eDay} '${String(eYear).slice(-2)}`;
};

const formatHour12 = (hour24) => {
    const normalized = ((hour24 % 24) + 24) % 24;
    const suffix = normalized >= 12 ? 'PM' : 'AM';
    const hour12 = normalized % 12 === 0 ? 12 : normalized % 12;
    return { hour12, suffix };
};

const formatHourRangeLabel = (startMs, endExclusiveMs) => {
    const startHour = new Date(startMs).getUTCHours();
    const endHour = new Date(endExclusiveMs).getUTCHours();
    const s = formatHour12(startHour);
    const e = formatHour12(endHour);

    return `${s.hour12}${s.suffix}–${e.hour12}${e.suffix}`;
};

/**
 * Choose a bucket count in [4..7] that splits `totalDays` as symmetrically as possible.
 */
const chooseBucketCount = (totalDays) => {
    let bestCount = CANDIDATE_BUCKET_COUNTS[0];
    let bestScore = Infinity;

    for (const count of CANDIDATE_BUCKET_COUNTS) {
        if (totalDays < count) continue;
        const remainder = totalDays % count;
        const imbalance = remainder === 0 ? 0 : Math.min(remainder, count - remainder);
        if (imbalance < bestScore) {
            bestScore = imbalance;
            bestCount = count;
        }
        if (imbalance === 0) break;
    }

    return bestCount;
};

/**
 * Partition [start, end] into symmetrical, contiguous, non-overlapping buckets.
 */
const buildTimeBuckets = (start, end) => {
    const totalMs = end.getTime() - start.getTime() + 1;
    const totalDays = Math.max(1, Math.round(totalMs / MS_PER_DAY));

    // Single day -> 6 symmetrical 4-hour intervals
    if (totalDays === 1) {
        const bucketCount = 6;
        const stepMs = Math.floor(totalMs / bucketCount);
        const buckets = [];

        for (let i = 0; i < bucketCount; i++) {
            const bucketStartMs = start.getTime() + i * stepMs;
            const bucketEndExclusiveMs = i === bucketCount - 1
                ? end.getTime() + 1
                : start.getTime() + (i + 1) * stepMs;

            buckets.push({
                startMs: bucketStartMs,
                endMs: bucketEndExclusiveMs - 1,
                label: formatHourRangeLabel(bucketStartMs, bucketEndExclusiveMs),
                startDate: toISODateUTC(new Date(bucketStartMs)),
                endDate: toISODateUTC(new Date(bucketEndExclusiveMs - 1))
            });
        }

        return { buckets, totalDays, granularity: 'hourly' };
    }

    // 2–7 days -> 1 bucket per day
    if (totalDays <= 7) {
        const buckets = [];
        for (let i = 0; i < totalDays; i++) {
            const bucketStartMs = start.getTime() + i * MS_PER_DAY;
            const bucketEndMs = i === totalDays - 1
                ? end.getTime()
                : bucketStartMs + MS_PER_DAY - 1;
            const dayDate = new Date(bucketStartMs);

            buckets.push({
                startMs: bucketStartMs,
                endMs: bucketEndMs,
                label: formatSingleDayLabel(dayDate),
                startDate: toISODateUTC(dayDate),
                endDate: toISODateUTC(new Date(bucketEndMs))
            });
        }

        return { buckets, totalDays, granularity: 'daily' };
    }

    // > 7 days -> 4–7 symmetrical multi-day buckets (e.g., Dec 1–5, Dec 6–10)
    const bucketCount = chooseBucketCount(totalDays);
    const baseDays = Math.floor(totalDays / bucketCount);
    const extraDays = totalDays % bucketCount;
    const spansMultipleYears = start.getUTCFullYear() !== end.getUTCFullYear();

    const buckets = [];
    let cursorMs = start.getTime();

    for (let i = 0; i < bucketCount; i++) {
        const daysInBucket = baseDays + (i < extraDays ? 1 : 0);
        const bucketStartMs = cursorMs;
        const bucketEndMs = i === bucketCount - 1
            ? end.getTime()
            : bucketStartMs + daysInBucket * MS_PER_DAY - 1;

        const bucketStartDate = new Date(bucketStartMs);
        const bucketEndDate = new Date(bucketEndMs);

        buckets.push({
            startMs: bucketStartMs,
            endMs: bucketEndMs,
            label: formatMultiDayLabel(bucketStartDate, bucketEndDate, spansMultipleYears),
            startDate: toISODateUTC(bucketStartDate),
            endDate: toISODateUTC(bucketEndDate)
        });

        cursorMs = bucketEndMs + 1;
    }

    return { buckets, totalDays, granularity: 'multi-day' };
};

/**
 * Compute symmetrical integer Y-axis ticks (5 ticks: 0..4*step) without overflow.
 */
const computeNiceYAxis = (maxValue, segments = 4) => {
    if (!maxValue || maxValue <= 0) {
        return {
            min: 0,
            max: segments,
            interval: 1,
            ticks: Array.from({ length: segments + 1 }, (_, i) => i)
        };
    }

    const rawStep = maxValue / segments;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const normalized = rawStep / magnitude;

    let step = Math.ceil(rawStep);
    for (const factor of NICE_STEP_FACTORS) {
        if (factor >= normalized) {
            const candidate = Math.ceil(factor * magnitude);
            if (candidate * segments >= maxValue) {
                step = candidate;
                break;
            }
        }
    }

    step = Math.max(1, step);
    const ticks = Array.from({ length: segments + 1 }, (_, i) => i * step);

    return {
        min: 0,
        max: step * segments,
        interval: step,
        ticks
    };
};

/**
 * GET /api/dashboard/orders-over-time
 * Returns symmetrically bucketed order counts and Y-axis scale for the selected date range.
 */
const getOrdersOverTime = async (req, res) => {
    try {
        const { startDate, endDate, range } = req.query;
        const resolved = resolveDateRanges({ startDate, endDate, range });

        if (resolved.error) {
            return res.status(400).json({
                success: false,
                message: resolved.error
            });
        }

        const { start, end } = resolved;
        const { buckets, totalDays, granularity } = buildTimeBuckets(start, end);

        const boundaries = [
            ...buckets.map((bucket) => new Date(bucket.startMs)),
            new Date(buckets[buckets.length - 1].endMs + 1)
        ];

        const aggregated = await Order.aggregate([
            {
                $match: {
                    orderDate: { $gte: start, $lte: end }
                }
            },
            {
                $bucket: {
                    groupBy: '$orderDate',
                    boundaries,
                    default: 'out_of_range',
                    output: {
                        orders: { $sum: 1 },
                        orderValuePaise: { $sum: '$totalAmount' }
                    }
                }
            }
        ]);

        const countsByStartMs = new Map();
        for (const row of aggregated) {
            if (row._id instanceof Date) {
                countsByStartMs.set(row._id.getTime(), row);
            }
        }

        let totalOrders = 0;
        let maxOrders = 0;

        const points = buckets.map((bucket) => {
            const row = countsByStartMs.get(bucket.startMs);
            const orders = row?.orders || 0;
            const orderValue = paiseToRupees(row?.orderValuePaise || 0);

            totalOrders += orders;
            if (orders > maxOrders) {
                maxOrders = orders;
            }

            return {
                label: bucket.label,
                orders,
                orderValue,
                startDate: bucket.startDate,
                endDate: bucket.endDate
            };
        });

        const yAxis = computeNiceYAxis(maxOrders);

        return res.status(200).json({
            success: true,
            message: 'Orders over time fetched successfully',
            data: {
                points,
                yAxis,
                summary: {
                    totalOrders,
                    totalDays,
                    bucketCount: points.length,
                    granularity,
                    startDate: toISODateUTC(start),
                    endDate: toISODateUTC(end)
                }
            }
        });
    } catch (error) {
        console.error('Get orders over time error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch orders over time'
        });
    }
};

module.exports = {
    getOrdersOverTime,
    buildTimeBuckets,
    computeNiceYAxis
};
