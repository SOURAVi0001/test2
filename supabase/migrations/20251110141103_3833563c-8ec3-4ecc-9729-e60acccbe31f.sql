-- Create orders table to store Shopify order data
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop TEXT NOT NULL,
  order_id TEXT NOT NULL UNIQUE,
  order_number TEXT,
  customer_name TEXT,
  customer_email TEXT,
  financial_status TEXT,
  fulfillment_status TEXT,
  total_price DECIMAL(10, 2),
  currency TEXT,
  line_items_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  CONSTRAINT unique_shop_order UNIQUE(shop, order_id)
);

-- Create fulfillment_items table for return/fulfillment tracking
CREATE TABLE IF NOT EXISTS public.fulfillment_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  return_id TEXT,
  line_item_id TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  reason TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create images table for additional order images
CREATE TABLE IF NOT EXISTS public.images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  return_item_id UUID REFERENCES public.fulfillment_items(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_orders_shop ON public.orders(shop);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(financial_status, fulfillment_status);
CREATE INDEX IF NOT EXISTS idx_fulfillment_items_order_id ON public.fulfillment_items(order_id);

-- Enable Row Level Security
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fulfillment_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.images ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (since this is an internal merchant dashboard)
-- You can restrict these policies later based on your authentication requirements
CREATE POLICY "Allow public read access to orders"
  ON public.orders FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to orders"
  ON public.orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update access to orders"
  ON public.orders FOR UPDATE
  USING (true);

CREATE POLICY "Allow public read access to fulfillment_items"
  ON public.fulfillment_items FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to fulfillment_items"
  ON public.fulfillment_items FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public read access to images"
  ON public.images FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert access to images"
  ON public.images FOR INSERT
  WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();