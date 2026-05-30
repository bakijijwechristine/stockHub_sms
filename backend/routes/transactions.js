const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get all transactions
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [transactions] = await pool.query(`
            SELECT t.*, p.productName, w.warehouseName 
            FROM StockTransaction t
            JOIN Product p ON t.productCode = p.productCode
            JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
            ORDER BY t.transactionDate DESC
        `);
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single transaction
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const [transactions] = await pool.query(
            'SELECT * FROM StockTransaction WHERE transactionId = ?',
            [req.params.id]
        );
        if (transactions.length === 0) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        res.json(transactions[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create transaction (INSERT operation)
router.post('/', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        const { productCode, warehouseCode, transactionDate, quantityMoved, transactionType } = req.body;
        
        // Get current stock
        const [products] = await connection.query(
            'SELECT quantityInStock FROM Product WHERE productCode = ?',
            [productCode]
        );
        
        if (products.length === 0) {
            throw new Error('Product not found');
        }
        
        let newQuantity = products[0].quantityInStock;
        
        if (transactionType === 'IN') {
            newQuantity += quantityMoved;
        } else if (transactionType === 'OUT') {
            if (newQuantity < quantityMoved) {
                throw new Error('Insufficient stock');
            }
            newQuantity -= quantityMoved;
        }
        
        // Update product stock
        await connection.query(
            'UPDATE Product SET quantityInStock = ? WHERE productCode = ?',
            [newQuantity, productCode]
        );
        
        // Insert transaction
        await connection.query(
            'INSERT INTO StockTransaction (productCode, warehouseCode, transactionDate, quantityMoved, transactionType) VALUES (?, ?, ?, ?, ?)',
            [productCode, warehouseCode, transactionDate, quantityMoved, transactionType]
        );
        
        await connection.commit();
        res.status(201).json({ message: 'Transaction recorded successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
});

// Update transaction (UPDATE operation)
router.put('/:id', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        const { productCode, warehouseCode, transactionDate, quantityMoved, transactionType } = req.body;
        const transactionId = req.params.id;
        
        // Get original transaction
        const [oldTransactions] = await connection.query(
            'SELECT * FROM StockTransaction WHERE transactionId = ?',
            [transactionId]
        );
        
        if (oldTransactions.length === 0) {
            throw new Error('Transaction not found');
        }
        
        const oldTransaction = oldTransactions[0];
        
        // Reverse old transaction effect
        const [products] = await connection.query(
            'SELECT quantityInStock FROM Product WHERE productCode = ?',
            [oldTransaction.productCode]
        );
        
        let currentStock = products[0].quantityInStock;
        
        if (oldTransaction.transactionType === 'IN') {
            currentStock -= oldTransaction.quantityMoved;
        } else {
            currentStock += oldTransaction.quantityMoved;
        }
        
        // Apply new transaction
        let newQuantity = currentStock;
        if (transactionType === 'IN') {
            newQuantity += quantityMoved;
        } else {
            if (newQuantity < quantityMoved) {
                throw new Error('Insufficient stock');
            }
            newQuantity -= quantityMoved;
        }
        
        // Update product stock
        await connection.query(
            'UPDATE Product SET quantityInStock = ? WHERE productCode = ?',
            [newQuantity, productCode]
        );
        
        // Update transaction
        await connection.query(
            'UPDATE StockTransaction SET productCode=?, warehouseCode=?, transactionDate=?, quantityMoved=?, transactionType=? WHERE transactionId=?',
            [productCode, warehouseCode, transactionDate, quantityMoved, transactionType, transactionId]
        );
        
        await connection.commit();
        res.json({ message: 'Transaction updated successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
});

// Delete transaction (DELETE operation)
router.delete('/:id', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        const transactionId = req.params.id;
        
        // Get transaction to delete
        const [transactions] = await connection.query(
            'SELECT * FROM StockTransaction WHERE transactionId = ?',
            [transactionId]
        );
        
        if (transactions.length === 0) {
            throw new Error('Transaction not found');
        }
        
        const transaction = transactions[0];
        
        // Reverse transaction effect
        const [products] = await connection.query(
            'SELECT quantityInStock FROM Product WHERE productCode = ?',
            [transaction.productCode]
        );
        
        let currentStock = products[0].quantityInStock;
        
        if (transaction.transactionType === 'IN') {
            currentStock -= transaction.quantityMoved;
        } else {
            currentStock += transaction.quantityMoved;
        }
        
        // Update product stock
        await connection.query(
            'UPDATE Product SET quantityInStock = ? WHERE productCode = ?',
            [currentStock, transaction.productCode]
        );
        
        // Delete transaction
        await connection.query('DELETE FROM StockTransaction WHERE transactionId = ?', [transactionId]);
        
        await connection.commit();
        res.json({ message: 'Transaction deleted successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
});

module.exports = router;