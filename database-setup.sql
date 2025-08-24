-- IMS Pro Database Setup Script
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT CHECK (role IN ('admin', 'user')) NOT NULL DEFAULT 'user',
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Areas table
CREATE TABLE IF NOT EXISTS areas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Internet plans table
CREATE TABLE IF NOT EXISTS plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  speed TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  data_limit TEXT NOT NULL,
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Providers table
CREATE TABLE IF NOT EXISTS providers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  contact_info TEXT NOT NULL,
  areas TEXT[] NOT NULL DEFAULT '{}',
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  area_id UUID REFERENCES areas(id),
  provider_id UUID REFERENCES providers(id),
  plan_id UUID REFERENCES plans(id),
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

CREATE INDEX IF NOT EXISTS idx_customers_area_id ON customers(area_id);
CREATE INDEX IF NOT EXISTS idx_customers_provider_id ON customers(provider_id);
CREATE INDEX IF NOT EXISTS idx_customers_plan_id ON customers(plan_id);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);

CREATE INDEX IF NOT EXISTS idx_plans_status ON plans(status);
CREATE INDEX IF NOT EXISTS idx_areas_status ON areas(status);
CREATE INDEX IF NOT EXISTS idx_providers_status ON providers(status);

-- Insert sample data

-- Sample areas
INSERT INTO areas (name, region, status) VALUES
  ('Downtown', 'City Center', 'active'),
  ('North District', 'Suburban', 'active'),
  ('West Side', 'Urban', 'active'),
  ('East End', 'Residential', 'active'),
  ('South Quarter', 'Commercial', 'active')
ON CONFLICT DO NOTHING;

-- Sample internet plans
INSERT INTO plans (name, speed, price, data_limit, status) VALUES
  ('Basic', '50 Mbps', 29.99, '500 GB', 'active'),
  ('Standard', '100 Mbps', 49.99, '1 TB', 'active'),
  ('Premium', '250 Mbps', 79.99, 'Unlimited', 'active'),
  ('Ultra', '1 Gbps', 129.99, 'Unlimited', 'active'),
  ('Business', '500 Mbps', 199.99, 'Unlimited', 'active')
ON CONFLICT DO NOTHING;

-- Sample providers
INSERT INTO providers (name, contact_info, areas, status) VALUES
  ('Comcast', 'support@comcast.com | 1-800-COMCAST', ARRAY['Downtown', 'North District'], 'active'),
  ('Verizon', 'help@verizon.com | 1-800-VERIZON', ARRAY['West Side', 'East End'], 'active'),
  ('AT&T', 'service@att.com | 1-800-ATT', ARRAY['South Quarter', 'Downtown'], 'active'),
  ('Spectrum', 'support@spectrum.com | 1-800-SPECTRUM', ARRAY['North District', 'West Side'], 'active')
ON CONFLICT DO NOTHING;

-- Sample customers
INSERT INTO customers (name, area_id, provider_id, plan_id, status) VALUES
  ('John Smith', (SELECT id FROM areas WHERE name = 'Downtown' LIMIT 1), (SELECT id FROM providers WHERE name = 'Comcast' LIMIT 1), (SELECT id FROM plans WHERE name = 'Standard' LIMIT 1), 'active'),
  ('Sarah Johnson', (SELECT id FROM areas WHERE name = 'North District' LIMIT 1), (SELECT id FROM providers WHERE name = 'Verizon' LIMIT 1), (SELECT id FROM plans WHERE name = 'Premium' LIMIT 1), 'active'),
  ('Mike Davis', (SELECT id FROM areas WHERE name = 'West Side' LIMIT 1), (SELECT id FROM providers WHERE name = 'AT&T' LIMIT 1), (SELECT id FROM plans WHERE name = 'Basic' LIMIT 1), 'active'),
  ('Lisa Wilson', (SELECT id FROM areas WHERE name = 'East End' LIMIT 1), (SELECT id FROM providers WHERE name = 'Spectrum' LIMIT 1), (SELECT id FROM plans WHERE name = 'Ultra' LIMIT 1), 'active'),
  ('David Brown', (SELECT id FROM areas WHERE name = 'South Quarter' LIMIT 1), (SELECT id FROM providers WHERE name = 'Comcast' LIMIT 1), (SELECT id FROM plans WHERE name = 'Business' LIMIT 1), 'active')
ON CONFLICT DO NOTHING;

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can insert users" ON users
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update users" ON users
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete users" ON users
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Areas table policies
CREATE POLICY "Anyone can view active areas" ON areas
  FOR SELECT USING (status = 'active');

CREATE POLICY "Admins can manage areas" ON areas
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Plans table policies
CREATE POLICY "Anyone can view active plans" ON plans
  FOR SELECT USING (status = 'active');

CREATE POLICY "Admins can manage plans" ON plans
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Providers table policies
CREATE POLICY "Anyone can view active providers" ON providers
  FOR SELECT USING (status = 'active');

CREATE POLICY "Admins can manage providers" ON providers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Customers table policies
CREATE POLICY "Users can view customers" ON customers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND (role = 'admin' OR role = 'user')
    )
  );

CREATE POLICY "Users can insert customers" ON customers
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND (role = 'admin' OR role = 'user')
    )
  );

CREATE POLICY "Users can update customers" ON customers
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND (role = 'admin' OR role = 'user')
    )
  );

CREATE POLICY "Users can delete customers" ON customers
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND (role = 'admin' OR role = 'user')
    )
  );

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Create a function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, name, email, role, status)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'name', NEW.email, 'user', 'active');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Display setup completion message
SELECT 'Database setup completed successfully!' as status;
