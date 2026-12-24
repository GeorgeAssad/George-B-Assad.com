"use client";

import { useI18n } from "@/i18n/use-i18n";
import { openSupportChat } from "@/lib/ui-store";

/** The single entry point to the support chat (in the footer). No floating button competes with page actions. */
export function OpenChatLink({ className = "" }: { className?: string }) {
  const { m } = useI18n();
  return <button type="button" onClick={openSupportChat} aria-haspopup="dialog" className={className}>{m.common.footer.chat}</button>;
}
