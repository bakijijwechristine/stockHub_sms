import React, { useState, useEffect } from 'react';
import axios from '../api/axiosConfig';
import toast from 'react-hot-toast';

const ProductForm = () => {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({
        productCode: '',
        productName: '',
        category: '',
        quantityInStock: 0,
        unitPrice: '',
        supplierName: '',
        dateReceived: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editCode, setEditCode] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await axios.get('/products');
            setProducts(response.data);
        } catch (error) {
            toast.error('Failed to fetch products');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`/products/${editCode}`, formData);
                toast.success('Product updated successfully');
            } else {
                await axios.post('/products', formData);
                toast.success('Product created successfully');
            }
            resetForm();
            fetchProducts();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const handleEdit = (product) => {
        setFormData(product);
        setIsEditing(true);
        setEditCode(product.productCode);
    };

    const handleDelete = async (productCode) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await axios.delete(`/products/${productCode}`);
                toast.success('Product deleted successfully');
                fetchProducts();
            } catch (error) {
                toast.error('Failed to delete product');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            productCode: '',
            productName: '',
            category: '',
            quantityInStock: 0,
            unitPrice: '',
            supplierName: '',
            dateReceived: ''
        });
        setIsEditing(false);
        setEditCode(null);
    };

    return (
        <div className="space-y-6">
            <div className="card">
                <h2 className="text-2xl font-bold mb-4">
                    {isEditing ? 'Edit Product' : 'Add New Product'}
                </h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        name="productCode"
                        placeholder="Product Code"
                        value={formData.productCode}
                        onChange={handleChange}
                        className="input-field"
                        required
                        disabled={isEditing}
                    />
                    <input
                        type="text"
                        name="productName"
                        placeholder="Product Name"
                        value={formData.productName}
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    <input
                        type="text"
                        name="category"
                        placeholder="Category"
                        value={formData.category}
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    <input
                        type="number"
                        name="quantityInStock"
                        placeholder="Quantity in Stock"
                        value={formData.quantityInStock}
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    <input
                        type="number"
                        step="0.01"
                        name="unitPrice"
                        placeholder="Unit Price"
                        value={formData.unitPrice}
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    <input
                        type="text"
                        name="supplierName"
                        placeholder="Supplier Name"
                        value={formData.supplierName}
                        onChange={handleChange}
                        className="input-field"
                        required
                    />
                    <input
                        type="date"
                        name="dateReceived"
                        value={formData.dateReceived}
                        onChange={handleChange}
                        className="input-field"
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
                <h2 className="text-2xl font-bold mb-4">Product List</h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 text-left">Code</th>
                                <th className="p-3 text-left">Name</th>
                                <th className="p-3 text-left">Category</th>
                                <th className="p-3 text-right">Stock</th>
                                <th className="p-3 text-right">Price</th>
                                <th className="p-3 text-left">Supplier</th>
                                <th className="p-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.productCode} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{product.productCode}</td>
                                    <td className="p-3">{product.productName}</td>
                                    <td className="p-3">{product.category}</td>
                                    <td className="p-3 text-right">{product.quantityInStock}</td>
                                    <td className="p-3 text-right">${product.unitPrice}</td>
                                    <td className="p-3">{product.supplierName}</td>
                                    <td className="p-3 text-center space-x-2">
                                        <button
                                            onClick={() => handleEdit(product)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product.productCode)}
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

export default ProductForm;