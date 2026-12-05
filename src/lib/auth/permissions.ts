
export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: "dashboard:view",

  // Orders
  ORDERS_VIEW: "orders:view",
  ORDERS_CONFIRM: "orders:confirm",
  ORDERS_UPDATE_STATUS: "orders:update_status",
  ORDERS_CREATE_MANUAL: "orders:create_manual",
  ORDERS_CANCEL_PENDING: "orders:cancel_pending",
  ORDERS_CANCEL_CONFIRMED: "orders:cancel_confirmed",

  // Products
  PRODUCTS_VIEW: "products:view",
  PRODUCTS_CREATE: "products:create",
  PRODUCTS_UPDATE: "products:update",
  PRODUCTS_DEACTIVATE: "products:deactivate",

  // Categories
  CATEGORIES_MANAGE: "categories:manage",

  // Inventory
  INVENTORY_VIEW: "inventory:view",
  INVENTORY_ADJUST: "inventory:adjust",
  INVENTORY_MOVEMENTS_VIEW: "inventory:movements_view",

  // Promotions
  PROMOTIONS_MANAGE: "promotions:manage",

  // Banners
  BANNERS_MANAGE: "banners:manage",

  // Delivery
  DELIVERY_REGIONS_MANAGE: "delivery:regions_manage",

  // Payments
  PAYMENT_METHODS_MANAGE: "payments:methods_manage",

  // Store settings
  STORE_HOURS_MANAGE: "store:hours_manage",
  STORE_PAUSE: "store:pause",
  STORE_BRANDING_MANAGE: "store:branding_manage",

  // Financial
  FINANCIAL_VIEW: "financial:view",

  // Notifications
  NOTIFICATIONS_VIEW: "notifications:view",

  // Users
  USERS_MANAGE: "users:manage",

  // Audit
  AUDIT_LOGS_VIEW: "audit:logs_view",
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export type Role = "ADMIN" | "EMPLOYEE";

export const ROLE_PERMISSIONS = {
  ADMIN: Object.values(PERMISSIONS),

  EMPLOYEE: [
    PERMISSIONS.DASHBOARD_VIEW,

    PERMISSIONS.ORDERS_VIEW,
    PERMISSIONS.ORDERS_CONFIRM,
    PERMISSIONS.ORDERS_UPDATE_STATUS,
    PERMISSIONS.ORDERS_CREATE_MANUAL,
    PERMISSIONS.ORDERS_CANCEL_PENDING,

    PERMISSIONS.PRODUCTS_VIEW,

    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_MOVEMENTS_VIEW,

    PERMISSIONS.NOTIFICATIONS_VIEW,
  ],
} as const satisfies Record<Role, readonly Permission[]>;
