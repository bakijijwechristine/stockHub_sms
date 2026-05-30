import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard,
    Package, 
    Warehouse, 
    ArrowLeftRight, 
    BarChart3, 
    LogOut 
} from 'lucide-react';

const Navbar = ({ onLogout }) => {
    const location = useLocation();
    
    const navItems = [
        { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { path: '/products', name: 'Product', icon: Package },
        { path: '/warehouses', name: 'Warehouse', icon: Warehouse },
        { path: '/transactions', name: 'Transactions', icon: ArrowLeftRight },
        { path: '/reports', name: 'Reports', icon: BarChart3 },
    ];
    
    return (
        <nav className="bg-gray-900 text-white shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2 py-3">
                        <Package className="h-8 w-8 text-blue-400" />
                        <span className="font-bold text-xl">StockHub SMS</span>
                    </div>
                    
                    <div className="flex space-x-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`px-4 py-3 rounded-lg transition duration-200 flex items-center space-x-2 ${
                                        isActive 
                                            ? 'bg-blue-600 text-white' 
                                            : 'hover:bg-gray-800'
                                    }`}
                                >
                                    <Icon className="h-5 w-5" />
                                    <span>{item.name}</span>
                                </Link>
                            );
                        })}
                        
                        <button
                            onClick={onLogout}
                            className="px-4 py-3 rounded-lg hover:bg-red-600 transition duration-200 flex items-center space-x-2"
                        >
                            <LogOut className="h-5 w-5" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;