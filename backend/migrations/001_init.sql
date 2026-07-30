-- Database Migration 001: Initial Products, Vendors, Reorders Tables for PostgreSQL

BEGIN;

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    available_quantity INTEGER NOT NULL DEFAULT 0 CHECK (available_quantity >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
    threshold_limit INTEGER NOT NULL DEFAULT 10 CHECK (threshold_limit >= 0),
    cost_price NUMERIC(10, 2) NOT NULL CHECK (cost_price >= 0),
    supplier_name TEXT NOT NULL DEFAULT 'Global Supplies Co.',
    category TEXT DEFAULT 'General',
    vendor_id BIGINT REFERENCES vendors(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reorder_requests (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    quantity_ordered INTEGER NOT NULL CHECK (quantity_ordered > 0),
    unit_cost NUMERIC(10, 2) NOT NULL,
    total_cost NUMERIC(10, 2) NOT NULL,
    supplier_name TEXT NOT NULL,
    reorder_status TEXT NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vendors (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    contact_person TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_vendors (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    vendor_id BIGINT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(product_id, vendor_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    action TEXT NOT NULL,
    details TEXT,
    entity_type TEXT,
    entity_id TEXT,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_reorders_status ON reorder_requests(reorder_status);
CREATE INDEX IF NOT EXISTS idx_reorders_product ON reorder_requests(product_id);
CREATE INDEX IF NOT EXISTS idx_products_vendor_id ON products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendors_name ON vendors(name);
CREATE INDEX IF NOT EXISTS idx_product_vendors_product ON product_vendors(product_id);
CREATE INDEX IF NOT EXISTS idx_product_vendors_vendor ON product_vendors(vendor_id);

INSERT INTO products (name, sku, available_quantity, low_stock_threshold, threshold_limit, cost_price, supplier_name, category)
VALUES
('Wireless Mechanical Keyboard', 'KB-PRO-01', 25, 10, 10, 89.99, 'KeyTech Supplies', 'Electronics'),
('UltraWide Gaming Monitor 34"', 'MON-UW-34', 4, 8, 8, 450.00, 'DisplayCorp International', 'Electronics'),
('Ergonomic Office Chair', 'CHR-ERG-99', 3, 5, 5, 199.50, 'ComfortSeating Ltd.', 'Furniture'),
('USB-C Docking Station 10-in-1', 'DCK-HUB-10', 45, 15, 15, 65.00, 'ConnectTech Inc.', 'Accessories'),
('Noise Cancelling Headphones', 'AUD-NC-700', 8, 12, 12, 280.00, 'SoundWave Audio', 'Audio'),
('Smart Security Camera 4K', 'CAM-SEC-4K', 2, 6, 6, 120.00, 'VisionGuard Security', 'Electronics')
ON CONFLICT (sku) DO NOTHING;

INSERT INTO vendors (name, email, phone, address, contact_person)
VALUES
('KeyTech Supplies', 'orders@keytech.com', '+1-555-0101', '123 Tech Park, CA', 'John Doe'),
('DisplayCorp International', 'sales@displaycorp.com', '+1-555-0102', '456 Monitor Ave, NY', 'Jane Smith'),
('ComfortSeating Ltd.', 'info@comfortseating.com', '+1-555-0103', '789 Chair Blvd, TX', 'Mike Johnson'),
('ConnectTech Inc.', 'support@connecttech.com', '+1-555-0104', '321 USB Lane, WA', 'Sarah Lee'),
('SoundWave Audio', 'contact@soundwave.com', '+1-555-0105', '654 Sound St, FL', 'David Brown'),
('VisionGuard Security', 'sales@visionguard.com', '+1-555-0106', '987 Security Rd, IL', 'Emily Davis');

COMMIT;