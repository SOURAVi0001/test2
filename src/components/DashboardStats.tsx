import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Package, ShoppingCart, TrendingUp } from "lucide-react";

interface DashboardStatsProps {
  totalOrders: number;
  totalRevenue: number;
  currency: string;
  averageOrderValue: number;
}

export const DashboardStats = ({
  totalOrders,
  totalRevenue,
  currency,
  averageOrderValue,
}: DashboardStatsProps) => {
  const stats = [
    {
      title: "Total Orders",
      value: totalOrders.toString(),
      icon: Package,
      description: "Last 60 days",
      color: "text-primary",
    },
    {
      title: "Total Revenue",
      value: `${currency} ${totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      description: "Last 60 days",
      color: "text-success",
    },
    {
      title: "Average Order",
      value: `${currency} ${averageOrderValue.toFixed(2)}`,
      icon: TrendingUp,
      description: "Per order",
      color: "text-info",
    },
    {
      title: "Active",
      value: totalOrders.toString(),
      icon: ShoppingCart,
      description: "In last 60 days",
      color: "text-warning",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <Icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
