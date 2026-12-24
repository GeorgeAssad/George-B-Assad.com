"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconHelp } from "@/components/ui/icons";
import { useI18n } from "@/i18n/use-i18n";

/** Route error boundary. Never renders error.message or stack: customers see a calm, generic state. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { m } = useI18n();
  const t = m.system;
  useEffect(() => {
    // Developer-facing breadcrumb only: the digest lets us find the server log without exposing internals.
    console.error("route_error", { digest: error.digest });
  }, [error]);

  return (
    <div className="container-x py-16 sm:py-24">
      <EmptyState icon={<IconHelp size={24} />} title={t.errorTitle} message={t.errorBody} onReset={reset} resetLabel={m.common.tryAgain} action={{ label: t.home, href: "/" }} />
      {error.digest && <p className="spec mt-6 text-center">{t.reference(error.digest)}</p>}
    </div>
  );
}
