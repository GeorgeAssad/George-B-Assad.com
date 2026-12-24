import type { Metadata } from "next";
import { OrderSuccess } from "@/components/orders/OrderSuccess";
import { EmptyState } from "@/components/ui/EmptyState";
import { orderIdSchema } from "@/lib/validation";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string; orderId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: messages(toLang((await params).lang)).success.metaTitle, robots: { index: false, follow: false } };
}

export default async function OrderSuccessPage({ params }: Props) {
  const { lang, orderId: raw } = await params;
  const t = messages(toLang(lang)).success;
  const parsed = orderIdSchema.safeParse(decodeURIComponent(raw));

  if (!parsed.success) {
    return (
      <div className="container-x py-16">
        <EmptyState title={t.badIdTitle} message={t.badIdBody} action={{ label: t.trackAn, href: "/track" }} />
      </div>
    );
  }

  return (
    <div className="container-x pb-12 pt-[clamp(2.25rem,6vw,4.5rem)]">
      <OrderSuccess orderId={parsed.data} />
    </div>
  );
}
