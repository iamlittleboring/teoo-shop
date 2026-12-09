// Query params of the email/Google links; removed from the URL once handled.
export const FLOW_KEYS = ["reset-password", "verify-email", "email", "token", "google_return", "code", "state"];

// Where to go after signing in, kept across the Google redirect.
export const NEXT_KEY = "teoo-login-next";

export const MIN_PASSWORD_LENGTH = 8;

export const ORDERS_PAGE_SIZE = 5;
export const ORDER_FIELDS =
    "id,display_id,fulfillment_status,payment_status,total,currency_code,created_at,items.id,items.title,items.product_title,items.thumbnail,items.variant_title,items.quantity,fulfillments.labels.tracking_number,fulfillments.labels.tracking_url";

export const EMAIL_TOPICS = ["newsletter", "reminders"];
