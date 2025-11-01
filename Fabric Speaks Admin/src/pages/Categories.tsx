import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Category } from '../types';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { CategoryForm } from '../components/CategoryForm';

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data } = await supabase.from('categories').select('*').order('display_order', { ascending: true });
      setCategories((data || []) as Category[]);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('categories').delete().eq('id', id);
      setCategories(categories.filter((c) => c.id !== id));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return 'None';
    return categories.find((c) => c.id === categoryId)?.name || 'Unknown';
  };

  const getSubcategoryCount = (categoryId: string) => {
    return categories.filter((c) => c.parent_id === categoryId).length;
  };

  if (showForm) {
    return (
      <CategoryForm
        category={editingCategory}
        parentCategories={categories.filter((c) => !c.parent_id)}
        onSave={() => {
          setShowForm(false);
          setEditingCategory(null);
          fetchCategories();
        }}
        onCancel={() => {
          setShowForm(false);
          setEditingCategory(null);
        }}
      />
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-600 mt-2">Organize your product catalog</p>
        </div>
        <button
          onClick={() => {
            setEditingCategory(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={20} />
          Add Category
        </button>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-gray-600">
            <p>No categories found. Create your first category to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Category Name</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Parent Category</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Subcategories</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Description</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Display Order</th>
                  <th className="text-left py-3 px-6 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-6 text-gray-900 font-medium">{category.name}</td>
                    <td className="py-3 px-6 text-gray-600">{getCategoryName(category.parent_id)}</td>
                    <td className="py-3 px-6">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                        {getSubcategoryCount(category.id)}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-gray-600 max-w-xs truncate">{category.description}</td>
                    <td className="py-3 px-6 text-gray-600">{category.display_order}</td>
                    <td className="py-3 px-6">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingCategory(category);
                            setShowForm(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(category.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Delete Category?</h3>
            <p className="text-gray-600 mb-6">
              {getSubcategoryCount(deleteConfirm) > 0
                ? 'This category has subcategories. Please move or delete them first.'
                : 'This action cannot be undone.'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={getSubcategoryCount(deleteConfirm) > 0}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white rounded-lg transition-colors disabled:cursor-not-allowed"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
