import Link from "@/components/ui/app-link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EditorHeaderProps {
  pageName: string;
  isPublished: boolean;
  publicUrl: string;
}

export function EditorHeader({ pageName, isPublished, publicUrl }: EditorHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="font-serif text-2xl font-bold text-primary sm:text-3xl">{pageName}</h1>
        <Badge
          variant="outline"
          className={cn("h-auto", isPublished ? "border-primary/20 bg-primary/5 text-primary" : "bg-card text-muted-foreground")}
        >
          {isPublished ? "Đã xuất bản" : "Bản nháp"}
        </Badge>
      </div>
      {isPublished && (
        <Link
          href={publicUrl}
          target="_blank"
          rel="noopener"
          className={buttonVariants({ variant: "outline", size: "lg", className: "bg-card" })}
        >
          Xem trang trên website
          <ExternalLink className="size-4" aria-hidden />
        </Link>
      )}
    </header>
  );
}
