const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Merchant = require('../models/Merchant');
const Lender = require('../models/Lender');
const Customer = require('../models/Customer');
const Item = require('../models/Item');
const Order = require('../models/Order');

// ---------- Helpers ----------

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const pickUnique = (arr, count) => {
    const copy = [...arr];
    const result = [];
    const target = Math.min(count, copy.length);
    for (let i = 0; i < target; i++) {
        const idx = Math.floor(Math.random() * copy.length);
        result.push(copy.splice(idx, 1)[0]);
    }
    return result;
};

/**
 * Returns a random Date between `daysAgoMax` and `daysAgoMin` days before `now`,
 * with randomized time of day so records are spread naturally over the period.
 */
const randomDateInRange = (daysAgoMax, daysAgoMin = 0) => {
    const now = Date.now();
    const maxMs = daysAgoMax * 24 * 60 * 60 * 1000;
    const minMs = daysAgoMin * 24 * 60 * 60 * 1000;
    const offset = minMs + Math.random() * (maxMs - minMs);
    return new Date(now - offset);
};

// ---------- Static Seed Pools ----------

const CITIES = [
    'Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad',
    'Pune', 'Chennai', 'Kolkata', 'Ahmedabad',
    'Jaipur', 'Surat', 'Lucknow', 'Kochi'
];

const CATEGORIES = [
    'Electronics', 'Home Appliances', 'Furniture', 'Fashion',
    'Mobiles & Tablets', 'Fitness & Sports', 'Education & Courses', 'Jewellery'
];

