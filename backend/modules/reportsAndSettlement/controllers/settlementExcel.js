const ExcelJS = require('exceljs');
const { resolveDateRanges } = require('../../orders/utils/dateUtils');
const {
    Order,
    STATUS_DISPLAY_MAP,
    paiseToRupees,
    normalizeSettlementStatus,
    buildSettlementPipeline
} = require('../utils/settlementQuery');

const CURRENCY_FORMAT = '₹#,##0.00';

const STATUS_TEXT_COLORS = {
    PAID: 'FF15803D',
    PENDING: 'FFB45309',
    PROCESSING: 'FF1D4ED8',
    FAILED: 'FFB91C1C'
};

const formatDateISO = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '—');

const buildReportFilename = (start, end) => {
    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);
    const datePart = startStr === endStr ? startStr : `${startStr}_to_${endStr}`;
    return `settlement-report-${datePart}.xlsx`;
};

const REPORT_COLUMNS = [
    { header: 'Order ID', key: 'orderId', width: 18 },
    { header: 'Order Date', key: 'orderDate', width: 14 },
    { header: 'Order Status', key: 'orderStatus', width: 14 },
    { header: 'Customer Name', key: 'customerName', width: 22 },
    { header: 'Customer Email', key: 'customerEmail', width: 28 },
    { header: 'Customer Phone', key: 'customerPhone', width: 16 },
    { header: 'Merchant Name', key: 'merchantName', width: 24 },
    { header: 'Merchant City', key: 'merchantCity', width: 16 },
    { header: 'Products', key: 'products', width: 36 },
    { header: 'Total Qty', key: 'totalQuantity', width: 11 },
    { header: 'Lender Name', key: 'lenderName', width: 24 },
    { header: 'Lender Code', key: 'lenderCode', width: 14 },
    { header: 'EMI Scheme', key: 'schemeName', width: 20 },
    { header: 'Tenure (Months)', key: 'tenureMonths', width: 15 },
    { header: 'Monthly EMI (INR)', key: 'monthlyEmi', width: 18, numFmt: CURRENCY_FORMAT },
    { header: 'Order Amount (INR)', key: 'orderAmount', width: 19, numFmt: CURRENCY_FORMAT },
    { header: 'Down Payment (INR)', key: 'downPayment', width: 19, numFmt: CURRENCY_FORMAT },
    { header: 'Financed Amount (INR)', key: 'financedAmount', width: 21, numFmt: CURRENCY_FORMAT },
    { header: 'Processing Fee (INR)', key: 'platformFee', width: 20, numFmt: CURRENCY_FORMAT },
    { header: 'Merchant Settlement (INR)', key: 'settlementAmount', width: 24, numFmt: CURRENCY_FORMAT },
    { header: 'Settlement Status', key: 'settlementStatusLabel', width: 17 },
    { header: 'Settlement Date', key: 'settlementDate', width: 15 },
    { header: 'Transaction Reference', key: 'transactionReference', width: 24 }
];

const styleBorder = {
    top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
};

/**
 * Build an ExcelJS workbook Buffer from populated Order settlement documents.
 */
