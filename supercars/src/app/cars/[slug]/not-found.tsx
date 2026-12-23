import { EmptyState } from "@/components/ui/EmptyState";
import { IconSearch } from "@/components/ui/icons";

export default function CarNotFound() {
  return (
    <div className="container-x py-16 sm:py-24">
      <EmptyState
        icon={<IconSearch size={24} />}
        title="That car isn't in the catalog yet."
        message="But we can still make it. Tell us the brand, model, year and colour, and see your poster before you order."
        action={{ label: "Make my own car", href: "/your-car" }}
      />
    </div>
  );
}