const CATEGORY_ITEMS = {
    'Electronics': [
        { name: '4K Smart LED TV 55"', price: 4599900, desc: 'Ultra HD HDR10+ Smart Television with Dolby Audio' },
        { name: 'Noise Cancelling Headphones', price: 1499900, desc: 'Wireless ANC over-ear headphones with 40h battery' },
        { name: 'Soundbar 5.1 Surround', price: 1899900, desc: 'Dolby Digital 5.1 home theatre soundbar with subwoofer' },
        { name: 'Mirrorless Camera Kit', price: 6499900, desc: '24MP APS-C mirrorless camera with 16-50mm lens' },
        { name: 'Gaming Monitor 27" QHD', price: 2299900, desc: '165Hz IPS QHD gaming display with 1ms response' },
        { name: 'Portable SSD 1TB', price: 899900, desc: 'USB 3.2 Gen 2 NVMe external solid state drive' }
    ],
    'Home Appliances': [
        { name: 'Front Load Washing Machine 8kg', price: 3499900, desc: 'Inverter direct drive 5-star front load washer' },
        { name: 'Double Door Refrigerator 340L', price: 3899900, desc: 'Convertible frost-free smart inverter fridge' },
        { name: 'Split Inverter AC 1.5 Ton', price: 4199900, desc: '5-star dual inverter copper condenser air conditioner' },
        { name: 'Convection Microwave Oven 28L', price: 1299900, desc: 'Stainless steel cavity convection & grill microwave' },
        { name: 'RO + UV Water Purifier', price: 1599900, desc: '7-stage mineralizer water purifier 8L tank' },
        { name: 'Robotic Vacuum Cleaner', price: 2499900, desc: 'LiDAR mapping wet and dry robot vacuum' }
    ],
    'Furniture': [
        { name: 'L-Shaped Fabric Sofa', price: 4299900, desc: '5-seater solid wood frame sectional sofa' },
        { name: 'King Size Storage Bed', price: 3299900, desc: 'Engineered wood hydraulic storage king bed' },
        { name: 'Ergonomic Office Chair', price: 1499900, desc: 'Breathable mesh chair with adjustable lumbar support' },
        { name: '6-Seater Dining Table Set', price: 3799900, desc: 'Sheesham wood dining table with 6 cushioned chairs' },
        { name: 'Sliding Door Wardrobe', price: 2899900, desc: '3-door modern wardrobe with mirror panel' },
        { name: 'Study Desk with Bookshelf', price: 1199900, desc: 'Compact workstation desk with side storage' }
    ],
    'Fashion': [
        { name: 'Tailored Wool Blazer', price: 899900, desc: 'Slim-fit formal wool-blend blazer' },
        { name: 'Leather Messenger Bag', price: 649900, desc: 'Full-grain genuine leather 15-inch laptop bag' },
        { name: 'Running Shoes Pro', price: 799900, desc: 'Lightweight carbon-plated cushioned running shoes' },
        { name: 'Automatic Analog Watch', price: 1899900, desc: 'Sapphire crystal stainless steel mechanical watch' },
        { name: 'Designer Silk Saree', price: 1499900, desc: 'Handwoven Banarasi pure silk festive saree' },
        { name: 'Polarized Aviator Sunglasses', price: 499900, desc: 'UV400 titanium frame polarized sunglasses' }
    ],
    'Mobiles & Tablets': [
        { name: 'Flagship 5G Smartphone 256GB', price: 6999900, desc: 'AMOLED 120Hz display with triple 50MP camera' },
        { name: 'Mid-Range 5G Phone 128GB', price: 2499900, desc: 'Snapdragon processor with 5000mAh fast charge' },
        { name: 'Pro Tablet 11" Wi-Fi', price: 5499900, desc: '11-inch Liquid Retina tablet with stylus support' },
        { name: 'AMOLED Smartwatch GPS', price: 1699900, desc: 'Dual-band GPS fitness and health smartwatch' },
        { name: 'True Wireless Earbuds Pro', price: 999900, desc: 'Active noise cancellation TWS with wireless case' },
        { name: 'MagSafe 10000mAh Powerbank', price: 349900, desc: '20W PD magnetic wireless fast powerbank' }
    ],
    'Fitness & Sports': [
        { name: 'Motorized Folding Treadmill', price: 3999900, desc: '3.5 HP peak motor treadmill with auto incline' },
        { name: 'Adjustable Dumbbell Set 24kg', price: 1399900, desc: 'Pair of quick-dial adjustable weight dumbbells' },
        { name: 'Magnetic Spin Bike', price: 2199900, desc: 'Silent belt-drive indoor cycling exercise bike' },
        { name: 'Hybrid City Bicycle 21-Speed', price: 1899900, desc: 'Alloy frame disc brake hybrid fitness cycle' },
        { name: 'Home Gym Multi-Station', price: 3499900, desc: '70kg weight stack full-body home gym' },
        { name: 'Smart Body Composition Scale', price: 299900, desc: 'Bluetooth BIA scale with 13 body metrics' }
    ],
    'Education & Courses': [
        { name: 'Full-Stack Engineering Bootcamp', price: 4999900, desc: '24-week live mentor-led software engineering program' },
        { name: 'Data Science & AI Certification', price: 5999900, desc: 'Applied ML, LLMs, and analytics 6-month cohort' },
        { name: 'Product Management Fellowship', price: 3499900, desc: '12-week product strategy and execution course' },
        { name: 'UI/UX Design Mastery', price: 2499900, desc: 'Figma, design systems, and portfolio bootcamp' },
        { name: 'Cloud & DevOps Architect Track', price: 3999900, desc: 'AWS, Kubernetes, and Terraform hands-on training' },
        { name: 'Finance & Valuation Workshop', price: 1499900, desc: 'Financial modeling and corporate valuation program' }
    ],
    'Jewellery': [
        { name: '18K Gold Diamond Pendant', price: 3299900, desc: 'BIS hallmarked 18K gold solitaire pendant' },
        { name: '22K Gold Bangle Pair', price: 7499900, desc: 'Traditional handcrafted 22K gold bangles' },
        { name: 'Platinum Couple Band', price: 4599900, desc: '950 platinum matte-finish wedding band' },
        { name: 'Diamond Stud Earrings', price: 2899900, desc: 'IGI certified VVS-EF diamond studs in 18K gold' },
        { name: 'Rose Gold Tennis Bracelet', price: 5299900, desc: '18K rose gold bracelet with natural diamonds' },
        { name: 'Pearl & Gold Drop Necklace', price: 1999900, desc: 'Freshwater pearl necklace with 18K gold clasp' }
    ]
};

