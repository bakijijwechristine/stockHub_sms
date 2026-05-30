import React, { useState, useEffect } from 'react';
import axios from '../api/axiosConfig';
import toast from 'react-hot-toast';

const TransactionForm = () => {
    const [transactions, setTransactions] = useState([]);
    const [products, setProducts] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [formData, setFormData] = useState({
        productCode: '',
        warehouseCode: '',
        transactionDate: new Date().toISOString().split('T')[0],
        quantityMoved: '',
        transactionType: 'IN'
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        fetchTransactions();
        fetchProducts();
        fetchWarehouses();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await axios.get('/transactions');
            setTransactions(response.data);
        } catch (error) {
            toast.error('Failed to fetch transactions');
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await axios.get('/products');
            setProducts(response.data);
        } catch (error) {
            toast.error('Failed to fetch products');
        }
    };

    const fetchWarehouses = async () => {
        try {
            const response = await axios.get('/warehouses');
            setWarehouses(response.data);
        } catch (error) {
            toast.error('Failed to fetch warehouses');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`/transactions/${editId}`, formData);
                toast.success('Transaction updated successfully');
            } else {
                await axios.post('/transactions', formData);
                toast.success('Transaction recorded successfully');
            }
            resetForm();
            fetchTransactions();
            fetchProducts(); // Refresh to update stock quantities
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const handleEdit = (transaction) => {
        setFormData({
            productCode: transaction.productCode,
            warehouseCode: transaction.warehouseCode,
            transactionDate: transaction.transactionDate.split('T')[0],
            quantityMoved: transaction.quantityMoved,
            transactionType: transaction.transactionType
        });
        setIsEditing(true);
        setEditId(transaction.transactionId);
    };

    const handleDelete = async (transactionId) => {
        if (window.confirm('Are you sure you want to delete this transaction? This will reverse the stock movement.')) {
            try {
                await axios.delete(`/transactions/${transactionId}`);
                toast.success('Transaction deleted successfully');
                fetchTransactions();
                fetchProducts(); // Refresh to update stock quantities
            } catch (error) {
                toast.error('Failed to delete transaction');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            productCode: '',
            warehouseCode: '',
            transactionDate: new Date().toISOString().split('T')[0],
            quantityMoved: '',
            transactionType: 'IN'
        });
        setIsEditing(false);
        setEditId(null);
    };

    return (
        <div className="space-y-6">
            <div className="card">
                <h2 className="text-2xl font-bold mb-4">
                    {isEditing ? 'Edit Transaction' : 'Record New Transaction'}
                </h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select
                        name="productCode"
                        value={formData.productCode}
                        onChange={handleChange}
                        className="input-field"
                        required
                    >
                        <option value="">Select Product</option>
                        {products.map((product) => (
                            <option key={product.productCode} value={product.productCode}>
                                {product.productCode} - {product.productName}
                            </option>
                        ))}
                    </select>
                    
                    <select
                        name="warehouseCode"
                        value={formData.warehouseCode}
                        onChange={handleChange}
                        className="input-field"
                        required
                    >
                        <option value="">Select Warehouse</option>
                        {warehouses.map((warehouse) => (
                            <option key={warehouse.warehouseCode} value={warehouse.warehouseCode}>
                                {warehouse.warehouseCode} - {warehouse.warehouseName}
                            </option>
                        ))}
                    </select>
                    
                    <input
                        type="date"
                        name="transactionDate"
                        value={formData.transactionDate}
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    
                    <input
                        type="number"
                        name="quantityMoved"
                        placeholder="Quantity Moved"
                        value={formData.quantityMoved}
                        onChange={handleChange}
                        className="input-field"
                        required
                        min="1"
                    />
                    
                    <select
                        name="transactionType"
                        value={formData.transactionType}
                        onChange={handleChange}
                        className="input-field"
                        required
                    >
                        <option value="IN">Stock IN</option>
                        <option value="OUT">Stock OUT</option>
                    </select>
                    
                    <div className="flex space-x-2">
                        <button type="submit" className="btn-primary">
                            {isEditing ? 'Update' : 'Record'}
                        </button>
                        {isEditing && (
                            <button type="button" onClick={resetForm} className="btn-danger">
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="card">
                <h2 className="text-2xl font-bold mb-4">Transaction History</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left">Date</th>
                                <th className="p-3 text-left">Product</th>
                                <th className="p-3 text-left">Warehouse</th>
                                <th className="p-3 text-right">Quantity</th>
                                <th className="p-3 text-center">Type</th>
                                <th className="p-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((transaction) => (
                                <tr key={transaction.transactionId} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{new Date(transaction.transactionDate).toLocaleDateString()}</td>
                                    <td className="p-3">{transaction.productName}</td>
                                    <td className="p-3">{transaction.warehouseName}</td>
                                    <td className="p-3 text-right">{transaction.quantityMoved}</td>
                                    <td className="p-3 text-center">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            transaction.transactionType === 'IN' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {transaction.transactionType}
                                        </span>
                                    </td>
                                    <td className="p-3 text-center space-x-2">
                                        <button
                                            onClick={() => handleEdit(transaction)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(transaction.transactionId)}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TransactionForm;