export const routes = {
  welcome: "/",
  customerHome: "/(customer)/home",
  customerBrowse: "/(customer)/browse",
  customerCart: "/(customer)/cart",
  customerCheckout: "/(customer)/checkout",
  customerOrders: "/(customer)/orders",
  customerOrderDetail: "/(customer)/orders/[orderId]",
  customerAccount: "/(customer)/account",
  customerAddresses: "/(customer)/addresses",
  riderDashboard: "/(rider)/dashboard",
  adminDashboard: "/(admin)/dashboard",
} as const;
