import type { EbookEdition } from "../../../shared/ebook.js";
import { Model, type Doc } from "../db/model.js";

export const Lead = new Model<LeadDoc>({
  table: "leads",
  fields: {
    name: { kind: "text" },
    phone: { kind: "text" },
    email: { kind: "text" },
    birthDate: { kind: "text" },
    message: { kind: "text" },
    source: { kind: "text" },
    sourceLabel: { kind: "text" },
    payload: { kind: "json" },
    status: { kind: "text" },
    assignedTo: { kind: "uuid" },
    note: { kind: "text" },
    notification: { kind: "json" },
  },
});

export const Order = new Model<OrderDoc>({
  table: "orders",
  fields: {
    code: { kind: "text" },
    viewToken: { kind: "text" },
    memberId: { kind: "uuid" },
    customerName: { kind: "text" },
    customerPhone: { kind: "text" },
    customerEmail: { kind: "text" },
    serviceSlug: { kind: "text" },
    serviceName: { kind: "text" },
    amount: { kind: "int" },
    method: { kind: "text" },
    status: { kind: "text" },
    proofImage: { kind: "text" },
    paidAt: { kind: "date" },
    adminNote: { kind: "text" },
    entitlementGrantedAt: { kind: "date" },
  },
});

export const Entitlement = new Model<EntitlementDoc>({
  table: "entitlements",
  fields: {
    memberId: { kind: "uuid" },
    type: { kind: "text" },
    orderId: { kind: "uuid" },
    grantedAt: { kind: "date" },
    expiresAt: { kind: "date" },
    active: { kind: "bool" },
    grantedBy: { kind: "uuid" },
    note: { kind: "text" },
  },
});

export const MediaAsset = new Model<MediaAssetDoc>({
  table: "media_assets",
  fields: {
    filename: { kind: "text" },
    url: { kind: "text" },
    mime: { kind: "text" },
    size: { kind: "int" },
    width: { kind: "int" },
    height: { kind: "int" },
    alt: { kind: "text" },
    folder: { kind: "text" },
    variants: { kind: "json" },
    refCount: { kind: "int" },
    uploadedBy: { kind: "uuid" },
  },
});

export const NotificationLog = new Model({
  table: "notification_logs",
  fields: {
    channel: { kind: "text" },
    target: { kind: "text" },
    subject: { kind: "text" },
    payload: { kind: "json" },
    status: { kind: "text" },
    error: { kind: "text" },
    relatedLeadId: { kind: "uuid" },
    relatedOrderId: { kind: "uuid" },
  },
});

export const EbookCode = new Model<EbookCodeDoc>({
  table: "ebook_codes",
  fields: {
    code: { kind: "text" },
    suffix: { kind: "text" },
    plan: { kind: "text" },
    edition: { kind: "text" },
    quota: { kind: "int" },
    used: { kind: "int" },
    status: { kind: "text" },
    holderName: { kind: "text" },
    holderContact: { kind: "text" },
    note: { kind: "text" },
    batchId: { kind: "text" },
    expiresAt: { kind: "date" },
    lastUsedAt: { kind: "date" },
    createdBy: { kind: "uuid" },
    courseSlug: { kind: "text" },
  },
});

export const EbookExport = new Model<EbookExportDoc>({
  table: "ebook_exports",
  fields: {
    codeId: { kind: "uuid" },
    edition: { kind: "text" },
    customerName: { kind: "text" },
    birthDate: { kind: "text" },
    ip: { kind: "text" },
    customerId: { kind: "uuid" },
    customerPhone: { kind: "text" },
    reportId: { kind: "uuid" },
    status: { kind: "text" },
    error: { kind: "text" },
    downloadToken: { kind: "text" },
    downloadExpiresAt: { kind: "date" },
  },
});

export const CourseLesson = new Model<CourseLessonDoc>({
  table: "course_lessons",
  fields: {
    courseSlug: { kind: "text" },
    section: { kind: "text" },
    title: { kind: "text" },
    description: { kind: "text" },
    kind: { kind: "text" },
    videoFile: { kind: "text" },
    videoUrl: { kind: "text" },
    durationSeconds: { kind: "int" },
    startSeconds: { kind: "int" },
    endSeconds: { kind: "int" },
    isPreview: { kind: "bool" },
    order: { kind: "int" },
    status: { kind: "text" },
  },
});

/** Lời giảng chép từ video, khoá theo nguồn (`file:<tên file>` hoặc `youtube:<mã video>`) để tách lại không phải chép lại. */
export const CourseTranscript = new Model<CourseTranscriptDoc>({
  table: "course_transcripts",
  fields: {
    sourceKey: { kind: "text" },
    provider: { kind: "text" },
    segments: { kind: "json" },
    durationSeconds: { kind: "int" },
  },
});

export const Customer = new Model<CustomerDoc>({
  table: "customers",
  fields: {
    name: { kind: "text" },
    nameKey: { kind: "text" },
    nameSearch: { kind: "text" },
    birthDate: { kind: "text" },
    birthMonth: { kind: "int" },
    birthDay: { kind: "int" },
    phone: { kind: "text" },
    phoneKey: { kind: "text" },
    source: { kind: "text" },
    codeId: { kind: "uuid" },
  },
});

