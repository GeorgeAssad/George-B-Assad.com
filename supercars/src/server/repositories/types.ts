import type { PosterSize, Product, ProductVariant, SizeId } from "@/domain/catalog";
import type { Customer, CustomerInput, ShippingDestination } from "@/domain/customer";
import type { Money } from "@/domain/money";
import type { Order } from "@/domain/order";
import type { PosterBrand, ReadyPoster } from "@/domain/poster";

/* REPOSITORY BOUNDARIES — the only way server code reads or writes data.
 * Today: local demo data. Later: PostgreSQL / Supabase / D1 behind the same
 * interfaces. Pages and services depend on these types, never on `data/*`. */

/** Placeholder shipping policy. Real rates come from the fulfilment provider. */
export interface ShippingRules {
  readonly flatRate: Money;
  readonly minBusinessDays: number;
  readonly maxBusinessDays: number;
}

export interface PosterRepository {
  list(): Promise<readonly ReadyPoster[]>;
  getBySlug(slug: string): Promise<ReadyPoster | null>;
  /** Only brands that have a poster. */
  listBrands(): Promise<readonly PosterBrand[]>;
}

export interface ProductRepository {
  /** The product ready-made posters are sold as. */
  getReadyProduct(): Promise<Product>;
  /** The product for a car that is not in the catalog. */
  getOwnCarProduct(): Promise<Product>;
  getProductById(id: string): Promise<Product | null>;
  getVariant(productId: string, sizeId: SizeId): Promise<ProductVariant | null>;
  listSizes(): Promise<readonly PosterSize[]>;
  listShippingDestinations(): Promise<readonly ShippingDestination[]>;
  getShippingRules(): Promise<ShippingRules>;
}

export interface OrderRepository {
  get(orderId: string): Promise<Order | null>;
  /** Idempotent by `order.id`: creating the same id twice returns the first order. */
  create(order: Order): Promise<Order>;
}

export interface CustomerRepository {
  upsertByEmail(input: CustomerInput): Promise<Customer>;
}

export interface Repositories {
  readonly posters: PosterRepository;
  readonly products: ProductRepository;
  readonly orders: OrderRepository;
  readonly customers: CustomerRepository;
}