const FIRST_NAMES = [
    'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
    'Ananya', 'Diya', 'Saanvi', 'Aadhya', 'Kiara', 'Myra', 'Pari', 'Navya', 'Riya', 'Ira',
    'Rohan', 'Karan', 'Siddharth', 'Vikram', 'Nikhil', 'Rahul', 'Pranav', 'Kabir', 'Dev', 'Harsh',
    'Priya', 'Neha', 'Pooja', 'Sneha', 'Kavya', 'Meera', 'Shreya', 'Tanvi', 'Nandini', 'Aditi',
    'Manish', 'Rajesh', 'Suresh', 'Amit', 'Gaurav', 'Deepak', 'Varun', 'Tarun', 'Kunal', 'Akash'
];

const LAST_NAMES = [
    'Sharma', 'Verma', 'Patel', 'Reddy', 'Nair', 'Iyer', 'Gupta', 'Mehta', 'Joshi', 'Kulkarni',
    'Deshmukh', 'Singh', 'Kumar', 'Malhotra', 'Kapoor', 'Agarwal', 'Bansal', 'Chopra', 'Rao', 'Menon',
    'Chatterjee', 'Banerjee', 'Bose', 'Das', 'Mishra', 'Tiwari', 'Pandey', 'Saxena', 'Jain', 'Shah'
];

const BUSINESS_PREFIXES = [
    'Apex', 'Nova', 'Urban', 'Metro', 'Prime', 'Zenith', 'Vertex', 'Aura', 'Vanguard', 'Crest',
    'Horizon', 'Summit', 'Radiant', 'Elite', 'Crown', 'Sterling', 'Pinnacle', 'Luxe', 'Smart', 'Pulse',
    'Astra', 'Nexus', 'Vibe', 'Beacon', 'Harmony'
];

const LENDERS_DATA = [
    { name: 'Bajaj Finserv', code: 'BAJAJFIN' },
    { name: 'HDFC Bank Consumer Loans', code: 'HDFCEMIF' },
    { name: 'ICICI Bank PayLater', code: 'ICICICAP' },
    { name: 'Kotak Mahindra Finance', code: 'KOTAKBNK' },
    { name: 'Tata Capital', code: 'TATACAP' },
    { name: 'Axis Bank EMI', code: 'AXISBNK' },
    { name: 'IDFC First Bank', code: 'IDFCFIRST' },
    { name: 'SBI Cards & EMI', code: 'SBICARD' },
    { name: 'ZestMoney Finance', code: 'ZESTMNY' },
    { name: 'LazyPay Credit', code: 'LAZYPAY' },
    { name: 'Simpl Pay Later', code: 'SIMPLFIN' },
    { name: 'Axio Capital', code: 'AXIOFIN' },
    { name: 'Kissht Lending', code: 'KISSHT' },
    { name: 'EarlySalary Fibe', code: 'FIBEIND' },
    { name: 'KreditBee Finance', code: 'KREDITBEE' },
    { name: 'Navi Finserv', code: 'NAVIFIN' },
    { name: 'Piramal Finance', code: 'PIRAMAL' },
    { name: 'L&T Finance', code: 'LNTFIN' },
    { name: 'Aditya Birla Finance', code: 'ABFLFIN' },
    { name: 'Hero FinCorp', code: 'HEROFIN' },
    { name: 'TVS Credit Services', code: 'TVSCRED' },
    { name: 'HDB Financial Services', code: 'HDBFIN' },
    { name: 'Home Credit India', code: 'HOMECRED' },
    { name: 'Fullerton SMFG India', code: 'SMFGFIN' },
    { name: 'IndusInd Consumer Fin', code: 'INDUSFIN' }
];

