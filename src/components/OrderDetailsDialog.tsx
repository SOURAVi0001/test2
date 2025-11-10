import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Package, User, Mail, Calendar, DollarSign } from "lucide-react";
import { format } from "date-fns";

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

interface OrderDetailsDialogProps {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const OrderDetailsDialog = ({ order, open, onOpenChange }: OrderDetailsDialogProps) => {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Package className="h-6 w-6" />
            Order #{order.order_number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status Section */}
          <div className="flex gap-4">
            <div className="flex-1 rounded-lg border p-4">
              <p className="text-sm text-muted-foreground mb-2">Payment Status</p>
              <Badge className="text-sm px-3 py-1">
                {order.financial_status || "Unknown"}
              </Badge>
            </div>
            <div className="flex-1 rounded-lg border p-4">
              <p className="text-sm text-muted-foreground mb-2">Fulfillment Status</p>
              <Badge variant="secondary" className="text-sm px-3 py-1">
                {order.fulfillment_status || "Unfulfilled"}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Customer Information */}
          <div>
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{order.customer_name || "Guest"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Email:</span>
                <span className="font-medium">{order.customer_email || "N/A"}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Order Details */}
          <div>
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order Details
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order ID:</span>
                <span className="font-mono text-xs bg-muted px-2 py-1 rounded">
                  {order.order_id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Created:
                </span>
                <span className="font-medium">
                  {format(new Date(order.created_at), "PPP p")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Items:
                </span>
                <span className="font-medium">{order.line_items_count} item(s)</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Total */}
          <div className="bg-primary/5 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Total Amount
              </span>
              <span className="text-2xl font-bold text-primary">
                {order.total_price?.toFixed(2)} {order.currency}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
