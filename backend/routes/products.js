const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get all products
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [products] = await pool.query('SELECT * FROM Product ORDER BY productCode');
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single product
router.get('/:code', authenticateToken, async (req, res) => {
    try {
        const [products] = await pool.query('SELECT * FROM Product WHERE productCode = ?', [req.params.code]);
        if (products.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(products[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create product
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived } = req.body;
        
        await pool.query(
            'INSERT INTO Product (productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [productCode, productName, category, quantityInStock || 0, unitPrice, supplierName, dateReceived]
        );
        
        res.status(201).json({ message: 'Product created successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update product
router.put('/:code', authenticateToken, async (req, res) => {
    try {
        const { productName, category, quantityInStock, unitPrice, supplierName, dateReceived } = req.body;
        
        await pool.query(
            'UPDATE Product SET productName=?, category=?, quantityInStock=?, unitPrice=?, supplierName=?, dateReceived=? WHERE productCode=?',
            [productName, category, quantityInStock, unitPrice, supplierName, dateReceived, req.params.code]
        );
        
        res.json({ message: 'Product updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete product
router.delete('/:code', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM Product WHERE productCode = ?', [req.params.code]);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;