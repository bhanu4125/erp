import { notFound } from "next/navigation";
import { SectionPlaceholder } from "@/components/layout/section-placeholder";
import { SIDEBAR_LINKS, SIDEBAR_PAGE_SLUGS } from "@/lib/nav";

export default function SidebarPage({ params }: { params: { page: string } }) {
  if (params.page === "test") {
    return (
      <SectionPlaceholder
        title="Test"
        description="Online tests for semester 4-1 will be available here in Phase 3."
      />
    );
  }
  const link = SIDEBAR_LINKS.find((l) => l.href === `/dashboard/${params.page}`);
  if (!link) notFound();
  return (
    <SectionPlaceholder
      title={link.label}
      description={`${link.label} for Batch 2023-27, CSE Section D — full workflow arrives in Phase 3.`}
    />
  );
}

export function generateStaticParams() {
  return [...SIDEBAR_PAGE_SLUGS, "test"].map((page) => ({ page }));
}
