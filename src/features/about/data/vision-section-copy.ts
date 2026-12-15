export const visionSectionCopy = {
  valuesBadge: "Hệ giá trị cốt lõi",
  valuesTitle: "5 Giá Trị Định Hình Mọi Hoạt Động Của Diễn Đàn",
  valuesCaption: "Chuẩn mực văn hóa & hành động",
  valueCardNote: "Chuẩn mực HEF",
  visionDescription: "Khẳng định vị thế Diễn đàn là trung tâm tri thức, đối thoại chính sách và thẩm định mô hình thực hành kinh tế di sản hàng đầu, kết nối chặt chẽ giữa Việt Nam và mạng lưới bảo tồn quốc tế.",
  missionDescription: "Biến tài nguyên di sản thành động lực tăng trưởng bao trùm, đảm bảo sự cân bằng hài hòa giữa bảo tồn di tích cổ và sinh kế phồn vinh cho cộng đồng người dân bản địa.",
};

export function coreValueLabel(badge: string | undefined, index: number) {
  return badge !== undefined && badge !== "GIÁ TRỊ CỐT LÕI"
    ? badge
    : `${String(index + 1).padStart(2, "0")}. GIÁ TRỊ`;
}
