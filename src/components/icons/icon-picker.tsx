"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronDown, icons, Search, Shapes, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HefIcon } from "./hef-icon";

const suggestedIcons: Partial<Record<keyof typeof icons, string>> = {
  Award: "Giải thưởng", Trophy: "Cúp", Medal: "Huy chương", Star: "Ngôi sao",
  Sparkles: "Tỏa sáng", Landmark: "Di tích", Building: "Tòa nhà", Library: "Thư viện",
  BookOpen: "Sách mở", Newspaper: "Tin tức", FileText: "Tài liệu", FolderOpen: "Thư mục",
  GraduationCap: "Giáo dục", Lightbulb: "Ý tưởng", Cpu: "Công nghệ", Microscope: "Nghiên cứu",
  Users: "Cộng đồng", UserRound: "Cá nhân", Handshake: "Hợp tác", HeartHandshake: "Đồng hành",
  Network: "Kết nối", MessagesSquare: "Thảo luận", MessageSquare: "Đối thoại", Mic: "Diễn giả",
  Calendar: "Lịch", Clock: "Thời gian", CalendarDays: "Lịch sự kiện", MapPin: "Địa điểm",
  Compass: "Khám phá", Globe: "Quốc tế", Map: "Bản đồ", Mountain: "Núi", Leaf: "Môi trường",
  Sprout: "Phát triển xanh", TreePine: "Cây xanh", Shield: "Bảo vệ", ShieldCheck: "Bảo tồn",
  TrendingUp: "Tăng trưởng", ChartColumn: "Số liệu", Layers: "Các lớp", CircleCheck: "Hoàn thành",
  Camera: "Máy ảnh", Image: "Hình ảnh", Play: "Phát video", Download: "Tải xuống",
  Mail: "Email", Phone: "Điện thoại", Send: "Gửi", ArrowRight: "Mũi tên sang phải", Link: "Liên kết",
};

const allNames = Object.keys(icons) as (keyof typeof icons)[];
const suggestedNames = Object.keys(suggestedIcons) as (keyof typeof icons)[];

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d");
}

function iconLabel(name: keyof typeof icons) {
  return suggestedIcons[name] ?? name.replace(/([a-z])([A-Z])/g, "$1 $2");
}

export function IconPicker({ value, onChange, label = "Biểu tượng" }: {
  value?: string;
  onChange: (name: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(60);
  const [showAll, setShowAll] = useState(false);
  const term = normalize(query.trim());
  const matches = term
    ? allNames.filter((name) => normalize(`${iconLabel(name)} ${name}`).includes(term))
    : showAll ? allNames : suggestedNames;
  const selection = value ? iconLabel(value as keyof typeof icons) : "Chưa chọn · dùng mặc định";

  function choose(name: string) {
    onChange(name);
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => {
      setOpen(next);
      if (next) {
        setQuery("");
        setShown(60);
        setShowAll(false);
      }
    }}>
      <Dialog.Trigger
        type="button"
        className="group flex min-h-14 w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-input bg-background px-3 py-2 text-left transition-colors hover:border-primary/60 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        aria-label={`Chọn ${label.toLowerCase()}`}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          {value ? <HefIcon name={value} size="sm" aria-hidden /> : <Shapes className="size-4" aria-hidden />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-foreground">{label}</span>
          <span className="block truncate text-xs text-muted-foreground">{selection}</span>
        </span>
        <span className="hidden text-xs font-medium text-primary sm:block">{value ? "Đổi" : "Chọn"}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-foreground/45" />
        <Dialog.Popup className="hef-admin-scope fixed inset-x-3 top-1/2 z-[71] mx-auto max-h-[85dvh] max-w-xl -translate-y-1/2 overflow-auto rounded-xl border border-border bg-card p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Dialog.Title className="font-semibold text-primary">Chọn {label.toLowerCase()}</Dialog.Title>
            <Dialog.Close className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label="Đóng">
              <X aria-hidden />
            </Dialog.Close>
          </div>
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" aria-hidden />
            <Input className="pl-9" placeholder="Tìm, ví dụ lịch, địa điểm, giải thưởng" aria-label="Tìm biểu tượng" value={query} onChange={(event) => {
              setQuery(event.target.value);
              setShown(60);
            }} />
          </label>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {matches.slice(0, shown).map((name) => (
              <Button key={name} type="button" variant={value === name ? "secondary" : "outline"} aria-pressed={value === name} onClick={() => choose(name)} className="h-auto min-w-0 flex-col gap-1 whitespace-normal px-1 py-2 text-center text-xs">
                <HefIcon name={name} aria-hidden />
                {iconLabel(name)}
              </Button>
            ))}
          </div>
          {matches.length === 0 && <p className="py-3 text-sm text-muted-foreground">Không tìm thấy biểu tượng.</p>}
          <div className="mt-3 flex flex-wrap justify-between gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => choose("")}>Dùng mặc định</Button>
            {!term && !showAll && <Button type="button" variant="outline" size="sm" onClick={() => setShowAll(true)}>Tất cả biểu tượng</Button>}
            {matches.length > shown && <Button type="button" variant="outline" size="sm" onClick={() => setShown((count) => count + 60)}>Xem thêm</Button>}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
