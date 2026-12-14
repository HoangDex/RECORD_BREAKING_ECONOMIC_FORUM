"use client";

import { useState } from "react";
import Link from "@/components/ui/app-link";
import { ArrowLeft, Send, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { UiText, TranslatedText, useLanguage } from "@/features/i18n/client";

export function ProjectProposalForm() {
  const language = useLanguage();
  const translateLabel = (text: string) => language?.t(text) ?? text;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [formData, setFormData] = useState({
    orgName: "",
    representative: "",
    email: "",
    phone: "",
    projectName: "",
    category: "Di sản & Nghệ thuật",
    location: "",
    objectives: "",
    economicImpact: "",
    needsCooperation: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.projectName || !formData.orgName || !formData.email) {
      alert("Vui lòng điền đầy đủ các trường thông tin bắt buộc!");
      return;
    }

    const genId = `HEF-PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
    setRequestId(genId);
    setIsSubmitted(true);
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="container mx-auto px-4 sm:px-8 max-w-4xl space-y-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary-text hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <UiText>Quay lại Danh mục Dự án</UiText>
        </Link>

        <div className="space-y-3">
          <Badge className="bg-hef-jade text-primary-foreground">
            <UiText>Cổng Tiếp Nhận Dự Án</UiText>
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-hef-charcoal tracking-tight">
            <UiText>Gửi Đề Xuất Mô Hình & Dự Án Kinh Tế Di Sản</UiText>
          </h1>
          <p className="text-sm sm:text-base text-brand-subtle-text leading-relaxed">
            <TranslatedText>
              Diễn đàn Kinh tế Di sản chào đón các tổ chức, viện nghiên cứu, doanh nghiệp và cộng
              đồng làng nghề gửi hồ sơ sáng kiến để được thẩm định, kết nối nhà đầu tư và tham gia
              chuỗi hoạt động ghi nhận.
            </TranslatedText>
          </p>
        </div>

        {isSubmitted ? (
          <div className="p-8 sm:p-12 bg-card rounded-3xl border border-brand-divider shadow-sm text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-hef-jade/10 text-brand-primary-text flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-hef-charcoal">
              <UiText>Tiếp Nhận Đề Xuất Thành Công!</UiText>
            </h2>
            <div className="inline-block p-3 bg-hef-ivory rounded-xl border border-brand-divider text-sm font-mono text-brand-primary-text">
              <UiText>Mã theo dõi hồ sơ: </UiText>
              <strong>{requestId}</strong>
            </div>
            <p className="text-sm text-brand-subtle-text max-w-md mx-auto leading-relaxed">
              <TranslatedText>
                Ban Thư ký Diễn đàn sẽ đối chiếu điều kiện hợp lệ và liên hệ với Quý đơn vị trong
                vòng 03 ngày làm việc qua email:
              </TranslatedText>{" "}
              <strong>{formData.email}</strong>.
            </p>
            <div className="pt-4">
              <Link href="/projects">
                <Button className="bg-hef-jade text-primary-foreground hover:bg-hef-jade/90">
                  <UiText>Về Trang Danh Mục Dự Án</UiText>
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="p-6 sm:p-10 bg-card rounded-3xl border border-brand-divider shadow-sm space-y-6"
          >
            <div className="space-y-4 pb-6 border-b border-brand-divider">
              <h3 className="text-base font-bold text-hef-charcoal uppercase tracking-wider text-brand-primary-text">
                <UiText>1. Thông tin Chủ thể / Đơn vị thực hiện</UiText>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Tên tổ chức / Đơn vị *</UiText>
                  </label>
                  <Input
                    required
                    placeholder={translateLabel("VD: Trung tâm Bảo tồn Di sản...")}
                    value={formData.orgName}
                    onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                    className="border-brand-divider text-xs h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Người đại diện / Điều phối viên</UiText>
                  </label>
                  <Input
                    placeholder={translateLabel("Họ và tên...")}
                    value={formData.representative}
                    onChange={(e) => setFormData({ ...formData, representative: e.target.value })}
                    className="border-brand-divider text-xs h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Email liên hệ *</UiText>
                  </label>
                  <Input
                    type="email"
                    required
                    placeholder="email@domain.vn"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="border-brand-divider text-xs h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Số điện thoại</UiText>
                  </label>
                  <Input
                    placeholder="09xx xxx xxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="border-brand-divider text-xs h-9"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 pb-6 border-b border-brand-divider">
              <h3 className="text-base font-bold text-hef-charcoal uppercase tracking-wider text-brand-primary-text">
                <UiText>2. Nội dung Mô hình / Dự án Di sản</UiText>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Tên chính thức của dự án *</UiText>
                  </label>
                  <Input
                    required
                    placeholder={translateLabel("VD: Không gian Văn hóa Sáng tạo...")}
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                    className="border-brand-divider text-xs h-9"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Nhóm lĩnh vực</UiText>
                  </label>
                  <select
                    className="w-full text-xs h-9 px-3 rounded-md border border-brand-divider bg-card text-hef-charcoal"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Di sản & Nghệ thuật">
                      <UiText>Di sản & Nghệ thuật</UiText>
                    </option>
                    <option value="Kinh tế & Cộng đồng">
                      <UiText>Kinh tế & Cộng đồng</UiText>
                    </option>
                    <option value="Di sản số">
                      <UiText>Di sản số (AR/VR/3D)</UiText>
                    </option>
                    <option value="Không gian Di sản">
                      <UiText>Không gian Di sản</UiText>
                    </option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Địa bàn triển khai</UiText>
                  </label>
                  <Input
                    placeholder={translateLabel("Tỉnh / Thành phố...")}
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="border-brand-divider text-xs h-9"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Mục tiêu & Giải pháp thực hiện</UiText>
                  </label>
                  <textarea
                    rows={3}
                    placeholder={translateLabel(
                      "Mô tả tóm tắt giải pháp bảo tồn thích ứng và phương thức khai thác giá trị kinh tế..."
                    )}
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    className="w-full text-xs p-3 rounded-md border border-brand-divider bg-card text-hef-charcoal"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-hef-charcoal">
                    <UiText>Tác động kinh tế & cộng đồng (nếu có)</UiText>
                  </label>
                  <Input
                    placeholder={translateLabel(
                      "Doanh thu, số hộ dân thụ hưởng, việc làm tạo mới..."
                    )}
                    value={formData.economicImpact}
                    onChange={(e) => setFormData({ ...formData, economicImpact: e.target.value })}
                    className="border-brand-divider text-xs h-9"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-brand-subtle-text">
              <ShieldCheck className="w-4 h-4 text-brand-primary-text shrink-0" />
              <span>
                <TranslatedText>
                  Tôi cam kết thông tin và dữ liệu minh chứng gửi kèm là chính xác và cho phép Diễn
                  đàn xác minh thực tế.
                </TranslatedText>
              </span>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                size="lg"
                className="bg-hef-jade hover:bg-hef-jade/90 text-primary-foreground w-full sm:w-auto gap-2 font-medium"
              >
                <Send className="w-4 h-4" />
                <UiText>Gửi Hồ Sơ Đề Xuất Dự Án</UiText>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
