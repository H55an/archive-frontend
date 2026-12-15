export type PrimaryCategory =
  | "children"
  | "religious_intellectual"
  | "humanitarian"
  | "women"
  | "freedoms_media"
  | "economic";

export type Governorate =
  | "تعز"
  | "صنعاء"
  | "الحديدة"
  | "مأرب"
  | "إب"
  | "حجة";

export type VerificationLevel =
  | "field_documentation"
  | "un_report"
  | "rights_organization"
  | "media";

export type WorkflowStatus =
  | "draft"
  | "pending_review"
  | "needs_revision"
  | "ready_to_publish"
  | "published";

export type StaffRole = "data_entry" | "reviewer" | "publisher";

export type ActorRole = StaffRole | "public_reporter";

export type ViolationSource = "internal" | "public_report";

export type EvidenceType = "image" | "video" | "document" | "link";

export interface EvidenceItem {
  id: string;
  title: string;
  type: EvidenceType;
  url: string;
  description?: string;
  isSensitive: boolean;
}

export interface ViolationCategories {
  primary: PrimaryCategory;
  /** تصنيفات رئيسية إضافية اختيارية عند تداخل الانتهاك مع أكثر من فئة */
  secondary: PrimaryCategory[];
  /** تصنيفات فرعية متعددة الاختيار */
  subcategories: string[];
}

export interface ViolationLocation {
  governorate: Governorate;
  district: string;
  village: string;
  lat: number;
  lng: number;
}

export interface ViolationImpact {
  killed: number;
  injured: number;
  detained: number;
  facilitiesDamaged: number;
}

export interface InternalNote {
  id: string;
  authorRole: StaffRole;
  authorName: string;
  content: string;
  createdAt: string;
}

export type AuditAction =
  | "created"
  | "public_submitted"
  | "updated"
  | "submitted_for_review"
  | "returned_for_revision"
  | "approved_for_publish"
  | "published"
  | "temporarily_unpublished"
  | "evidence_sensitivity_updated";

export interface AuditLogEntry {
  id: string;
  action: AuditAction;
  actorRole: ActorRole;
  actorName: string;
  fromStatus?: WorkflowStatus;
  toStatus?: WorkflowStatus;
  note?: string;
  timestamp: string;
}

export interface Violation {
  id: string;
  title: string;
  summary: string;
  details: string;
  categories: ViolationCategories;
  location: ViolationLocation;
  incidentDate: string;
  documentedDate: string;
  impact: ViolationImpact;
  evidence: EvidenceItem[];
  verificationLevel: VerificationLevel;
  workflowStatus: WorkflowStatus;
  source: ViolationSource;
  internalNotes: InternalNote[];
  auditLog: AuditLogEntry[];
}

/**
 * نسخة آمنة مخصصة للبوابة العامة: تُجرّد السجل تماماً من الملاحظات الداخلية وسجل التدقيق
 */
export type PublicViolation = Omit<Violation, "internalNotes" | "auditLog">;

export interface PublicStats {
  totalViolations: number;
  impact: ViolationImpact;
  byCategory: Record<PrimaryCategory, number>;
}

export interface ViolationFilters {
  publicOnly?: boolean;
  search?: string;
  category?: PrimaryCategory;
  governorate?: Governorate;
  year?: number;
  verificationLevel?: VerificationLevel;
  statuses?: WorkflowStatus[];
}

export interface RoleActor {
  role: StaffRole;
  name: string;
}

export type WorkflowAction =
  | "submit_for_review"
  | "return_for_revision"
  | "approve_for_publish"
  | "publish"
  | "temporary_unpublish";

export interface WorkflowTransitionPayload {
  verificationLevel?: VerificationLevel;
  internalNote?: string;
  reason?: string;
}

export interface CreateViolationInput {
  title: string;
  summary: string;
  details: string;
  categories: ViolationCategories;
  location: ViolationLocation;
  incidentDate: string;
  documentedDate?: string;
  impact: ViolationImpact;
  evidence: EvidenceItem[];
  verificationLevel: VerificationLevel;
  initialStatus?: "draft" | "pending_review";
  initialNote?: string;
}

export interface UpdateViolationInput {
  title?: string;
  summary?: string;
  details?: string;
  categories?: ViolationCategories;
  location?: ViolationLocation;
  incidentDate?: string;
  documentedDate?: string;
  impact?: ViolationImpact;
  evidence?: EvidenceItem[];
  verificationLevel?: VerificationLevel;
  internalNote?: string;
}

export interface PublicReportInput {
  title: string;
  summary: string;
  details: string;
  primaryCategory: PrimaryCategory;
  subcategories: string[];
  governorate: Governorate;
  district: string;
  village: string;
  incidentDate: string;
  impact?: Partial<ViolationImpact>;
  evidenceTitle?: string;
  evidenceUrl?: string;
  evidenceType?: EvidenceType;
  evidenceIsSensitive?: boolean;
  reporterContactOptional?: string;
}
