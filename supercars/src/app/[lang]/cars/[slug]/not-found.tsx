"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { IconSearch } from "@/components/ui/icons";
import { useI18n } from "@/i18n/use-i18n";

export default function CarNotFound() {
  const { m } = useI18n();
  return (
    <div className="container-x py-16 sm:py-24">
      <EmptyState
        icon={<IconSearch size={24} />}
        title={m.product.missingTitle}
        message={m.product.missingMessage}
        action={{ label: m.band.action, href: "/your-car" }}
      />
    </div>
  );
}
