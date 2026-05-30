import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { 
    Package, 
    Warehouse, 
    ArrowLeftRight, 
    TrendingUp, 
    TrendingDown,
    AlertCircle,
    CheckCircle,
    Clock,
    DollarSign,
    BarChart3,
    Boxes,
    Truck,
    Calendar
} from 'lucide-react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalWarehouses: 0,
        totalTransactions: 0,
        totalStockValue: 0,
        lowStockItems: 0,
        todayTransactions: 0,
        todayStockIn: 0,
        todayStockOut: 0
    });
    
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [weeklyData, setWeeklyData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            // Fetch products
            const productsRes = await axios.get('/products');
            const products = productsRes.data;
            
            // Fetch warehouses
            const warehousesRes = await axios.get('/warehouses');
            const warehouses = warehousesRes.data;
            
            // Fetch transactions
            const transactionsRes = await axios.get('/transactions');
            const transactions = transactionsRes.data;
            
            // Calculate stats
            const totalStockValue = products.reduce((sum, p) => sum + (p.quantityInStock * p.unitPrice), 0);
            const lowStockItems = products.filter(p => p.quantityInStock < 10).length;
            
            // Today's transactions
            const today = new Date().toISOString().split('T')[0];
            const todayTransactionsList = transactions.filter(t => t.transactionDate.split('T')[0] === today);
            const todayStockIn = todayTransactionsList.filter(t => t.transactionType === 'IN').reduce((sum, t) => sum + t.quantityMoved, 0);
            const todayStockOut = todayTransactionsList.filter(t => t.transactionType === 'OUT').reduce((sum, t) => sum + t.quantityMoved, 0);
            
            // Recent transactions (last 5)
            const recent = transactions.slice(0, 5);
            
            // Low stock products (less than 10)
            const lowStock = products.filter(p => p.quantityInStock < 10).slice(0, 5);
            
            // Get last 7 days transactions for chart
            const last7Days = getLast7Days();
            const weeklyStats = last7Days.map(day => {
                const dayTransactions = transactions.filter(t => t.transactionDate.split('T')[0] === day);
                return {
                    date: day,
                    stockIn: dayTransactions.filter(t => t.transactionType === 'IN').reduce((sum, t) => sum + t.quantityMoved, 0),
                    stockOut: dayTransactions.filter(t => t.transactionType === 'OUT').reduce((sum, t) => sum + t.quantityMoved, 0)
                };
            });
            
            setStats({
                totalProducts: products.length,
                totalWarehouses: warehouses.length,
                totalTransactions: transactions.length,
                totalStockValue,
                lowStockItems,
                todayTransactions: todayTransactionsList.length,
                todayStockIn,
                todayStockOut
            });
            
            setRecentTransactions(recent);
            setLowStockProducts(lowStock);
            setWeeklyData(weeklyStats);
            
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const getLast7Days = () => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toISOString().split('T')[0]);
        }
        return days;
    };

    // Chart data for stock movement
    const lineChartData = {
        labels: weeklyData.map(d => d.date.substring(5)),
        datasets: [
            {
                label: 'Stock IN',
                data: weeklyData.map(d => d.stockIn),
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.5)',
                tension: 0.4,
                fill: true
            },
            {
                label: 'Stock OUT',
                data: weeklyData.map(d => d.stockOut),
                borderColor: 'rgb(239, 68, 68)',
                backgroundColor: 'rgba(239, 68, 68, 0.5)',
                tension: 0.4,
                fill: true
            }
        ]
    };

    // Doughnut chart for stock distribution by category
    const [categoryData, setCategoryData] = useState({ labels: [], values: [] });
    
    useEffect(() => {
        const fetchCategoryData = async () => {
            try {
                const productsRes = await axios.get('/products');
                const products = productsRes.data;
                const categoryMap = {};
                products.forEach(p => {
                    if (categoryMap[p.category]) {
                        categoryMap[p.category] += p.quantityInStock;
                    } else {
                        categoryMap[p.category] = p.quantityInStock;
                    }
                });
                setCategoryData({
                    labels: Object.keys(categoryMap),
                    values: Object.values(categoryMap)
                });
            } catch (error) {
                console.error('Error fetching category data:', error);
            }
        };
        fetchCategoryData();
    }, []);

    const doughnutChartData = {
        labels: categoryData.labels,
        datasets: [
            {
                data: categoryData.values,
                backgroundColor: [
                    'rgb(59, 130, 246)',
                    'rgb(34, 197, 94)',
                    'rgb(249, 115, 22)',
                    'rgb(168, 85, 247)',
                    'rgb(236, 72, 153)',
                    'rgb(14, 165, 233)'
                ],
                borderWidth: 0
            }
        ]
    };

    const StatCard = ({ title, value, icon: Icon, color, link }) => (
        <Link to={link} className="block">
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">{title}</p>
                        <p className="text-3xl font-bold mt-2 text-gray-800">{value}</p>
                    </div>
                    <div className={`p-3 rounded-full bg-${color}-100`}>
                        <Icon className={`h-6 w-6 text-${color}-600`} />
                    </div>
                </div>
            </div>
        </Link>
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Welcome back, {localStorage.getItem('username') || 'Admin'}!</h1>
                        <p className="mt-2 opacity-90">Here's what's happening with your stock today.</p>
                    </div>
                    <Calendar className="h-12 w-12 opacity-50" />
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Products" 
                    value={stats.totalProducts} 
                    icon={Package} 
                    color="blue"
                    link="/products"
                />
                <StatCard 
                    title="Total Warehouses" 
                    value={stats.totalWarehouses} 
                    icon={Warehouse} 
                    color="purple"
                    link="/warehouses"
                />
                <StatCard 
                    title="Total Transactions" 
                    value={stats.totalTransactions} 
                    icon={ArrowLeftRight} 
                    color="orange"
                    link="/transactions"
                />
                <StatCard 
                    title="Total Stock Value" 
                    value={`$${stats.totalStockValue.toLocaleString()}`} 
                    icon={DollarSign} 
                    color="green"
                    link="/products"
                />
            </div>

            {/* Second Row Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Low Stock Items</p>
                            <p className="text-3xl font-bold text-red-600">{stats.lowStockItems}</p>
                        </div>
                        <AlertCircle className="h-10 w-10 text-red-500" />
                    </div>
                    {stats.lowStockItems > 0 && (
                        <p className="text-sm text-red-500 mt-2">Items need attention!</p>
                    )}
                </div>

                <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Today's Transactions</p>
                            <p className="text-3xl font-bold text-gray-800">{stats.todayTransactions}</p>
                        </div>
                        <Clock className="h-10 w-10 text-blue-500" />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex justify-between">
                        <div>
                            <p className="text-gray-500 text-sm">Today's Stock Movement</p>
                            <div className="flex space-x-4 mt-2">
                                <div>
                                    <TrendingUp className="h-4 w-4 text-green-600 inline mr-1" />
                                    <span className="text-green-600 font-semibold">+{stats.todayStockIn}</span>
                                </div>
                                <div>
                                    <TrendingDown className="h-4 w-4 text-red-600 inline mr-1" />
                                    <span className="text-red-600 font-semibold">-{stats.todayStockOut}</span>
                                </div>
                            </div>
                        </div>
                        <BarChart3 className="h-10 w-10 text-gray-400" />
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Stock Movement Chart */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4">Stock Movement (Last 7 Days)</h2>
                    <div className="h-80">
                        <Line 
                            data={lineChartData} 
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        position: 'top',
                                    }
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Stock Distribution by Category */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4">Stock Distribution by Category</h2>
                    <div className="h-80 flex items-center justify-center">
                        {categoryData.labels.length > 0 ? (
                            <Doughnut 
                                data={doughnutChartData} 
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: true,
                                    plugins: {
                                        legend: {
                                            position: 'bottom',
                                        }
                                    }
                                }}
                            />
                        ) : (
                            <p className="text-gray-500">No data available</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Recent Activity & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Transactions */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Recent Transactions</h2>
                        <Link to="/transactions" className="text-blue-600 hover:text-blue-800 text-sm">
                            View All →
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentTransactions.length > 0 ? (
                            recentTransactions.map((transaction, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center space-x-3">
                                        {transaction.transactionType === 'IN' ? (
                                            <TrendingUp className="h-5 w-5 text-green-600" />
                                        ) : (
                                            <TrendingDown className="h-5 w-5 text-red-600" />
                                        )}
                                        <div>
                                            <p className="font-medium">{transaction.productName}</p>
                                            <p className="text-sm text-gray-500">
                                                {transaction.warehouseName} • {new Date(transaction.transactionDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`font-bold ${transaction.transactionType === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
                                            {transaction.transactionType === 'IN' ? '+' : '-'}{transaction.quantityMoved}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-4">No recent transactions</p>
                        )}
                    </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Low Stock Alerts</h2>
                        <Link to="/products" className="text-blue-600 hover:text-blue-800 text-sm">
                            Manage Products →
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {lowStockProducts.length > 0 ? (
                            lowStockProducts.map((product, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                                    <div className="flex items-center space-x-3">
                                        <AlertCircle className="h-5 w-5 text-red-600" />
                                        <div>
                                            <p className="font-medium text-red-800">{product.productName}</p>
                                            <p className="text-sm text-red-600">
                                                Code: {product.productCode} • Category: {product.category}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-red-600">{product.quantityInStock} units left</p>
                                        <p className="text-xs text-red-500">Reorder soon!</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex items-center justify-center p-8 bg-green-50 rounded-lg">
                                <CheckCircle className="h-8 w-8 text-green-600 mr-2" />
                                <p className="text-green-600">All products have sufficient stock!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link to="/products" className="bg-blue-50 hover:bg-blue-100 rounded-lg p-4 text-center transition">
                        <Package className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <p className="text-blue-600 font-medium">Add Product</p>
                    </Link>
                    <Link to="/warehouses" className="bg-purple-50 hover:bg-purple-100 rounded-lg p-4 text-center transition">
                        <Warehouse className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                        <p className="text-purple-600 font-medium">Add Warehouse</p>
                    </Link>
                    <Link to="/transactions" className="bg-green-50 hover:bg-green-100 rounded-lg p-4 text-center transition">
                        <ArrowLeftRight className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <p className="text-green-600 font-medium">Record Transaction</p>
                    </Link>
                    <Link to="/reports" className="bg-orange-50 hover:bg-orange-100 rounded-lg p-4 text-center transition">
                        <BarChart3 className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                        <p className="text-orange-600 font-medium">Generate Report</p>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;