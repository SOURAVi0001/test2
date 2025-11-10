import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DashboardStats } from "@/components/DashboardStats";
import { DashboardFilters } from "@/components/DashboardFilters";
import { OrdersTable } from "@/components/OrdersTable";
import { OrderDetailsDialog } from "@/components/OrderDetailsDialog";
import { SyncOrdersButton } from "@/components/SyncOrdersButton";
import { toast } from "sonner";
import { Store } from "lucide-react";

interface Order {
  id: string;
  order_id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  financial_status: string;
  fulfillment_status: string;
  total_price: number;
  currency: string;
  line_items_count: number;
  created_at: string;
}

const Index = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("all");

  // Calculate stats
  const totalOrders = filteredOrders.length;
  const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.total_price || 0), 0);
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const currency = filteredOrders[0]?.currency || "USD";

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setOrders(data || []);
      toast.success("Orders loaded successfully");
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = [...orders];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (order) =>
          order.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.customer_email?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (order) => order.financial_status?.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    // Fulfillment filter
    if (fulfillmentFilter !== "all") {
      filtered = filtered.filter(
        (order) => order.fulfillment_status?.toLowerCase() === fulfillmentFilter.toLowerCase()
      );
    }

    setFilteredOrders(filtered);
  }, [orders, searchQuery, statusFilter, fulfillmentFilter]);

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Store className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Order Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Manage and track your Shopify orders
                </p>
              </div>
            </div>
            <SyncOrdersButton onSyncComplete={fetchOrders} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats */}
        <DashboardStats
          totalOrders={totalOrders}
          totalRevenue={totalRevenue}
          currency={currency}
          averageOrderValue={averageOrderValue}
        />

        {/* Filters */}
        <DashboardFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          fulfillmentFilter={fulfillmentFilter}
          onFulfillmentFilterChange={setFulfillmentFilter}
          onRefresh={fetchOrders}
          isRefreshing={isLoading}
        />

        {/* Orders Table */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
          <OrdersTable orders={filteredOrders} onViewDetails={handleViewDetails} />
        </div>
      </main>

      {/* Order Details Dialog */}
      <OrderDetailsDialog
        order={selectedOrder}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
};

export default Index;
