import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Product, Category } from '../types';
import { AlertCircle, Package, Tag, TrendingDown } from 'lucide-react';

export function Overview() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    totalCategories: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalInventoryValue: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          supabase.from('products').select('*'),
          supabase.from('categories').select('*'),
        ]);

        const products = (productsRes.data || []) as Product[];
        const categories = (categoriesRes.data || []) as Category[];

        const activeProducts = products.filter((p) => p.status === 'active');
        const lowStock = products.filter((p) => p.stock_quantity <= p.low_stock_threshold && p.status === 'active');
        const outOfStock = products.filter((p) => p.stock_quantity === 0);
        const totalValue = products.reduce((sum, p) => sum + p.price * p.stock_quantity, 0);

        setStats({
          totalProducts: products.length,
          activeProducts: activeProducts.length,
          totalCategories: categories.length,
          lowStockCount: lowStock.length,
          outOfStockCount: outOfStock.length,
          totalInventoryValue: totalValue,
        });

        setLowStockProducts(lowStock.slice(0, 5));
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts, color: 'blue' },
    { label: 'Active Products', value: stats.activeProducts, color: 'green' },
    { label: 'Categories', value: stats.totalCategories, color: 'purple' },
    { label: 'Low Stock', value: stats.lowStockCount, color: 'orange' },
    { label: 'Out of Stock', value: stats.outOfStockCount, color: 'red' },
  ];

  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    orange: 'bg-orange-50 text-orange-700 border-orange-200',
    red: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-600 mt-2">Welcome to your admin dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`p-6 rounded-lg border ${colorClasses[card.color as keyof typeof colorClasses]}`}
          >
            <p className="text-sm font-medium opacity-75">{card.label}</p>
            <p className="text-3xl font-bold mt-2">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Inventory Value</h2>
            <Package className="text-blue-600" />
          </div>
          <p className="text-4xl font-bold text-blue-600">
            ${stats.totalInventoryValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-gray-600 mt-2">Total stock value at current prices</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Stock Status</h2>
            <TrendingDown className="text-orange-600" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700">In Stock</span>
              <span className="font-semibold text-green-600">{stats.totalProducts - stats.outOfStockCount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Low Stock</span>
              <span className="font-semibold text-orange-600">{stats.lowStockCount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Out of Stock</span>
              <span className="font-semibold text-red-600">{stats.outOfStockCount}</span>
            </div>
          </div>
        </div>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-2 mb-6">
            <AlertCircle className="text-orange-600" size={24} />
            <h2 className="text-lg font-bold text-gray-900">Low Stock Alerts</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Product Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">SKU</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Current Stock</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Threshold</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map((product) => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900">{product.name}</td>
                    <td className="py-3 px-4 text-gray-600">{product.sku}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-semibold">
                        {product.stock_quantity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{product.low_stock_threshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
