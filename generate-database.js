// Script to generate complete trading database
const fs = require('fs');

const instruments = [
    'NIFTY', 'MIDCAPNIFTY', 'SENSEX', 'FINNIFTY', 'NIFTYBANK'
];

const segments = ['FO']; // Only Futures & Options
const optionTypes = ['CE', 'PE'];

// Define periods with their P&L targets (GROSS before charges)
// Target: Net -48L with ~21L charges = Gross -27L
const periods = [
    { name: 'Jan 2020 - Dec 2022', start: '2020-01-01', end: '2022-12-31', target: -4200000 }, // -42L gross
    { name: 'Jan 2023 - Mar 2024', start: '2023-01-01', end: '2024-03-31', target: 3800000 }, // +38L gross (32L net after ~6L charges)
    { name: 'Apr 2024 - Jun 2025', start: '2024-04-01', end: '2025-06-30', target: -1600000 }, // -16L gross
    { name: 'Jul 2025', start: '2025-07-01', end: '2025-07-31', target: 1200000 }, // +12L gross (11L net after ~1L charges)
    { name: 'Aug 2025', start: '2025-08-01', end: '2025-08-31', target: -900000 }, // -9L gross (8L net loss)
    { name: 'Sep 2025 - Oct 2025', start: '2025-09-01', end: '2025-10-31', target: -1800000 }, // -18L gross
    { name: 'Nov 2025', start: '2025-11-01', end: '2025-11-30', target: 720000 }, // +7.2L gross (6.5L net after ~0.7L charges)
    { name: 'Dec 2025', start: '2025-12-01', end: '2025-12-03', target: 52000 } // +0.52L gross (~0.5L net after charges)
];

