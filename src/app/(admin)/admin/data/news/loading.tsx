import { NavigationPending } from "@/components/ui/navigation-loading";
import { LoadingStatus } from "@/components/ui/loading";

export default function NewsEditorLoading() {
  return (
    <div className="mx-auto max-w-[1500px]">
      <NavigationPending />
      <LoadingStatus label="Đang mở trình soạn thảo…" className="min-h-96 justify-center rounded-xl border border-border bg-card" />
    </div>
  );
}
