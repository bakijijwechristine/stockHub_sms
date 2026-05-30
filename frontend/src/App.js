import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ProductForm from './components/ProductForm';
import WarehouseForm from './components/WarehouseForm';
import TransactionForm from './components/TransactionForm';
import Reports from './components/Reports';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setIsAuthenticated(true);
        }
    }, []);

    const handleLogin = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        setIsAuthenticated(false);
    };

    if (!isAuthenticated) {
        return (
            <>
                <Toaster position="top-right" />
                <Login onLogin={handleLogin} />
            </>
        );
    }

    return (
        <Router>
            <div className="min-h-screen bg-gray-100">
                <Toaster position="top-right" />
                <Navbar onLogout={handleLogout} />
                <main className="container mx-auto px-4 py-8">
                    <Routes>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/products" element={<ProductForm />} />
                        <Route path="/warehouses" element={<WarehouseForm />} />
                        <Route path="/transactions" element={<TransactionForm />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/" element={<Navigate to="/dashboard" />} />
                        <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;