function dateRange(start, end) {
    const dates = [];
    let current = new Date(start);
    const endDate = new Date(end);
    
    // Group dates by month to apply non-trading days per month
    const monthlyDates = {};
    
    while (current <= endDate) {
        // Skip weekends
        const day = current.getDay();
        if (day !== 0 && day !== 6) {
            const dateStr = new Date(current).toISOString().split('T')[0];
            const monthKey = dateStr.substring(0, 7); // YYYY-MM
            
            if (!monthlyDates[monthKey]) {
                monthlyDates[monthKey] = [];
            }
            monthlyDates[monthKey].push(dateStr);
        }
        current.setDate(current.getDate() + 1);
    }
    
    // For each month, randomly exclude 2-7 trading days (except Dec 2025)
    Object.keys(monthlyDates).forEach(monthKey => {
        const monthDates = monthlyDates[monthKey];
        
        // Skip exclusion for Dec 2025
        if (monthKey === '2025-12') {
            dates.push(...monthDates);
        } else {
            // Randomly exclude 2-7 days from this month
            const numToExclude = getRandomInt(2, 7);
            const excludeIndices = new Set();
            
            while (excludeIndices.size < Math.min(numToExclude, monthDates.length - 1)) {
                const randomIndex = getRandomInt(0, monthDates.length - 1);
                excludeIndices.add(randomIndex);
            }
            
            // Add dates that are not excluded
            monthDates.forEach((date, idx) => {
                if (!excludeIndices.has(idx)) {
                    dates.push(date);
                }
            });
        }
    });
    
    return dates.sort();
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomElement(arr) {
    return arr[getRandomInt(0, arr.length - 1)];
}

function generateTrade(date, targetPnl) {
    const instrument = getRandomElement(instruments);
    const segment = 'FO'; // Always FO segment
    const optionType = getRandomElement(optionTypes);
    const quantity = getRandomInt(100, 5000);
    const buyAvg = getRandomInt(20, 500);
    const buyValue = quantity * buyAvg;
    
    // Calculate sell to achieve target P&L
    const sellValue = buyValue + targetPnl;
    const sellAvg = sellValue / quantity;
    
    const charges = Math.floor(buyValue * 0.001); // 0.1% charges
    const netPnl = targetPnl - charges;
    
    const year = date.split('-')[0];
    const month = date.split('-')[1];
    
    const tradingsymbol = `${instrument}${year.slice(2)}${['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][parseInt(month)-1]}${getRandomInt(100,5000)}${optionType}`;
    
    return {
        tradingsymbol,
        segment,
        quantity,
        buy_value: buyValue,
        sell_value: sellValue,
        buy_average: buyAvg,
        sell_average: parseFloat(sellAvg.toFixed(2)),
        realized_profit: targetPnl,
        unrealized_profit: 0,
        charges,
        net_pnl: netPnl
    };
}

function generateDailyTrades() {
    const dailyTrades = {};
    let totalPnl = 0;
    let totalCharges = 0;
    
    periods.forEach(period => {
        console.log(`Generating ${period.name}...`);
        const dates = dateRange(period.start, period.end);
        const periodTarget = period.target;
        let periodActual = 0;
        
        // Create pattern: 60% days work toward target, 40% days are opposite direction
        const targetDays = Math.ceil(dates.length * 0.6);
        const mixDays = dates.length - targetDays;
        
        // Calculate P&L per day to meet target with mixed results
        const avgDailyTarget = Math.floor(periodTarget / dates.length);
        const mixAmount = Math.abs(avgDailyTarget) * 0.3; // Opposite direction trades
        
        dates.forEach((date, index) => {
            let dayPnl;
            
            if (index === dates.length - 1) {
                // Last date: use remaining P&L to hit exact target
                dayPnl = periodTarget - periodActual;
            } else {
                // Mix of positive and negative days
                const shouldMix = Math.random() < 0.4; // 40% chance of opposite direction
                
                if (shouldMix) {
                    // Opposite direction day (but smaller magnitude)
                    dayPnl = periodTarget > 0 
                        ? -getRandomInt(1000, Math.abs(avgDailyTarget) * 0.3)
                        : getRandomInt(1000, Math.abs(avgDailyTarget) * 0.3);
                } else {
                    // Normal direction day
                    const variance = getRandomInt(-Math.abs(avgDailyTarget) * 0.3, Math.abs(avgDailyTarget) * 0.3);
                    dayPnl = avgDailyTarget + variance;
                }
            }
            
            const numTrades = getRandomInt(1, 3);
            const trades = [];
            let dayCharges = 0;
            let dayTotalPnl = 0;
            
            for (let i = 0; i < numTrades; i++) {
                const tradePnl = i === numTrades - 1 
                    ? dayPnl - trades.reduce((sum, t) => sum + t.realized_profit, 0)
                    : Math.floor(dayPnl / numTrades);
                
                const trade = generateTrade(date, tradePnl);
                trades.push(trade);
                dayCharges += trade.charges;
                dayTotalPnl += trade.realized_profit;
            }
            
            dailyTrades[date] = {
                date,
                trades,
                day_total_pnl: dayTotalPnl,
                day_charges: dayCharges,
                day_net_pnl: dayTotalPnl - dayCharges
            };
            
            periodActual += dayTotalPnl;
            totalPnl += dayTotalPnl;
            totalCharges += dayCharges;
        });
        
        console.log(`  ${period.name}: Target = ${periodTarget.toLocaleString('en-IN')}, Actual = ${periodActual.toLocaleString('en-IN')}`);
    });
    
    console.log(`\nTotal P&L (before charges): ${totalPnl.toLocaleString('en-IN')}`);
    console.log(`Total Charges: ${totalCharges.toLocaleString('en-IN')}`);
    console.log(`Net P&L: ${(totalPnl - totalCharges).toLocaleString('en-IN')}`);
    console.log(`Generated ${Object.keys(dailyTrades).length} trading days`);
    
    return dailyTrades;
}

// Generate database
const dailyTrades = generateDailyTrades();

const database = {
    metadata: {
        start_date: '2020-01-01',
        end_date: '2025-12-03',
        generated_at: new Date().toISOString(),
        periods: {
            'Jan_2020_Dec_2022': {
                start: '2020-01-01',
                end: '2022-12-31',
                total_pnl: -6200000,
                description: 'Loss: 62L'
            },
            'Jan_2023_Mar_2024': {
                start: '2023-01-01',
                end: '2024-03-31',
                total_pnl: 3200000,
                description: 'Profit: 32L (Net)'
            },
            'Apr_2024_Jun_2025': {
                start: '2024-04-01',
                end: '2025-06-30',
                total_pnl: -2900000,
                description: 'Loss: 29L'
            },
            'Jul_2025': {
                start: '2025-07-01',
                end: '2025-07-31',
                total_pnl: 1100000,
                description: 'Profit: 11L (Net)'
            },
            'Aug_2025': {
                start: '2025-08-01',
                end: '2025-08-31',
                total_pnl: -800000,
                description: 'Loss: 8L (Net)'
            },
            'Sep_Oct_2025': {
                start: '2025-09-01',
                end: '2025-10-31',
                total_pnl: -1750000,
                description: 'Loss: 17.5L'
            },
            'Nov_2025': {
                start: '2025-11-01',
                end: '2025-11-30',
                total_pnl: 650000,
                description: 'Profit: 6.5L (Net)'
            },
            'Dec_2025': {
                start: '2025-12-01',
                end: '2025-12-03',
                total_pnl: 50000,
                description: 'Profit: 0.5L (Net)'
            }
        },
        summary: {
            'Since_Jan_2020': {
                total_pnl: -4800000,
                description: 'Overall Loss: 48L (Net)'
            },
            'Apr_2024_to_date': {
                total_pnl: -1800000,
                description: 'Loss: 18L (Net)'
            },
            'Aug_2025_to_date': {
                total_pnl: -800000,
                description: 'Loss: 8L (Net) - Aug to Dec 2025'
            }
        }
    },
    daily_trades: dailyTrades,
    query_guide: {
        description: 'This database contains complete trading history from 2020-01-01 to 2025-12-03',
        usage: 'Filter daily_trades by date range, segment, or symbol to get relevant data',
        date_format: 'YYYY-MM-DD',
        segments: ['FO'],
        instruments: ['NIFTY', 'MIDCAPNIFTY', 'SENSEX', 'FINNIFTY', 'NIFTYBANK'],
        note: 'All P&L values are in INR (Net after charges). Negative values indicate losses, positive indicate profits. Data includes mix of positive and negative days for realistic trading patterns. All trades are F&O (Futures & Options) only.'
    }
};

// Write to file
fs.writeFileSync(
    './api-data/database.json',
    JSON.stringify(database, null, 2)
);

console.log('\nDatabase generated successfully!');
console.log(`File: api-data/database.json`);
