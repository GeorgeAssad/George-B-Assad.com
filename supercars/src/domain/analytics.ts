/** Typed analytics events. Props must never contain personal data (nor anything a customer typed). */
export interface AnalyticsEventMap {
  page_view: { path: string };
  car_search: { queryLength: number; results: number };
  preview_requested: { mode: "layout" | "photo" };
  add_to_cart: { product: "ready" | "own-car"; carSlug?: string; colour: string; sizeId: string; quantity: number };
  checkout_started: { itemCount: number; gift?: boolean };
  demo_purchase_completed: { orderId: string; itemCount: number };
}

export type AnalyticsEventName = keyof AnalyticsEventMap;
