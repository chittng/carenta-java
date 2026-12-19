export type Account = {
  id: number;
  admin: boolean;
  locked: boolean;
  name: string;
  email: string;
  city: string | null;
  avatarUrl: string | null;
  bio: string | null;
  phone: string | null;
};
export type Profile = {
  year: number | null;
  vehicleType: string | null;
  seats: number | null;
  transmission: string | null;
  fuel: string | null;
  city: string | null;
  pickupArea: string | null;
  description: string | null;
  rentalTerms: string | null;
  coverImageUrl: string | null;
  photoUrls: string[];
};
export type Car = {
  id: number;
  ownerId: number | null;
  brand: string;
  model: string;
  pricePerDay: number;
  profile: Profile;
  listed: boolean;
  moderation: "PENDING" | "APPROVED" | "HIDDEN";
  licensePlate: string | null;
  amenities: string[];
  reviewCount: number;
  averageRating: number | null;
};
export function listingStatus(car: Car) {
  if (car.moderation === "PENDING") return "Chờ duyệt";
  if (car.moderation === "HIDDEN") return "Quản trị viên đã ẩn";
  return car.listed ? "Đang đăng" : "Chủ xe đã ẩn";
}
export const states = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
  IN_PROGRESS: "Đang thuê",
  RETURNED: "Đã trả xe",
  COMPLETED: "Hoàn thành",
};
export type Booking = {
  id: number;
  carId: number;
  carBrand: string;
  carModel: string;
  renterId: number;
  renterName: string;
  status: keyof typeof states;
  rentalDays: number;
  pricePerDay: number;
  totalPrice: number;
  pickupAt: string;
  returnAt: string;
  note: string | null;
  cancelledBy: number | null;
  cancelledByAdmin: boolean;
  ownerName: string;
  startedAt: string | null;
  returnedAt: string | null;
  completedAt: string | null;
};
export type Bill = {
  total: number;
  deposit: number;
  paid: number;
  refunded: number;
  due: number;
  transactions: {
    id: number;
    bookingId: number;
    kind: "PAYMENT" | "DEPOSIT" | "REFUND";
    amount: number;
    createdAt: string;
  }[];
};
export type Reviews = {
  total: number;
  averageRating: number | null;
  items: {
    id: number;
    carId: number;
    ownerId: number;
    renterName: string;
    carName: string;
    carRating: number;
    ownerRating: number;
    comment: string | null;
    createdAt: string;
  }[];
};
const formatter = new Intl.NumberFormat("vi-VN");
export const money = (amount: number) => formatter.format(amount) + "₫";
export const title = (car: Pick<Car, "brand" | "model">) => car.brand + " " + car.model;
export const place = (p: Profile) => [p.pickupArea, p.city].filter(Boolean).join(", ");
export const time = (s: string) => Date.parse(s + "+07:00");
export const vnNow = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16);
export const date = (s: string) => s.slice(0, 10).split("-").reverse().join("/");
export const stamp = (s: string) => s.slice(11, 16) + " · " + date(s);
export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .replace(/[^a-z0-9]/g, "");
export function destination(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^\/(kham-pha|xe|don-thue|tai-khoan|yeu-thich|da-xem|admin)?([/?]|$)/.test(value) ||
    value.startsWith("//") ||
    value.includes("\\") ||
    Array.from(value).some((ch) => ch.charCodeAt(0) < 32)
  )
    return "/kham-pha";
  return value;
}