export const AuditLog = new Model<AuditLogDoc>({
  table: "audit_logs",
  fields: {
    actorId: { kind: "uuid" },
    actorEmail: { kind: "text" },
    action: { kind: "text" },
    collectionName: { kind: "text" },
    documentId: { kind: "text" },
    diff: { kind: "json" },
  },
});

export type NotificationState = {
  resend: "pending" | "sent" | "failed" | "skipped";
  telegram: "pending" | "sent" | "failed" | "skipped";
  attempts: number;
  lastError: string;
  lastAttemptAt: Date | null;
};

export type LeadDoc = Doc & {
  name: string;
  phone: string;
  email: string;
  birthDate: string;
  message: string;
  source: string;
  sourceLabel: string;
  payload: Record<string, unknown>;
  status: "new" | "contacted" | "won" | "lost";
  assignedTo: string | null;
  note: string;
  notification: Partial<NotificationState>;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderDoc = Doc & {
  code: string;
  viewToken: string;
  memberId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceSlug: string;
  serviceName: string;
  amount: number;
  method: "bank_transfer" | "vietqr";
  status: "pending" | "paid" | "cancelled" | "expired";
  proofImage: string;
  paidAt: Date | null;
  adminNote: string;
  entitlementGrantedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type EntitlementDoc = Doc & {
  memberId: string;
  type: "vip-numerology" | "lifetime";
  orderId: string | null;
  grantedAt: Date | null;
  expiresAt: Date | null;
  active: boolean;
  grantedBy: string | null;
  note: string;
  createdAt: Date;
  updatedAt: Date;
};

export type MediaAssetDoc = Doc & {
  filename: string;
  url: string;
  mime: string;
  size: number;
  width: number;
  height: number;
  alt: string;
  folder: string;
  variants: { label?: string; url?: string; width?: number }[];
  refCount: number;
  uploadedBy: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type AuditLogDoc = Doc & {
  actorId: string | null;
  actorEmail: string;
  action: string;
  collectionName: string;
  documentId: string;
  diff: Record<string, unknown>;
  createdAt: Date;
};

export type EbookCodeDoc = Doc & {
  code: string;
  /** Đuôi mã do quản trị tự đặt (rỗng = 8 ký tự ngẫu nhiên); `code` = tiền tố + đuôi. */
  suffix: string;
  plan: string;
  edition: EbookEdition;
  quota: number;
  used: number;
  status: "active" | "disabled";
  holderName: string;
  holderContact: string;
  note: string;
  batchId: string;
  expiresAt: Date | null;
  lastUsedAt: Date | null;
  createdBy: string | null;
  /** Khóa học mà mã khóa học (gói `khoahoc`) mở; rỗng với các loại mã khác. */
  courseSlug: string;
  createdAt: Date;
  updatedAt: Date;
};

export type EbookExportDoc = Doc & {
  codeId: string;
  edition: EbookEdition;
  customerName: string;
  birthDate: string;
  ip: string;
  customerId: string | null;
  customerPhone: string;
  reportId: string | null;
  /** `success` chỉ khi file PDF đã được tạo xong; `failed` khi lỗi tạo file (lượt đã hoàn lại). */
  status: "success" | "failed";
  error: string;
  /** Đường dẫn tải không cần đăng nhập (`/ebook/tai/<token>`); PDF được tạo lại khi tải, không lưu file. */
  downloadToken: string;
  downloadExpiresAt: Date | null;
  createdAt: Date;
};

export type CourseLessonDoc = Doc & {
  courseSlug: string;
  /** Phần của khóa (VD: "Video 1"), các bài cùng phần hiển thị thành một nhóm. */
  section: string;
  title: string;
  description: string;
  /** `lecture` = bài giảng; `discussion` = phần thảo luận tương tác. */
  kind: "lecture" | "discussion";
  /** Tên file trong thư mục video riêng (không public), trả qua `/api/khoa-hoc/video/:id` sau khi kiểm tra mã. */
  videoFile: string;
  /** Link YouTube / Vimeo / Bunny hoặc file .mp4 ngoài, dùng khi không tải file lên máy chủ. */
  videoUrl: string;
  durationSeconds: number;
  /** File tải lên chỉ phát khoảng [startSeconds, endSeconds) (giây; endSeconds 0 = tới hết). Nhiều bài dùng chung một file. */
  startSeconds: number;
  endSeconds: number;
  /** Bài học thử: xem được không cần mã. */
  isPreview: boolean;
  order: number;
  status: "published" | "draft";
  createdAt: Date;
  updatedAt: Date;
};

export type CustomerDoc = Doc & {
  name: string;
  nameKey: string;
  nameSearch: string;
  /** YYYY-MM-DD */
  birthDate: string;
  birthMonth: number;
  birthDay: number;
  /** Chuỗi, giữ số 0 đầu và mã quốc gia. */
  phone: string;
  phoneKey: string;
  source: "lookup" | "ebook";
  /** Mã ebook (tài khoản) thực hiện lần đầu. */
  codeId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TranscriptSegment = { start: number; end: number; text: string };

export type CourseTranscriptDoc = Doc & {
  sourceKey: string;
  /** `openai` (Whisper) hoặc `youtube` (phụ đề tự động). */
  provider: string;
  segments: TranscriptSegment[];
  durationSeconds: number;
  createdAt: Date;
  updatedAt: Date;
};
