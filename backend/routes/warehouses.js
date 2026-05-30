const express = require('express');
const { pool } = require('../db');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get all warehouses
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [warehouses] = await pool.query('SELECT * FROM Warehouse ORDER BY warehouseCode');
        res.json(warehouses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single warehouse
router.get('/:code', authenticateToken, async (req, res) => {
    try {
        const [warehouses] = await pool.query('SELECT * FROM Warehouse WHERE warehouseCode = ?', [req.params.code]);
        if (warehouses.length === 0) {
            return res.status(404).json({ error: 'Warehouse not found' });
        }
        res.json(warehouses[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create warehouse
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { warehouseCode, warehouseName, warehouseLocation } = req.body;
        
        await pool.query(
            'INSERT INTO Warehouse (warehouseCode, warehouseName, warehouseLocation) VALUES (?, ?, ?)',
            [warehouseCode, warehouseName, warehouseLocation]
        );
        
        res.status(201).json({ message: 'Warehouse created successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update warehouse
router.put('/:code', authenticateToken, async (req, res) => {
    try {
        const { warehouseName, warehouseLocation } = req.body;
        
        await pool.query(
            'UPDATE Warehouse SET warehouseName=?, warehouseLocation=? WHERE warehouseCode=?',
            [warehouseName, warehouseLocation, req.params.code]
        );
        
        res.json({ message: 'Warehouse updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete warehouse
router.delete('/:code', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM Warehouse WHERE warehouseCode = ?', [req.params.code]);
        res.json({ message: 'Warehouse deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;