const buildSettlementWorkbookBuffer = async ({ records, start, end, statusLabel }) => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CleverPe Admin';
    workbook.created = new Date();

    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);

    // Sheet 1: Detailed Settlement Records
    const sheet = workbook.addWorksheet('Settlement Report', {
        views: [{ state: 'frozen', ySplit: 4 }]
    });

    sheet.columns = REPORT_COLUMNS.map(({ key, width, numFmt }) => ({
        key,
        width,
        style: numFmt ? { numFmt } : undefined
    }));

    const lastColLetter = sheet.getColumn(REPORT_COLUMNS.length).letter;

    // Banner Title & Metadata Rows
    sheet.mergeCells(`A1:${lastColLetter}1`);
    const titleCell = sheet.getCell('A1');
    titleCell.value = `CleverPe Merchant Settlement Report (${startStr} to ${endStr})`;
    titleCell.font = { bold: true, size: 14, color: { argb: 'FF0F172A' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    sheet.getRow(1).height = 28;

    sheet.mergeCells(`A2:${lastColLetter}2`);
    const metaCell = sheet.getCell('A2');
    metaCell.value = `Generated: ${new Date().toISOString()}   |   Records: ${records.length}   |   Status Filter: ${statusLabel || 'All'}`;
    metaCell.font = { size: 10, color: { argb: 'FF475569' } };
    metaCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    sheet.getRow(2).height = 20;

    sheet.getRow(3).height = 8;

    // Header Row (Row 4)
    const headerRow = sheet.getRow(4);
    headerRow.values = REPORT_COLUMNS.map((col) => col.header);
    headerRow.height = 26;
    headerRow.eachCell((cell, colNumber) => {
        const colDef = REPORT_COLUMNS[colNumber - 1];
        cell.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
        cell.alignment = {
            vertical: 'middle',
            horizontal: colDef.numFmt || colDef.key === 'totalQuantity' || colDef.key === 'tenureMonths'
                ? 'right'
                : 'left'
        };
        cell.border = styleBorder;
    });

    sheet.autoFilter = {
        from: 'A4',
        to: `${lastColLetter}4`
    };

    const totals = {
        totalQuantity: 0,
        orderAmountPaise: 0,
        downPaymentPaise: 0,
        financedAmountPaise: 0,
        deductionsPaise: 0,
        settlementAmountPaise: 0,
        paidPaise: 0,
        pendingPaise: 0,
        failedPaise: 0,
        completedCount: 0,
        pendingCount: 0,
        processingCount: 0,
        failedCount: 0
    };

    records.forEach((doc, idx) => {
        const paymentStatus = doc.settlement?.paymentStatus || 'PENDING';
        const orderAmountPaise = doc.totalAmount || 0;
        const downPaymentPaise = doc.emiDetails?.downPayment || 0;
        const financedAmountPaise = doc.emiDetails?.financedAmount || 0;
        const deductionsPaise = doc.settlement?.deductions || 0;
        const settlementAmountPaise = doc.settlement?.paymentAmount || 0;

        totals.totalQuantity += doc.totalQuantity || 0;
        totals.orderAmountPaise += orderAmountPaise;
        totals.downPaymentPaise += downPaymentPaise;
        totals.financedAmountPaise += financedAmountPaise;
        totals.deductionsPaise += deductionsPaise;
        totals.settlementAmountPaise += settlementAmountPaise;

        if (paymentStatus === 'PAID') {
            totals.paidPaise += settlementAmountPaise;
            totals.completedCount += 1;
        } else if (paymentStatus === 'FAILED') {
            totals.failedPaise += settlementAmountPaise;
            totals.failedCount += 1;
        } else {
            totals.pendingPaise += settlementAmountPaise;
            if (paymentStatus === 'PROCESSING') totals.processingCount += 1;
            else totals.pendingCount += 1;
        }

        const productList = (doc.items || [])
            .map((item) => `${item.itemName} (x${item.quantity})`)
            .join(', ');

        const row = sheet.addRow({
            orderId: doc.orderId,
            orderDate: formatDateISO(doc.orderDate),
            orderStatus: doc.orderStatus,
            customerName: doc.customer?.fullName || 'Unknown Customer',
            customerEmail: doc.customer?.email || '—',
            customerPhone: doc.customer?.phone || '—',
            merchantName: doc.merchant?.businessName || 'Unknown Merchant',
            merchantCity: doc.merchant?.city || '—',
            products: productList || '—',
            totalQuantity: doc.totalQuantity || 0,
            lenderName: doc.lender?.lenderName || 'Unknown Lender',
            lenderCode: doc.lender?.lenderCode || '—',
            schemeName: doc.emiDetails?.schemeName || '—',
            tenureMonths: doc.emiDetails?.tenureMonths || 0,
            monthlyEmi: paiseToRupees(doc.emiDetails?.monthlyEmi || 0),
            orderAmount: paiseToRupees(orderAmountPaise),
            downPayment: paiseToRupees(downPaymentPaise),
            financedAmount: paiseToRupees(financedAmountPaise),
            platformFee: paiseToRupees(deductionsPaise),
            settlementAmount: paiseToRupees(settlementAmountPaise),
            settlementStatusLabel: STATUS_DISPLAY_MAP[paymentStatus] || paymentStatus,
            settlementDate: formatDateISO(doc.settlement?.settlementDate),
            transactionReference: doc.settlement?.transactionReference || '—'
        });

        row.height = 20;
        row.eachCell((cell, colNumber) => {
            const colDef = REPORT_COLUMNS[colNumber - 1];
            if (idx % 2 === 1) {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            }
            if (colDef.key === 'products') {
                cell.alignment = { vertical: 'middle', wrapText: true };
            } else {
                cell.alignment = {
                    vertical: 'middle',
                    horizontal: colDef.numFmt || colDef.key === 'totalQuantity' || colDef.key === 'tenureMonths'
                        ? 'right'
                        : 'left'
                };
            }
            if (colDef.key === 'settlementStatusLabel') {
                cell.font = {
                    bold: true,
                    color: { argb: STATUS_TEXT_COLORS[paymentStatus] || 'FF0F172A' }
                };
            }
            cell.border = styleBorder;
        });
    });

    // Totals Row
    const totalRow = sheet.addRow({
        orderId: 'TOTAL',
        totalQuantity: totals.totalQuantity,
        orderAmount: paiseToRupees(totals.orderAmountPaise),
        downPayment: paiseToRupees(totals.downPaymentPaise),
        financedAmount: paiseToRupees(totals.financedAmountPaise),
        platformFee: paiseToRupees(totals.deductionsPaise),
        settlementAmount: paiseToRupees(totals.settlementAmountPaise)
    });
    totalRow.height = 24;
    totalRow.eachCell((cell, colNumber) => {
        const colDef = REPORT_COLUMNS[colNumber - 1];
        cell.font = { bold: true, size: 11, color: { argb: 'FF0F172A' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
        cell.alignment = {
            vertical: 'middle',
            horizontal: colDef.numFmt || colDef.key === 'totalQuantity' ? 'right' : 'left'
        };
        cell.border = {
            top: { style: 'medium', color: { argb: 'FF94A3B8' } },
            bottom: { style: 'double', color: { argb: 'FF94A3B8' } },
            left: styleBorder.left,
            right: styleBorder.right
        };
    });

    // Sheet 2: Calculation Overview Summary
    const summarySheet = workbook.addWorksheet('Overview');
    summarySheet.columns = [
        { header: 'Metric', key: 'metric', width: 42 },
        { header: 'Value', key: 'value', width: 22 }
    ];
    const sumHeader = summarySheet.getRow(1);
    sumHeader.height = 24;
    sumHeader.eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
        cell.alignment = { vertical: 'middle' };
    });

    const summaryRows = [
        { metric: 'Report Period', value: `${startStr} to ${endStr}` },
        { metric: 'Total Records', value: records.length },
        { metric: 'Total Order Amount (INR)', value: paiseToRupees(totals.orderAmountPaise), isCurrency: true },
        { metric: 'Total Down Payment (INR)', value: paiseToRupees(totals.downPaymentPaise), isCurrency: true },
        { metric: 'Total Financed Amount (INR)', value: paiseToRupees(totals.financedAmountPaise), isCurrency: true },
        { metric: 'Processing / Platform Fee (INR)', value: paiseToRupees(totals.deductionsPaise), isCurrency: true },
        { metric: 'Merchant Settlement Amount - Paid (INR)', value: paiseToRupees(totals.paidPaise), isCurrency: true },
        { metric: 'Pending Settlement Amount (INR)', value: paiseToRupees(totals.pendingPaise), isCurrency: true },
        { metric: 'Failed Settlement Amount (INR)', value: paiseToRupees(totals.failedPaise), isCurrency: true },
        { metric: 'Completed Orders', value: totals.completedCount },
        { metric: 'Pending Orders', value: totals.pendingCount },
        { metric: 'Processing Orders', value: totals.processingCount },
        { metric: 'Failed Orders', value: totals.failedCount }
    ];

    summaryRows.forEach((entry) => {
        const r = summarySheet.addRow({ metric: entry.metric, value: entry.value });
        r.height = 20;
        r.getCell(1).font = { bold: true, color: { argb: 'FF334155' } };
        const valCell = r.getCell(2);
        if (entry.isCurrency) {
            valCell.numFmt = CURRENCY_FORMAT;
        }
        valCell.alignment = { horizontal: 'right', vertical: 'middle' };
        r.eachCell((cell) => {
            cell.border = styleBorder;
        });
    });

    return workbook.xlsx.writeBuffer();
};

/**
 * GET /api/reports/export
 * Generates and downloads a formatted .xlsx settlement report named with the selected date filter.
 */
const downloadSettlementExcel = async (req, res) => {
    try {
        const resolvedDates = resolveDateRanges(req.query);
        if (resolvedDates.error) {
            return res.status(400).json({
                success: false,
                message: resolvedDates.error
            });
        }

        const statusFilter = req.query.status ?? req.query.settlementStatus;
        const normalizedStatus = normalizeSettlementStatus(statusFilter);
        if (normalizedStatus.error) {
            return res.status(400).json({
                success: false,
                message: normalizedStatus.error
            });
        }

        const { start, end } = resolvedDates;
        const basePipeline = buildSettlementPipeline({
            start,
            end,
            status: normalizedStatus.status,
            search: req.query.search
        });

        const records = await Order.aggregate([
            ...basePipeline,
            { $sort: { orderDate: -1, _id: -1 } }
        ]);

        const filename = buildReportFilename(start, end);
        const statusLabel = normalizedStatus.status
            ? STATUS_DISPLAY_MAP[normalizedStatus.status]
            : 'All';

        const buffer = await buildSettlementWorkbookBuffer({
            records,
            start,
            end,
            statusLabel
        });

        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

        return res.status(200).send(Buffer.from(buffer));
    } catch (error) {
        console.error('Export settlement Excel error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to generate settlement Excel report'
        });
    }
};

module.exports = {
    downloadSettlementExcel,
    buildSettlementWorkbookBuffer,
    buildReportFilename
};

