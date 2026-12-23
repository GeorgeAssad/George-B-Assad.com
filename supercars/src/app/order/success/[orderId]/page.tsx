import type { Metadata } from "next";
import { OrderSuccess } from "@/components/orders/OrderSuccess";
import { EmptyState } from "@/components/ui/EmptyState";
import { orderIdSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false, follow: false } };

export default async function OrderSuccessPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId: raw } = await params;
  const parsed = orderIdSchema.safeParse(decodeURIComponent(raw));

  if (!parsed.success) {
    return (
      <div className="container-x py-16">
        <EmptyState title="Unknown order." message="That doesn't look like a valid order number." action={{ label: "Track an order", href: "/track" }} />
      </div>
    );
  }

  return (
    <div className="container-x pb-12 pt-[clamp(2.25rem,6vw,4.5rem)]">
      <OrderSuccess orderId={parsed.data} />
    </div>
  );
}
