import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Product, Category, InventoryLog } from '../types';
import { Search, Plus, Minus } from 'lucide-react';

export function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [adjustingProduct, setAdjustingProduct] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes, logsRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*'),
        supabase.from('inventory_logs').select('*').order('created_at', { ascending: false }).limit(20),
      ]);

      setProducts((productsRes.data || []) as Product[]);
      setCategories((categoriesRes.data || []) as Category[]);
      setInventoryLogs((logsRes.data || []) as InventoryLog[]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustInventory = async (productId: string, currentStock: number) => {
    if (!adjustAmount) return;

    try {
      const amount = parseInt(adjustAmount);
      const newQuantity = currentStock + amount;

      await supabase.from('inventory_logs').insert([
        {
          product_id: productId,
          adjustment_amount: amount,
          reason: adjustReason,
          previous_quantity: currentStock,
          new_quantity: newQuantity,
        },
      ]);

      await supabase.from('products').update({ stock_quantity: newQuantity }).eq('id', productId);

      setAdjustingProduct(null);
      setAdjustAmount('');
      setAdjustReason('');
      fetchData();
    } catch (error) {
      console.error('Error adjusting inventory:', error);
    }
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || 'Unknown';
  };

  const getProductName = (productId: string) => {
    return products.find((p) => p.id === productId)?.name || 'Unknown';
  };

  const getStockStatus = (quantity: number, threshold: number) => {
    if (quantity === 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-800' };
    if (quantity <= threshold) return { label: 'Low Stock', color: 'bg-orange-100 text-orange-800' };
    return { label: 'In Stock', color: 'bg-green-100 text-green-800' };
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
        <p className="text-gray-600 mt-2">Track and adjust product stock levels</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
          <p className="text-gray-600 text-sm">In Stock</p>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {products.filter((p) => p.stock_quantity > p.low_stock_threshold).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
          <p className="text-gray-600 text-sm">Low Stock</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">
            {products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
          <p className="text-gray-600 text-sm">Out of Stock</p>
          <p className="text-3xl font-bold text-red-600 mt-2">
            {products.filter((p) => p.stock_quantity === 0).length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow mb-8">
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-8 text-center text-gray-600">
              <p>No products found.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Product Name</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Category</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Current Stock</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Threshold</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-6 text-gray-900 font-medium">{product.name}</td>
                    <td className="py-3 px-6 text-gray-600">{getCategoryName(product.category_id)}</td>
                    <td className="py-3 px-6 font-semibold text-lg">{product.stock_quantity}</td>
                    <td className="py-3 px-6 text-gray-600">{product.low_stock_threshold}</td>
                    <td className="py-3 px-6">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          getStockStatus(product.stock_quantity, product.low_stock_threshold).color
                        }`}
                      >
                        {getStockStatus(product.stock_quantity, product.low_stock_threshold).label}
                      </span>
                    </td>
                    <td className="py-3 px-6">
                      <button
                        onClick={() => setAdjustingProduct(product.id)}
                        className="px-3 py-1 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors text-xs font-semibold"
                      >
                        Adjust
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Adjustments</h2>
        <div className="overflow-x-auto">
          {inventoryLogs.length === 0 ? (
            <p className="text-gray-600 text-sm">No inventory adjustments yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Product</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Adjustment</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Before</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">After</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Reason</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {inventoryLogs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-6 text-gray-900 font-medium">{getProductName(log.product_id)}</td>
                    <td className="py-3 px-6">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                          log.adjustment_amount >= 0
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {log.adjustment_amount >= 0 ? (
                          <Plus size={14} />
                        ) : (
                          <Minus size={14} />
                        )}
                        {Math.abs(log.adjustment_amount)}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-gray-600">{log.previous_quantity}</td>
                    <td className="py-3 px-6 text-gray-600">{log.new_quantity}</td>
                    <td className="py-3 px-6 text-gray-600 text-xs">{log.reason}</td>
                    <td className="py-3 px-6 text-gray-600 text-xs">
                      {new Date(log.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {adjustingProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Adjust Stock</h3>
            <p className="text-sm text-gray-600 mb-4">
              Product: <strong>{getProductName(adjustingProduct)}</strong>
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Adjustment Amount
                </label>
                <input
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="e.g., +5 or -3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Use + to add stock, - to remove</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason
                </label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g., Restock, Damage, etc."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setAdjustingProduct(null);
                  setAdjustAmount('');
                  setAdjustReason('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleAdjustInventory(
                    adjustingProduct,
                    products.find((p) => p.id === adjustingProduct)?.stock_quantity || 0
                  )
                }
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
