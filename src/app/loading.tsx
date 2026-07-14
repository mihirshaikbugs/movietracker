import { SectionRowSkeleton } from "@/components/media-skeleton";

export default function Loading() {
  return (
    <div className="space-y-10">
      <SectionRowSkeleton />
      <SectionRowSkeleton />
      <SectionRowSkeleton />
    </div>
  );
}
