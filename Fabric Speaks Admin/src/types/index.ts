export interface Category {
  id: string;
  name: string;
  description: string;
  parent_id: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  category_id: string;
  price: number;
  sale_price: number | null;
  is_on_sale: boolean;
  stock_quantity: number;
  low_stock_threshold: number;
  image_url: string | null;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface InventoryLog {
  id: string;
  product_id: string;
  adjustment_amount: number;
  reason: string;
  previous_quantity: number | null;
  new_quantity: number | null;
  created_at: string;
}

export interface PriceHistory {
  id: string;
  product_id: string;
  old_price: number | null;
  new_price: number;
  sale_price: number | null;
  created_at: string;
}

export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';
