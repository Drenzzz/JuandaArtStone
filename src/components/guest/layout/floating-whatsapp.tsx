import { IconBrandWhatsapp } from "@tabler/icons-react";
import { t } from "../../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";

export function FloatingWhatsApp({
  whatsappNumber,
  whatsappMessage,
}: {
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
}) {
  const href = buildWhatsappUrl(
    whatsappNumber,
    buildGeneralWhatsappMessage(whatsappMessage),
  );
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("nav.whatsappCta")}
      title="Chat WhatsApp"
      className="fixed right-6 bottom-6 z-40 flex size-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition-colors duration-200 hover:bg-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95"
    >
      <IconBrandWhatsapp className="size-7" aria-hidden="true" />
    </a>
  );
}
