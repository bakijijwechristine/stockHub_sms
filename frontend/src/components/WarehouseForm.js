import React, { useState, useEffect } from 'react';
import axios from '../api/axiosConfig';
import toast from 'react-hot-toast';

const WarehouseForm = () => {
    const [warehouses, setWarehouses] = useState([]);
    const [formData, setFormData] = useState({
        warehouseCode: '',
        warehouseName: '',
        warehouseLocation: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editCode, setEditCode] = useState(null);

    useEffect(() => {
        fetchWarehouses();
    }, []);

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
                await axios.put(`/warehouses/${editCode}`, formData);
                toast.success('Warehouse updated successfully');
            } else {
                await axios.post('/warehouses', formData);
                toast.success('Warehouse created successfully');
            }
            resetForm();
            fetchWarehouses();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const handleEdit = (warehouse) => {
        setFormData(warehouse);
        setIsEditing(true);
        setEditCode(warehouse.warehouseCode);
    };

    const handleDelete = async (warehouseCode) => {
        if (window.confirm('Are you sure you want to delete this warehouse?')) {
            try {
                await axios.delete(`/warehouses/${warehouseCode}`);
                toast.success('Warehouse deleted successfully');
                fetchWarehouses();
            } catch (error) {
                toast.error('Failed to delete warehouse');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            warehouseCode: '',
            warehouseName: '',
            warehouseLocation: ''
        });
        setIsEditing(false);
        setEditCode(null);
    };

    return (
        <div className="space-y-6">
            <div className="card">
                <h2 className="text-2xl font-bold mb-4">
                    {isEditing ? 'Edit Warehouse' : 'Add New Warehouse'}
                </h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        name="warehouseCode"
                        placeholder="Warehouse Code"
                        value={formData.warehouseCode}
                        onChange={handleChange}
                        className="input-field"
                        required
                        disabled={isEditing}
                    />
                    <input
                        type="text"
                        name="warehouseName"
                        placeholder="Warehouse Name"
                        value={formData.warehouseName}
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    <input
                        type="text"
                        name="warehouseLocation"
                        placeholder="Warehouse Location"
                        value={formData.warehouseLocation}
                        onChange={handleChange}
                        className="input-field col-span-2"
                        required
                    />
                    <div className="flex space-x-2">
                        <button type="submit" className="btn-primary">
                            {isEditing ? 'Update' : 'Save'}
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
                <h2 className="text-2xl font-bold mb-4">Warehouse List</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left">Code</th>
                                <th className="p-3 text-left">Name</th>
                                <th className="p-3 text-left">Location</th>
                                <th className="p-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {warehouses.map((warehouse) => (
                                <tr key={warehouse.warehouseCode} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{warehouse.warehouseCode}</td>
                                    <td className="p-3">{warehouse.warehouseName}</td>
                                    <td className="p-3">{warehouse.warehouseLocation}</td>
                                    <td className="p-3 text-center space-x-2">
                                        <button
                                            onClick={() => handleEdit(warehouse)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(warehouse.warehouseCode)}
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

export default WarehouseForm;