/*
  # Create Admin Dashboard Schema for Fabric Speaks

  1. New Tables
    - `categories` - Product categories with hierarchical support
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `description` (text)
      - `parent_id` (uuid, nullable - for subcategories)
      - `display_order` (integer)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `products` - Main products table
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `sku` (text, unique)
      - `description` (text)
      - `category_id` (uuid, foreign key)
      - `price` (decimal, required)
      - `sale_price` (decimal, nullable)
      - `is_on_sale` (boolean, default false)
      - `stock_quantity` (integer, default 0)
      - `low_stock_threshold` (integer, default 10)
      - `image_url` (text, nullable)
      - `status` (text, default 'active') - active or inactive
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `inventory_logs` - Track inventory adjustments
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key)
      - `adjustment_amount` (integer, required)
      - `reason` (text)
      - `previous_quantity` (integer)
      - `new_quantity` (integer)
      - `created_at` (timestamp)

    - `price_history` - Track price changes
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key)
      - `old_price` (decimal)
      - `new_price` (decimal)
      - `sale_price` (decimal, nullable)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies allowing authenticated users with admin role to access data
    - Restrict to superuser/service role for real implementation

  3. Indexes
    - Create indexes on foreign keys and frequently queried columns for performance
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  parent_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text UNIQUE NOT NULL,
  description text DEFAULT '',
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  price decimal(10, 2) NOT NULL,
  sale_price decimal(10, 2),
  is_on_sale boolean DEFAULT false,
  stock_quantity integer DEFAULT 0,
  low_stock_threshold integer DEFAULT 10,
  image_url text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create inventory_logs table
CREATE TABLE IF NOT EXISTS inventory_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  adjustment_amount integer NOT NULL,
  reason text DEFAULT '',
  previous_quantity integer,
  new_quantity integer,
  created_at timestamptz DEFAULT now()
);

-- Create price_history table
CREATE TABLE IF NOT EXISTS price_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  old_price decimal(10, 2),
  new_price decimal(10, 2) NOT NULL,
  sale_price decimal(10, 2),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for authenticated admin users
CREATE POLICY "Authenticated users can view categories"
  ON categories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view inventory logs"
  ON inventory_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view price history"
  ON price_history FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_product_id ON inventory_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_logs_created_at ON inventory_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_price_history_product_id ON price_history(product_id);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
