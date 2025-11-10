import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Package, DollarSign } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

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

interface OrdersTableProps {
  orders: Order[];
  onViewDetails: (order: Order) => void;
}

const getStatusBadgeVariant = (status: string) => {
  switch (status?.toLowerCase()) {
    case "paid":
      return "default";
    case "pending":
      return "secondary";
    case "refunded":
      return "destructive";
    default:
      return "outline";
  }
};

const getFulfillmentBadgeVariant = (status: string) => {
  switch (status?.toLowerCase()) {
    case "fulfilled":
      return "default";
    case "unfulfilled":
      return "secondary";
    case "partial":
      return "outline";
    default:
      return "outline";
  }
};

export const OrdersTable = ({ orders, onViewDetails }: OrdersTableProps) => {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Order</TableHead>
            <TableHead className="font-semibold">Customer</TableHead>
            <TableHead className="font-semibold">Date</TableHead>
            <TableHead className="font-semibold">Payment</TableHead>
            <TableHead className="font-semibold">Fulfillment</TableHead>
            <TableHead className="font-semibold text-right">Total</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground font-medium">No orders found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Orders will appear here once they're synced from Shopify
                </p>
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
              <TableRow key={order.id} className="hover:bg-muted/30 transition-colors">
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    #{order.order_number}
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{order.customer_name || "Guest"}</p>
                    <p className="text-sm text-muted-foreground">{order.customer_email}</p>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusBadgeVariant(order.financial_status)}>
                    {order.financial_status || "Unknown"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getFulfillmentBadgeVariant(order.fulfillment_status)}>
                    {order.fulfillment_status || "Unfulfilled"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-semibold">
                  <div className="flex items-center justify-end gap-1">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    {order.total_price?.toFixed(2)} {order.currency}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewDetails(order)}
                    className="gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
