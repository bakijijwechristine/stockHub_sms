const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Daily report
router.get('/daily', authenticateToken, async (req, res) => {
    try {
        const { date } = req.query;
        const reportDate = date || new Date().toISOString().split('T')[0];
        
        // Available stock
        const [availableStock] = await pool.query(`
            SELECT productCode, productName, category, quantityInStock, unitPrice 
            FROM Product 
            ORDER BY productCode
        `);
        
        // Stock IN for the day
        const [stockIn] = await pool.query(`
            SELECT t.*, p.productName, w.warehouseName 
            FROM StockTransaction t
            JOIN Product p ON t.productCode = p.productCode
            JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
            WHERE DATE(t.transactionDate) = ? AND t.transactionType = 'IN'
        `, [reportDate]);
        
        // Stock OUT for the day
        const [stockOut] = await pool.query(`
            SELECT t.*, p.productName, w.warehouseName 
            FROM StockTransaction t
            JOIN Product p ON t.productCode = p.productCode
            JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
            WHERE DATE(t.transactionDate) = ? AND t.transactionType = 'OUT'
        `, [reportDate]);
        
        res.json({
            reportDate,
            availableStock,
            stockIn,
            stockOut,
            summary: {
                totalStockIn: stockIn.reduce((sum, t) => sum + t.quantityMoved, 0),
                totalStockOut: stockOut.reduce((sum, t) => sum + t.quantityMoved, 0),
                totalProducts: availableStock.length
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Weekly report
router.get('/weekly', authenticateToken, async (req, res) => {
    try {
        const { weekStart } = req.query;
        let startDate = weekStart || new Date().toISOString().split('T')[0];
        
        // Calculate week end date (7 days later)
        let endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 6);
        endDate = endDate.toISOString().split('T')[0];
        
        // Available stock (current)
        const [availableStock] = await pool.query(`
            SELECT productCode, productName, category, quantityInStock, unitPrice 
            FROM Product 
            ORDER BY productCode
        `);
        
        // Weekly stock IN
        const [stockIn] = await pool.query(`
            SELECT t.*, p.productName, w.warehouseName, DATE(t.transactionDate) as transDate
            FROM StockTransaction t
            JOIN Product p ON t.productCode = p.productCode
            JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
            WHERE DATE(t.transactionDate) BETWEEN ? AND ? AND t.transactionType = 'IN'
            ORDER BY t.transactionDate
        `, [startDate, endDate]);
        
        // Weekly stock OUT
        const [stockOut] = await pool.query(`
            SELECT t.*, p.productName, w.warehouseName, DATE(t.transactionDate) as transDate
            FROM StockTransaction t
            JOIN Product p ON t.productCode = p.productCode
            JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
            WHERE DATE(t.transactionDate) BETWEEN ? AND ? AND t.transactionType = 'OUT'
            ORDER BY t.transactionDate
        `, [startDate, endDate]);
        
        res.json({
            weekStart: startDate,
            weekEnd: endDate,
            availableStock,
            stockIn,
            stockOut,
            summary: {
                totalStockIn: stockIn.reduce((sum, t) => sum + t.quantityMoved, 0),
                totalStockOut: stockOut.reduce((sum, t) => sum + t.quantityMoved, 0),
                totalProducts: availableStock.length,
                dailySummary: getDailySummary(stockIn, stockOut, startDate, endDate)
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Monthly report
router.get('/monthly', authenticateToken, async (req, res) => {
    try {
        const { year, month } = req.query;
        const reportYear = year || new Date().getFullYear();
        const reportMonth = month || (new Date().getMonth() + 1);
        
        // Get first and last day of month
        const startDate = `${reportYear}-${String(reportMonth).padStart(2, '0')}-01`;
        const lastDay = new Date(reportYear, reportMonth, 0).getDate();
        const endDate = `${reportYear}-${String(reportMonth).padStart(2, '0')}-${lastDay}`;
        
        // Available stock (current)
        const [availableStock] = await pool.query(`
            SELECT productCode, productName, category, quantityInStock, unitPrice 
            FROM Product 
            ORDER BY productCode
        `);
        
        // Monthly stock IN
        const [stockIn] = await pool.query(`
            SELECT t.*, p.productName, w.warehouseName, DATE(t.transactionDate) as transDate
            FROM StockTransaction t
            JOIN Product p ON t.productCode = p.productCode
            JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
            WHERE YEAR(t.transactionDate) = ? AND MONTH(t.transactionDate) = ? AND t.transactionType = 'IN'
            ORDER BY t.transactionDate
        `, [reportYear, reportMonth]);
        
        // Monthly stock OUT
        const [stockOut] = await pool.query(`
            SELECT t.*, p.productName, w.warehouseName, DATE(t.transactionDate) as transDate
            FROM StockTransaction t
            JOIN Product p ON t.productCode = p.productCode
            JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
            WHERE YEAR(t.transactionDate) = ? AND MONTH(t.transactionDate) = ? AND t.transactionType = 'OUT'
            ORDER BY t.transactionDate
        `, [reportYear, reportMonth]);
        
        res.json({
            year: reportYear,
            month: reportMonth,
            monthName: new Date(reportYear, reportMonth - 1, 1).toLocaleString('default', { month: 'long' }),
            startDate,
            endDate,
            availableStock,
            stockIn,
            stockOut,
            summary: {
                totalStockIn: stockIn.reduce((sum, t) => sum + t.quantityMoved, 0),
                totalStockOut: stockOut.reduce((sum, t) => sum + t.quantityMoved, 0),
                totalProducts: availableStock.length,
                totalTransactions: stockIn.length + stockOut.length
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

function getDailySummary(stockIn, stockOut, startDate, endDate) {
    const summary = {};
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        summary[dateStr] = {
            stockIn: 0,
            stockOut: 0,
            transactions: 0
        };
    }
    
    stockIn.forEach(t => {
        if (summary[t.transDate]) {
            summary[t.transDate].stockIn += t.quantityMoved;
            summary[t.transDate].transactions++;
        }
    });
    
    stockOut.forEach(t => {
        if (summary[t.transDate]) {
            summary[t.transDate].stockOut += t.quantityMoved;
            summary[t.transDate].transactions++;
        }
    });
    
    return summary;
}

module.exports = router;