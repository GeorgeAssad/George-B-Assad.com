"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { IconSearch } from "@/components/ui/icons";
import { useI18n } from "@/i18n/use-i18n";

export default function NotFound() {
  const { m } = useI18n();
  const t = m.system;
  return (
    <div className="container-x py-16 sm:py-24">
      <EmptyState icon={<IconSearch size={24} />} title={t.notFoundTitle} message={t.notFoundBody} action={{ label: t.home, href: "/" }} />
    </div>
  );
}
