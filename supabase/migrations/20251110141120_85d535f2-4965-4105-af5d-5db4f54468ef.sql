-- Fix function search path mutable issue
-- First drop the trigger
DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;

-- Then drop the function
DROP FUNCTION IF EXISTS public.update_updated_at_column();

-- Recreate the function with proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate the trigger
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();