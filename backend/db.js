const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

// Database initialization
const initDatabase = async () => {
    try {
        // Create database if not exists
        await promisePool.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        await promisePool.query(`USE ${process.env.DB_NAME}`);
        
        // Create Product table
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS Product (
                productCode VARCHAR(50) PRIMARY KEY,
                productName VARCHAR(100) NOT NULL,
                category VARCHAR(50) NOT NULL,
                quantityInStock INT DEFAULT 0,
                unitPrice DECIMAL(10,2) NOT NULL,
                supplierName VARCHAR(100) NOT NULL,
                dateReceived DATE NOT NULL
            )
        `);
        
        // Create Warehouse table
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS Warehouse (
                warehouseCode VARCHAR(50) PRIMARY KEY,
                warehouseName VARCHAR(100) NOT NULL,
                warehouseLocation VARCHAR(200) NOT NULL
            )
        `);
        
        // Create StockTransaction table
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS StockTransaction (
                transactionId INT AUTO_INCREMENT PRIMARY KEY,
                productCode VARCHAR(50),
                warehouseCode VARCHAR(50),
                transactionDate DATE NOT NULL,
                quantityMoved INT NOT NULL,
                transactionType ENUM('IN', 'OUT') NOT NULL,
                FOREIGN KEY (productCode) REFERENCES Product(productCode) ON DELETE CASCADE,
                FOREIGN KEY (warehouseCode) REFERENCES Warehouse(warehouseCode) ON DELETE CASCADE
            )
        `);
        
        // Create Users table for authentication
        await promisePool.query(`
            CREATE TABLE IF NOT EXISTS Users (
                userId INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Insert default user (username: admin, password: admin123)
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await promisePool.query(
            'INSERT IGNORE INTO Users (username, password) VALUES (?, ?)',
            ['admin', hashedPassword]
        );
        
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Database initialization error:', error);
    }
};

module.exports = { pool: promisePool, initDatabase };