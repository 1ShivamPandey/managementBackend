export const ROLES = ["admin", "manager", "staff"] as const;
export const USER_STATUSES = ["active", "inactive", "suspended"] as const;
export const RECORD_STATUSES = ["active", "inactive"] as const;
export const TRANSACTION_TYPES = ["STOCK_IN", "STOCK_OUT", "ADJUSTMENT", "RETURN"] as const;

export type Role = (typeof ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];
export type RecordStatus = (typeof RECORD_STATUSES)[number];
export type TransactionType = (typeof TRANSACTION_TYPES)[number];
