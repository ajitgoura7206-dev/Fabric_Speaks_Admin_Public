/*
  # Add Write Permissions for Authenticated Users

  1. Changes
    - Add INSERT, UPDATE, DELETE policies for categories, products, inventory_logs, and price_history tables
    - Allow authenticated users to perform all operations (admin dashboard backend will enforce role checks)
*/

-- Categories write policies
CREATE POLICY "Authenticated users can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (true);

-- Products write policies
CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- Inventory logs write policies
CREATE POLICY "Authenticated users can insert inventory logs"
  ON inventory_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update inventory logs"
  ON inventory_logs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete inventory logs"
  ON inventory_logs FOR DELETE
  TO authenticated
  USING (true);

-- Price history write policies
CREATE POLICY "Authenticated users can insert price history"
  ON price_history FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update price history"
  ON price_history FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete price history"
  ON price_history FOR DELETE
  TO authenticated
  USING (true);
