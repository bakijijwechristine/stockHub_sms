import React, { useState } from 'react';
import axios from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { FileText, Calendar, TrendingUp, TrendingDown, Package } from 'lucide-react';

const Reports = () => {
    const [reportType, setReportType] = useState('daily');
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [dateParams, setDateParams] = useState({
        date: new Date().toISOString().split('T')[0],
        weekStart: new Date().toISOString().split('T')[0],
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1
    });

    const fetchReport = async () => {
        setLoading(true);
        try {
            let url = '';
            if (reportType === 'daily') {
                url = `/reports/daily?date=${dateParams.date}`;
            } else if (reportType === 'weekly') {
                url = `/reports/weekly?weekStart=${dateParams.weekStart}`;
            } else {
                url = `/reports/monthly?year=${dateParams.year}&month=${dateParams.month}`;
            }
            
            const response = await axios.get(url);
            setReportData(response.data);
        } catch (error) {
            toast.error('Failed to fetch report');
        } finally {
            setLoading(false);
        }
    };

    const handleParamChange = (e) => {
        setDateParams({ ...dateParams, [e.target.name]: e.target.value });
    };

    const printReport = () => {
        const printContent = document.getElementById('report-content');
        const originalContents = document.body.innerHTML;
        document.body.innerHTML = printContent.innerHTML;
        window.print();
        document.body.innerHTML = originalContents;
        window.location.reload();
    };

    const StatCard = ({ title, value, icon: Icon, color }) => (
        <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm">{title}</p>
                    <p className="text-2xl font-bold mt-2">{value}</p>
                </div>
                <div className={`p-3 rounded-full bg-${color}-100`}>
                    <Icon className={`h-6 w-6 text-${color}-600`} />
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="card">
                <h2 className="text-2xl font-bold mb-4">Stock Reports</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        className="input-field"
                    >
                        <option value="daily">Daily Report</option>
                        <option value="weekly">Weekly Report</option>
                        <option value="monthly">Monthly Report</option>
                    </select>
                    
                    {reportType === 'daily' && (
                        <input
                            type="date"
                            name="date"
                            value={dateParams.date}
                            onChange={handleParamChange}
                            className="input-field"
                        />
                    )}
                    
                    {reportType === 'weekly' && (
                        <input
                            type="date"
                            name="weekStart"
                            value={dateParams.weekStart}
                            onChange={handleParamChange}
                            className="input-field"
                        />
                    )}
                    
                    {reportType === 'monthly' && (
                        <>
                            <input
                                type="number"
                                name="year"
                                placeholder="Year"
                                value={dateParams.year}
                                onChange={handleParamChange}
                                className="input-field"
                                min="2020"
                                max="2030"
                            />
                            <select
                                name="month"
                                value={dateParams.month}
                                onChange={handleParamChange}
                                className="input-field"
                            >
                                <option value="1">January</option>
                                <option value="2">February</option>
                                <option value="3">March</option>
                                <option value="4">April</option>
                                <option value="5">May</option>
                                <option value="6">June</option>
                                <option value="7">July</option>
                                <option value="8">August</option>
                                <option value="9">September</option>
                                <option value="10">October</option>
                                <option value="11">November</option>
                                <option value="12">December</option>
                            </select>
                        </>
                    )}
                    
                    <button onClick={fetchReport} className="btn-primary" disabled={loading}>
                        {loading ? 'Loading...' : 'Generate Report'}
                    </button>
                </div>
            </div>

            {reportData && (
                <div id="report-content">
                    <div className="card">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold">
                                {reportType === 'daily' && `Daily Report - ${reportData.reportDate}`}
                                {reportType === 'weekly' && `Weekly Report - ${reportData.weekStart} to ${reportData.weekEnd}`}
                                {reportType === 'monthly' && `Monthly Report - ${reportData.monthName} ${reportData.year}`}
                            </h2>
                            <button onClick={printReport} className="btn-primary flex items-center space-x-2">
                                <FileText className="h-4 w-4" />
                                <span>Print Report</span>
                            </button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                            <StatCard
                                title="Available Products"
                                value={reportData.summary.totalProducts}
                                icon={Package}
                                color="blue"
                            />
                            <StatCard
                                title="Total Stock IN"
                                value={reportData.summary.totalStockIn}
                                icon={TrendingUp}
                                color="green"
                            />
                            <StatCard
                                title="Total Stock OUT"
                                value={reportData.summary.totalStockOut}
                                icon={TrendingDown}
                                color="red"
                            />
                        </div>
                        
                        <div className="mb-8">
                            <h3 className="text-xl font-bold mb-4">Available Stock</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="p-3 text-left">Product Code</th>
                                            <th className="p-3 text-left">Product Name</th>
                                            <th className="p-3 text-left">Category</th>
                                            <th className="p-3 text-right">Quantity</th>
                                            <th className="p-3 text-right">Unit Price</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reportData.availableStock.map((product) => (
                                            <tr key={product.productCode} className="border-b">
                                                <td className="p-3">{product.productCode}</td>
                                                <td className="p-3">{product.productName}</td>
                                                <td className="p-3">{product.category}</td>
                                                <td className="p-3 text-right">{product.quantityInStock}</td>
                                                <td className="p-3 text-right">${product.unitPrice}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-xl font-bold mb-4 text-green-600">Stock IN</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-green-50">
                                            <tr>
                                                <th className="p-3 text-left">Date</th>
                                                <th className="p-3 text-left">Product</th>
                                                <th className="p-3 text-right">Quantity</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportData.stockIn.map((transaction, idx) => (
                                                <tr key={idx} className="border-b">
                                                    <td className="p-3">{new Date(transaction.transactionDate).toLocaleDateString()}</td>
                                                    <td className="p-3">{transaction.productName}</td>
                                                    <td className="p-3 text-right">{transaction.quantityMoved}</td>
                                                </tr>
                                            ))}
                                            {reportData.stockIn.length === 0 && (
                                                <tr>
                                                    <td colSpan="3" className="p-3 text-center text-gray-500">No stock IN transactions</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            
                            <div>
                                <h3 className="text-xl font-bold mb-4 text-red-600">Stock OUT</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-red-50">
                                            <tr>
                                                <th className="p-3 text-left">Date</th>
                                                <th className="p-3 text-left">Product</th>
                                                <th className="p-3 text-right">Quantity</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reportData.stockOut.map((transaction, idx) => (
                                                <tr key={idx} className="border-b">
                                                    <td className="p-3">{new Date(transaction.transactionDate).toLocaleDateString()}</td>
                                                    <td className="p-3">{transaction.productName}</td>
                                                    <td className="p-3 text-right">{transaction.quantityMoved}</td>
                                                </tr>
                                            ))}
                                            {reportData.stockOut.length === 0 && (
                                                <tr>
                                                    <td colSpan="3" className="p-3 text-center text-gray-500">No stock OUT transactions</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;