import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

interface SyncOrdersButtonProps {
  onSyncComplete?: () => void;
}

export const SyncOrdersButton = ({ onSyncComplete }: SyncOrdersButtonProps) => {
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    try {
      setIsSyncing(true);
      toast.info("Syncing orders from Shopify...");

      const { data, error } = await supabase.functions.invoke('sync-shopify-orders');

      if (error) {
        throw error;
      }

      if (data.success) {
        toast.success(data.message || "Orders synced successfully!");
        if (onSyncComplete) {
          onSyncComplete();
        }
      } else {
        throw new Error(data.error || "Failed to sync orders");
      }
    } catch (error) {
      console.error("Error syncing orders:", error);
      toast.error(`Failed to sync orders: ${error.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Button
      onClick={handleSync}
      disabled={isSyncing}
      className="gap-2"
    >
      <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
      {isSyncing ? "Syncing..." : "Sync Orders"}
    </Button>
  );
};
