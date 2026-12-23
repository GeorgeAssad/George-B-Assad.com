import { ownCarProduct, posterSizes, readyProduct } from "@/data/products";
import { posterBrands, readyPosters } from "@/data/posters";
import { shippingDestinations, shippingRules } from "@/data/shipping";
import { sampleOrders } from "@/data/orders";
import type { Customer } from "@/domain/customer";
import type { Order } from "@/domain/order";
import type {
  CustomerRepository,
  OrderRepository,
  PosterRepository,
  ProductRepository,
  Repositories,
} from "../types";
import { newId } from "@/lib/ids";

/* LOCAL DEMO IMPLEMENTATIONS. Order/customer writes live in per-isolate memory
 * (Workers do not share memory between isolates) — good enough to demo the
 * flow; replace with a database-backed repository for real orders. */

const posterRepository: PosterRepository = {
  list: async () => readyPosters,
  getBySlug: async (slug) => readyPosters.find((p) => p.slug === slug) ?? null,
  listBrands: async () => posterBrands.filter((b) => readyPosters.some((p) => p.brandId === b.id)),
};

const allProducts = [readyProduct, ownCarProduct];

const productRepository: ProductRepository = {
  getReadyProduct: async () => readyProduct,
  getOwnCarProduct: async () => ownCarProduct,
  getProductById: async (id) => allProducts.find((p) => p.id === id) ?? null,
  getVariant: async (productId, sizeId) =>
    allProducts.find((p) => p.id === productId)?.variants.find((v) => v.sizeId === sizeId) ?? null,
  listSizes: async () => posterSizes,
  listShippingDestinations: async () => shippingDestinations,
  getShippingRules: async () => shippingRules,
};

interface MemoryStore {
  orders: Map<string, Order>;
  customers: Map<string, Customer>;
}

const globalStore = globalThis as typeof globalThis & { __scStore?: MemoryStore };
const store: MemoryStore = (globalStore.__scStore ??= {
  orders: new Map(sampleOrders.map((o) => [o.id, o])),
  customers: new Map(),
});

const MAX_MEMORY_ORDERS = 500;

const orderRepository: OrderRepository = {
  get: async (id) => store.orders.get(id) ?? null,
  create: async (order) => {
    const existing = store.orders.get(order.id);
    if (existing) return existing;
    if (store.orders.size >= MAX_MEMORY_ORDERS) {
      // Evict the oldest non-seed order so abuse cannot grow memory unbounded.
      const oldest = [...store.orders.keys()].find((k) => !sampleOrders.some((s) => s.id === k));
      if (oldest) store.orders.delete(oldest);
    }
    store.orders.set(order.id, order);
    return order;
  },
};

const customerRepository: CustomerRepository = {
  upsertByEmail: async (input) => {
    const key = input.email.trim().toLowerCase();
    const existing = store.customers.get(key);
    const customer: Customer = {
      id: existing?.id ?? newId("cus"),
      name: input.name,
      email: key,
      ...(input.phone ? { phone: input.phone } : {}),
    };
    store.customers.set(key, customer);
    return customer;
  },
};

export const localRepositories: Repositories = {
  posters: posterRepository,
  products: productRepository,
  orders: orderRepository,
  customers: customerRepository,
};