const EMI_SCHEMES = [
    { tenure: 3, schemeName: 'Zero Cost EMI 3M' },
    { tenure: 6, schemeName: 'SmartPay EMI 6M' },
    { tenure: 9, schemeName: 'Flexi EMI 9M' },
    { tenure: 12, schemeName: 'Standard EMI 12M' },
    { tenure: 18, schemeName: 'Low Cost EMI 18M' },
    { tenure: 24, schemeName: 'Extended EMI 24M' }
];

// ---------- Main Seed Function ----------

async function seedDatabase() {
    await connectDB();

    console.log('Clearing existing collections...');
    await Promise.all([
        Order.deleteMany({}),
        Item.deleteMany({}),
        Customer.deleteMany({}),
        Lender.deleteMany({}),
        Merchant.deleteMany({}),
        User.deleteMany({})
    ]);

    // 1. Seed Admin Users
    console.log('Seeding admin users...');
    const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
    const opsPasswordHash = await bcrypt.hash('Ops@1234', 10);

    const users = await User.insertMany([
        {
            name: 'CleverPe Admin',
            email: 'admin@cleverpe.com',
            passwordHash: adminPasswordHash,
            role: 'ADMIN',
            accountStatus: 'ACTIVE',
            lastLoginAt: randomDateInRange(2, 0)
        },
        {
            name: 'Operations Lead',
            email: 'ops@cleverpe.com',
            passwordHash: opsPasswordHash,
            role: 'ADMIN',
            accountStatus: 'ACTIVE',
            lastLoginAt: randomDateInRange(5, 1)
        }
    ]);
    const adminId = users[0]._id;

    // 2. Seed 25 Merchants
    console.log('Seeding 25 merchants...');
    const merchantDocs = Array.from({ length: 25 }, (_, i) => {
        const category = CATEGORIES[i % CATEGORIES.length];
        const city = CITIES[i % CITIES.length];
        const ownerName = `${FIRST_NAMES[(i * 2) % FIRST_NAMES.length]} ${LAST_NAMES[(i * 3) % LAST_NAMES.length]}`;
        const businessName = `${BUSINESS_PREFIXES[i]} ${category.split(' ')[0]} Hub`;
        const regDate = randomDateInRange(60, 35);

        return {
            businessName,
            ownerName,
            email: `merchant${String(i + 1).padStart(2, '0')}@cleverpe-merchants.com`,
            phone: `+9198${String(10000000 + i * 123457).slice(0, 8)}`,
            businessAddress: `${10 + i * 3}, MG Road, Sector ${(i % 12) + 1}`,
            city,
            businessCategory: category,
            status: i < 23 ? 'ACTIVE' : 'INACTIVE',
            registrationDate: regDate,
            createdBy: adminId,
            updatedBy: adminId,
            createdAt: regDate,
            updatedAt: regDate
        };
    });
    const merchants = await Merchant.insertMany(merchantDocs);

    // 3. Seed 25 Lenders
    console.log('Seeding 25 lenders...');
    const lenderDocs = LENDERS_DATA.map((l, i) => {
        const createdAt = randomDateInRange(60, 35);
        return {
            lenderName: l.name,
            lenderCode: l.code,
            email: `partners@${l.code.toLowerCase()}.example.com`,
            phone: `+9197${String(20000000 + i * 135791).slice(0, 8)}`,
            status: i < 22 ? 'ACTIVE' : 'INACTIVE',
            createdBy: adminId,
            updatedBy: adminId,
            createdAt,
            updatedAt: createdAt
        };
    });
    const lenders = await Lender.insertMany(lenderDocs);

    // Leave a few lenders with 0 orders intentionally so analytics reflects unused lenders
    const activeLenderPool = lenders.slice(0, 19);

    // 4. Seed 50 Customers
    console.log('Seeding 50 customers...');
    const customerDocs = Array.from({ length: 50 }, (_, i) => {
        const first = FIRST_NAMES[i % FIRST_NAMES.length];
        const last = LAST_NAMES[(i * 7 + 3) % LAST_NAMES.length];
        const city = CITIES[(i * 5) % CITIES.length];
        const regDate = randomDateInRange(60, 35);

        return {
            fullName: `${first} ${last}`,
            email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@example.com`,
            phone: `+9199${String(30000000 + i * 111119).slice(0, 8)}`,
            city,
            address: `Flat ${101 + i}, ${city} Residency, Lane ${(i % 15) + 1}`,
            registrationDate: regDate,
            status: i < 46 ? 'ACTIVE' : 'INACTIVE',
            createdBy: adminId,
            updatedBy: adminId,
            createdAt: regDate,
            updatedAt: regDate
        };
    });
    const customers = await Customer.insertMany(customerDocs);

    // 5. Seed 6 Items per Merchant (150 items total)
    console.log('Seeding 150 items (6 per merchant)...');
    const itemDocs = [];
    const itemsByMerchant = new Map();

    merchants.forEach((merchant, mIdx) => {
        const templates = CATEGORY_ITEMS[merchant.businessCategory] || CATEGORY_ITEMS['Electronics'];
        const merchantItems = templates.map((tpl, itemIdx) => {
            const createdAt = merchant.registrationDate;
            // Slight price variation (+/- 5%) per merchant for realism, rounded to 100 paise (Rs 1)
            const variance = 1 + ((mIdx % 5) - 2) * 0.02;
            const price = Math.round((tpl.price * variance) / 100) * 100;

            return {
                itemCode: `ITM-M${String(mIdx + 1).padStart(2, '0')}-${String(itemIdx + 1).padStart(2, '0')}`,
                itemName: tpl.name,
                description: tpl.desc,
                merchantId: merchant._id,
                price,
                stock: randInt(15, 120),
                status: itemIdx === 5 && mIdx % 4 === 0 ? 'INACTIVE' : 'ACTIVE',
                createdBy: adminId,
                updatedBy: adminId,
                createdAt,
                updatedAt: createdAt
            };
        });

        itemDocs.push(...merchantItems);
    });

    const insertedItems = await Item.insertMany(itemDocs);
    for (const item of insertedItems) {
        const key = item.merchantId.toString();
        if (!itemsByMerchant.has(key)) {
            itemsByMerchant.set(key, []);
        }
        itemsByMerchant.get(key).push(item);
    }

    // 6. Seed 25 Orders per Merchant (625 orders total) spread across >= 1 month (35 days)
    console.log('Seeding 625 orders (25 per merchant) spread over 35 days...');
    const orderDocs = [];
    let orderCounter = 1;

    for (const merchant of merchants) {
        const merchantItems = itemsByMerchant.get(merchant._id.toString());

        for (let o = 0; o < 25; o++) {
            const customer = pick(customers);
            const selectedItems = pickUnique(merchantItems, randInt(1, 3));

            const orderItems = selectedItems.map((it) => {
                const quantity = randInt(1, 3);
                const subtotal = it.price * quantity;
                return {
                    itemId: it._id,
                    itemName: it.itemName,
                    quantity,
                    unitPrice: it.price,
                    subtotal
                };
            });

            const totalQuantity = orderItems.reduce((sum, it) => sum + it.quantity, 0);
            const totalAmount = orderItems.reduce((sum, it) => sum + it.subtotal, 0);

            // EMI calculation (all integer paise)
            const scheme = pick(EMI_SCHEMES);
            const downPaymentPct = pick([0, 0.1, 0.2, 0.25]);
            const downPayment = Math.round(totalAmount * downPaymentPct);
            const financedAmount = totalAmount - downPayment;
            const monthlyEmi = Math.max(1, Math.ceil(financedAmount / scheme.tenure));

            // Spread orderDate across the last 35 days (guaranteed >= 1 month)
            const orderDate = randomDateInRange(35, 0);

            // Order status distribution
            const statusRoll = Math.random();
            let orderStatus = 'DELIVERED';
            if (statusRoll < 0.10) orderStatus = 'CANCELLED';
            else if (statusRoll < 0.25) orderStatus = 'PLACED';
            else if (statusRoll < 0.45) orderStatus = 'PROCESSING';

            // Random settlement with random lender from activeLenderPool
            const lender = pick(activeLenderPool);
            const deductionRate = pick([0, 0.01, 0.015, 0.02, 0.025]);
            const deductions = Math.round(financedAmount * deductionRate);
            const paymentAmount = Math.max(0, financedAmount - deductions);

            let paymentStatus;
            if (orderStatus === 'CANCELLED') {
                paymentStatus = pick(['FAILED', 'PENDING']);
            } else if (orderStatus === 'DELIVERED') {
                paymentStatus = pick(['PAID', 'PAID', 'PAID', 'PROCESSING', 'PENDING']);
            } else {
                paymentStatus = pick(['PENDING', 'PROCESSING', 'PAID', 'FAILED']);
            }

            let settlementDate = null;
            let transactionReference = null;
            if (paymentStatus === 'PAID') {
                const plusDaysMs = randInt(1, 4) * 24 * 60 * 60 * 1000;
                settlementDate = new Date(Math.min(Date.now(), orderDate.getTime() + plusDaysMs));
                transactionReference = `TXN-${lender.lenderCode}-${String(orderCounter).padStart(5, '0')}`;
            } else if (paymentStatus === 'PROCESSING') {
                transactionReference = `PROC-${lender.lenderCode}-${String(orderCounter).padStart(5, '0')}`;
            }

            const orderId = `ORD-${orderDate.getFullYear()}${String(orderDate.getMonth() + 1).padStart(2, '0')}-${String(orderCounter).padStart(4, '0')}`;

            orderDocs.push({
                orderId,
                customerId: customer._id,
                merchantId: merchant._id,
                items: orderItems,
                totalQuantity,
                totalAmount,
                emiDetails: {
                    schemeName: scheme.schemeName,
                    tenureMonths: scheme.tenure,
                    monthlyEmi,
                    downPayment,
                    financedAmount
                },
                settlement: {
                    lenderId: lender._id,
                    merchantId: merchant._id,
                    paymentAmount,
                    paymentStatus,
                    settlementDate,
                    transactionReference,
                    deductions
                },
                orderStatus,
                orderDate,
                createdBy: adminId,
                updatedBy: adminId,
                createdAt: orderDate,
                updatedAt: settlementDate || orderDate
            });

            orderCounter++;
        }
    }

    await Order.insertMany(orderDocs);

    // Summary stats
    const dates = orderDocs.map((o) => o.orderDate.getTime());
    const minDate = new Date(Math.min(...dates)).toISOString().slice(0, 10);
    const maxDate = new Date(Math.max(...dates)).toISOString().slice(0, 10);

    const usedLenders = new Set(orderDocs.map((o) => o.settlement.lenderId.toString()));

    console.log('\nSeed completed successfully!');
    console.log(`- Users:     ${users.length} (admin@cleverpe.com / Admin@123)`);
    console.log(`- Merchants: ${merchants.length}`);
    console.log(`- Lenders:   ${lenders.length} (${usedLenders.size} with orders, ${lenders.length - usedLenders.size} with 0 orders)`);
    console.log(`- Customers: ${customers.length}`);
    console.log(`- Items:     ${insertedItems.length} (6 per merchant)`);
    console.log(`- Orders:    ${orderDocs.length} (25 per merchant)`);
    console.log(`- Order Date Range: ${minDate} to ${maxDate}`);
}

seedDatabase()
    .then(async () => {
        await mongoose.disconnect();
        process.exit(0);
    })
    .catch(async (err) => {
        console.error('Seed failed:', err);
        await mongoose.disconnect();
        process.exit(1);
    });
