import { GOVERNORATE_COORDINATES } from "@/constants/taxonomy";
import { MOCK_VIOLATIONS } from "@/data/mockViolations";
import type {
  AuditAction,
  AuditLogEntry,
  CreateViolationInput,
  EvidenceItem,
  InternalNote,
  PrimaryCategory,
  PublicReportInput,
  PublicStats,
  PublicViolation,
  RoleActor,
  UpdateViolationInput,
  Violation,
  ViolationFilters,
  WorkflowAction,
  WorkflowStatus,
  WorkflowTransitionPayload,
} from "@/types/violation";

const STORAGE_KEY = "archive_violations_v1";
const UPDATE_EVENT = "archive:violations-updated";

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function notifyChange(): void {
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    try {
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {
      // Safe fallback in minimal non-DOM test environments
    }
  }
}

function readAllFromStorage(): Violation[] {
  const storage = getStorage();
  if (!storage) {
    return deepClone(MOCK_VIOLATIONS);
  }

  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = deepClone(MOCK_VIOLATIONS);
    storage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(raw) as Violation[];
    if (!Array.isArray(parsed)) {
      const initial = deepClone(MOCK_VIOLATIONS);
      storage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    const initial = deepClone(MOCK_VIOLATIONS);
    storage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
}

function writeAllToStorage(records: Violation[]): void {
  const storage = getStorage();
  if (storage) {
    storage.setItem(STORAGE_KEY, JSON.stringify(records));
  }
  notifyChange();
}

function toPublicViolation(violation: Violation): PublicViolation {
  const { internalNotes: _notes, auditLog: _audit, ...publicFields } = violation;
  void _notes;
  void _audit;
  return deepClone(publicFields);
}

function generateNextViolationId(existing: Violation[]): string {
  const year = 2026;
  const maxNum = existing.reduce((max, item) => {
    const match = item.id.match(/^VIO-\d{4}-(\d+)$/);
    if (!match) return max;
    const num = Number(match[1]);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  const next = String(maxNum + 1).padStart(3, "0");
  return `VIO-${year}-${next}`;
}

function makeUniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function normalizeCategories(
  primary: PrimaryCategory,
  secondary: PrimaryCategory[] = []
): PrimaryCategory[] {
  return Array.from(new Set(secondary.filter((cat) => cat !== primary)));
}

function sortNewestFirst(records: Violation[]): Violation[] {
  return [...records].sort((a, b) => {
    const dateCompare = b.incidentDate.localeCompare(a.incidentDate);
    if (dateCompare !== 0) return dateCompare;
    const docCompare = b.documentedDate.localeCompare(a.documentedDate);
    if (docCompare !== 0) return docCompare;
    return b.id.localeCompare(a.id);
  });
}

function matchesFilters(record: Violation, filters?: ViolationFilters): boolean {
  if (!filters) return true;

  if (filters.publicOnly && record.workflowStatus !== "published") {
    return false;
  }

  if (
    filters.statuses &&
    filters.statuses.length > 0 &&
    !filters.statuses.includes(record.workflowStatus)
  ) {
    return false;
  }

  if (filters.category) {
    const inPrimary = record.categories.primary === filters.category;
    const inSecondary = record.categories.secondary.includes(filters.category);
    if (!inPrimary && !inSecondary) return false;
  }

  if (filters.governorate && record.location.governorate !== filters.governorate) {
    return false;
  }

  if (filters.year) {
    const recordYear = Number(record.incidentDate.slice(0, 4));
    if (recordYear !== filters.year) return false;
  }

  if (
    filters.verificationLevel &&
    record.verificationLevel !== filters.verificationLevel
  ) {
    return false;
  }

  if (filters.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
    const haystack = [
      record.id,
      record.title,
      record.summary,
      record.details,
      record.location.governorate,
      record.location.district,
      record.location.village,
      ...record.categories.subcategories,
    ]
      .join(" ")
      .toLowerCase();

    if (!haystack.includes(q)) return false;
  }

  return true;
}

/**
 * الاشتراك في تحديثات السجلات داخل المتصفح (بما في ذلك إعادة الضبط أو التعديل من نافذة أخرى)
 */
export function subscribeViolationsChange(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      listener();
    }
  };

  window.addEventListener(UPDATE_EVENT, listener);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(UPDATE_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

/**
 * Future FastAPI endpoint: GET /api/v1/violations
 */
export async function listViolations(
  filters?: ViolationFilters
): Promise<Violation[]> {
  const all = readAllFromStorage();
  const filtered = all.filter((record) => matchesFilters(record, filters));
  return deepClone(sortNewestFirst(filtered));
}

/**
 * Future FastAPI endpoint: GET /api/v1/public/violations
 * ترجع السجلات المنشورة فقط ومجرّدة تماماً من الملاحظات الداخلية وسجل التدقيق
 */
export async function listPublicViolations(
  filters?: Omit<ViolationFilters, "publicOnly" | "statuses">
): Promise<PublicViolation[]> {
  const records = await listViolations({ ...filters, publicOnly: true });
  return records.map(toPublicViolation);
}

/**
 * Future FastAPI endpoint: GET /api/v1/violations/{id} (Admin / Authenticated)
 */
export async function getViolationById(id: string): Promise<Violation | null> {
  const all = readAllFromStorage();
  const found = all.find((item) => item.id === id);
  return found ? deepClone(found) : null;
}

/**
 * Future FastAPI endpoint: GET /api/v1/public/violations/{id}
 * تعيد null للسجلات غير المنشورة، وتجرّد السجل المنشور من internalNotes وauditLog
 */
export async function getPublicViolationById(
  id: string
): Promise<PublicViolation | null> {
  const all = readAllFromStorage();
  const found = all.find(
    (item) => item.id === id && item.workflowStatus === "published"
  );
  return found ? toPublicViolation(found) : null;
}

/**
 * Future FastAPI endpoint: GET /api/v1/public/stats
 * تحسب العدادات تلقائياً من السجلات المنشورة فقط:
 * - السجل متعدد التصنيفات يُحتسب في عداد كل تصنيف مرتبط به على حدة
 * - ويُحتسب مرة واحدة فقط في العداد الإجمالي للانتهاكات والأضرار دون ازدواجية عدّ
 */
export async function getPublishedStats(): Promise<PublicStats> {
  const published = readAllFromStorage().filter(
    (item) => item.workflowStatus === "published"
  );

  const byCategory: Record<PrimaryCategory, number> = {
    children: 0,
    religious_intellectual: 0,
    humanitarian: 0,
    women: 0,
    freedoms_media: 0,
    economic: 0,
  };

  const impact = {
    killed: 0,
    injured: 0,
    detained: 0,
    facilitiesDamaged: 0,
  };

  for (const record of published) {
    // Count record impact strictly ONCE
    impact.killed += record.impact.killed;
    impact.injured += record.impact.injured;
    impact.detained += record.impact.detained;
    impact.facilitiesDamaged += record.impact.facilitiesDamaged;

    // Count unique categories associated with this record
    const uniqueCats = new Set<PrimaryCategory>([
      record.categories.primary,
      ...(record.categories.secondary ?? []),
    ]);
    for (const cat of uniqueCats) {
      if (cat in byCategory) {
        byCategory[cat] += 1;
      }
    }
  }

  return {
    totalViolations: published.length,
    impact,
    byCategory,
  };
}

/**
 * Future FastAPI endpoint: POST /api/v1/public/reports
 * يحفظ البلاغ العام مباشرة في قائمة المراجعة (pending_review) بعلامة مسودة خارجية (source: 'public_report')
 */
export async function submitPublicReport(
  input: PublicReportInput
): Promise<Violation> {
  const all = readAllFromStorage();
  const id = generateNextViolationId(all);
  const nowIso = new Date().toISOString();
  const defaultCoords = GOVERNORATE_COORDINATES[input.governorate];

  const evidence: EvidenceItem[] = [];
  if (input.evidenceTitle && input.evidenceTitle.trim()) {
    evidence.push({
      id: makeUniqueId("EVD"),
      title: input.evidenceTitle.trim(),
      type: input.evidenceType ?? "document",
      url: input.evidenceUrl?.trim() || "/evidence/un-report-excerpt.svg",
      description: "مرفق مرسل عبر نموذج الإبلاغ العام ويخضع لتدقيق المحقق.",
      isSensitive: Boolean(input.evidenceIsSensitive),
    });
  }

  const created: Violation = {
    id,
    title: input.title.trim(),
    summary: input.summary.trim(),
    details: input.details.trim(),
    categories: {
      primary: input.primaryCategory,
      secondary: [],
      subcategories: [...input.subcategories],
    },
    location: {
      governorate: input.governorate,
      district: input.district.trim(),
      village: input.village.trim() || "غير محدد",
      lat: defaultCoords.lat,
      lng: defaultCoords.lng,
    },
    incidentDate: input.incidentDate,
    documentedDate: todayIsoDate(),
    impact: {
      killed: Math.max(0, input.impact?.killed ?? 0),
      injured: Math.max(0, input.impact?.injured ?? 0),
      detained: Math.max(0, input.impact?.detained ?? 0),
      facilitiesDamaged: Math.max(0, input.impact?.facilitiesDamaged ?? 0),
    },
    evidence,
    verificationLevel: "media",
    workflowStatus: "pending_review",
    source: "public_report",
    internalNotes: [],
    auditLog: [
      {
        id: makeUniqueId("AUD"),
        action: "public_submitted",
        actorRole: "public_reporter",
        actorName: "مُبلّغ عبر البوابة العامة",
        toStatus: "pending_review",
        note: "بلاغ عام محفوظ مباشرة في قائمة المراجعة كمسودة خارجية.",
        timestamp: nowIso,
      },
    ],
  };

  writeAllToStorage([created, ...all]);
  return deepClone(created);
}

/**
 * Future FastAPI endpoint: POST /api/v1/violations
 */
export async function createViolation(
  input: CreateViolationInput,
  actor: RoleActor
): Promise<Violation> {
  if (actor.role !== "data_entry") {
    throw new Error("إنشاء السجلات الجديدة مقتصر على دور مُدخِل البيانات فقط.");
  }

  const all = readAllFromStorage();
  const id = generateNextViolationId(all);
  const nowIso = new Date().toISOString();
  const targetStatus: WorkflowStatus =
    input.initialStatus === "pending_review" ? "pending_review" : "draft";

  const internalNotes: InternalNote[] = [];
  if (input.initialNote && input.initialNote.trim()) {
    internalNotes.push({
      id: makeUniqueId("NOTE"),
      authorRole: actor.role,
      authorName: actor.name,
      content: input.initialNote.trim(),
      createdAt: nowIso,
    });
  }

  const auditLog: AuditLogEntry[] = [
    {
      id: makeUniqueId("AUD"),
      action: "created",
      actorRole: actor.role,
      actorName: actor.name,
      toStatus: "draft",
      timestamp: nowIso,
    },
  ];

  if (targetStatus === "pending_review") {
    auditLog.push({
      id: makeUniqueId("AUD"),
      action: "submitted_for_review",
      actorRole: actor.role,
      actorName: actor.name,
      fromStatus: "draft",
      toStatus: "pending_review",
      note: input.initialNote?.trim() || undefined,
      timestamp: nowIso,
    });
  }

  const created: Violation = {
    id,
    title: input.title.trim(),
    summary: input.summary.trim(),
    details: input.details.trim(),
    categories: {
      primary: input.categories.primary,
      secondary: normalizeCategories(
        input.categories.primary,
        input.categories.secondary
      ),
      subcategories: [...input.categories.subcategories],
    },
    location: { ...input.location },
    incidentDate: input.incidentDate,
    documentedDate: input.documentedDate || todayIsoDate(),
    impact: {
      killed: Math.max(0, input.impact.killed),
      injured: Math.max(0, input.impact.injured),
      detained: Math.max(0, input.impact.detained),
      facilitiesDamaged: Math.max(0, input.impact.facilitiesDamaged),
    },
    evidence: deepClone(input.evidence),
    verificationLevel: input.verificationLevel,
    workflowStatus: targetStatus,
    source: "internal",
    internalNotes,
    auditLog,
  };

  writeAllToStorage([created, ...all]);
  return deepClone(created);
}

/**
 * Future FastAPI endpoint: PATCH /api/v1/violations/{id}
 */
export async function updateViolation(
  id: string,
  patch: UpdateViolationInput,
  actor: RoleActor
): Promise<Violation> {
  if (actor.role !== "data_entry") {
    throw new Error("تعديل محتوى السجل مقتصر على دور مُدخِل البيانات فقط.");
  }

  const all = readAllFromStorage();
  const idx = all.findIndex((item) => item.id === id);
  if (idx === -1) {
    throw new Error("السجل المطلوب غير موجود.");
  }

  const current = all[idx];
  if (
    current.workflowStatus !== "draft" &&
    current.workflowStatus !== "needs_revision"
  ) {
    throw new Error(
      "يمكن لمُدخِل البيانات تعديل المسودات أو السجلات المعادة للتعديل فقط."
    );
  }

  const nowIso = new Date().toISOString();
  const nextCategories = patch.categories
    ? {
        primary: patch.categories.primary,
        secondary: normalizeCategories(
          patch.categories.primary,
          patch.categories.secondary
        ),
        subcategories: [...patch.categories.subcategories],
      }
    : current.categories;

  const nextInternalNotes = [...current.internalNotes];
  if (patch.internalNote && patch.internalNote.trim()) {
    nextInternalNotes.push({
      id: makeUniqueId("NOTE"),
      authorRole: actor.role,
      authorName: actor.name,
      content: patch.internalNote.trim(),
      createdAt: nowIso,
    });
  }

  const updated: Violation = {
    ...current,
    title: patch.title !== undefined ? patch.title.trim() : current.title,
    summary: patch.summary !== undefined ? patch.summary.trim() : current.summary,
    details: patch.details !== undefined ? patch.details.trim() : current.details,
    categories: nextCategories,
    location: patch.location ? { ...patch.location } : current.location,
    incidentDate: patch.incidentDate ?? current.incidentDate,
    documentedDate: patch.documentedDate ?? current.documentedDate,
    impact: patch.impact
      ? {
          killed: Math.max(0, patch.impact.killed),
          injured: Math.max(0, patch.impact.injured),
          detained: Math.max(0, patch.impact.detained),
          facilitiesDamaged: Math.max(0, patch.impact.facilitiesDamaged),
        }
      : current.impact,
    evidence: patch.evidence ? deepClone(patch.evidence) : current.evidence,
    verificationLevel: patch.verificationLevel ?? current.verificationLevel,
    internalNotes: nextInternalNotes,
    auditLog: [
      ...current.auditLog,
      {
        id: makeUniqueId("AUD"),
        action: "updated",
        actorRole: actor.role,
        actorName: actor.name,
        fromStatus: current.workflowStatus,
        toStatus: current.workflowStatus,
        note: patch.internalNote?.trim() || "تحديث بيانات السجل.",
        timestamp: nowIso,
      },
    ],
  };

  all[idx] = updated;
  writeAllToStorage(all);
  return deepClone(updated);
}

/**
 * Future FastAPI endpoint: POST /api/v1/violations/{id}/transitions
 */
export async function transitionWorkflow(
  id: string,
  action: WorkflowAction,
  payload: WorkflowTransitionPayload,
  actor: RoleActor
): Promise<Violation> {
  const all = readAllFromStorage();
  const idx = all.findIndex((item) => item.id === id);
  if (idx === -1) {
    throw new Error("السجل المطلوب غير موجود.");
  }

  const current = all[idx];
  const fromStatus = current.workflowStatus;
  let toStatus: WorkflowStatus;
  let auditAction: AuditAction;

  switch (action) {
    case "submit_for_review": {
      if (actor.role !== "data_entry") {
        throw new Error("إرسال السجل للمراجعة مقتصر على مُدخِل البيانات.");
      }
      if (fromStatus !== "draft" && fromStatus !== "needs_revision") {
        throw new Error(
          "يمكن إرسال المسودات أو السجلات المعادة للتعديل فقط إلى المراجعة."
        );
      }
      toStatus = "pending_review";
      auditAction = "submitted_for_review";
      break;
    }

    case "return_for_revision": {
      if (actor.role !== "reviewer") {
        throw new Error("إعادة السجل للتعديل مقتصرة على المراجع / المحقق.");
      }
      if (fromStatus !== "pending_review") {
        throw new Error("يمكن مراجعة السجلات الموجودة في قائمة قيد المراجعة فقط.");
      }
      if (!payload.internalNote || !payload.internalNote.trim()) {
        throw new Error("يجب كتابة ملاحظة داخلية توضح أسباب الإعادة للتعديل.");
      }
      toStatus = "needs_revision";
      auditAction = "returned_for_revision";
      break;
    }

    case "approve_for_publish": {
      if (actor.role !== "reviewer") {
        throw new Error("اعتماد السجل كجاهز للنشر مقتصر على المراجع / المحقق.");
      }
      if (fromStatus !== "pending_review") {
        throw new Error("يمكن اعتماد السجلات الموجودة في قائمة قيد المراجعة فقط.");
      }
      toStatus = "ready_to_publish";
      auditAction = "approved_for_publish";
      break;
    }

    case "publish": {
      if (actor.role !== "publisher") {
        throw new Error("النشر العام مقتصر على دور الناشر فقط.");
      }
      if (fromStatus !== "ready_to_publish") {
        throw new Error("يمكن نشر السجلات المعتمدة في قائمة (جاهز للنشر) فقط.");
      }
      toStatus = "published";
      auditAction = "published";
      break;
    }

    case "temporary_unpublish": {
      if (actor.role !== "publisher") {
        throw new Error("السحب المؤقت مقتصر على دور الناشر فقط.");
      }
      if (fromStatus !== "published") {
        throw new Error("يمكن سحب السجلات المنشورة حالياً فقط.");
      }
      toStatus = "ready_to_publish";
      auditAction = "temporarily_unpublished";
      break;
    }
  }

  const nowIso = new Date().toISOString();
  const nextInternalNotes = [...current.internalNotes];
  const noteText = payload.internalNote?.trim() || payload.reason?.trim();

  if (payload.internalNote && payload.internalNote.trim()) {
    nextInternalNotes.push({
      id: makeUniqueId("NOTE"),
      authorRole: actor.role,
      authorName: actor.name,
      content: payload.internalNote.trim(),
      createdAt: nowIso,
    });
  }

  const updated: Violation = {
    ...current,
    verificationLevel:
      actor.role === "reviewer" && payload.verificationLevel
        ? payload.verificationLevel
        : current.verificationLevel,
    workflowStatus: toStatus,
    internalNotes: nextInternalNotes,
    auditLog: [
      ...current.auditLog,
      {
        id: makeUniqueId("AUD"),
        action: auditAction,
        actorRole: actor.role,
        actorName: actor.name,
        fromStatus,
        toStatus,
        note: noteText,
        timestamp: nowIso,
      },
    ],
  };

  all[idx] = updated;
  writeAllToStorage(all);
  return deepClone(updated);
}

/**
 * Future FastAPI endpoint: PATCH /api/v1/violations/{id}/evidence/{evidenceId}
 */
export async function toggleEvidenceSensitivity(
  violationId: string,
  evidenceId: string,
  isSensitive: boolean,
  actor: RoleActor
): Promise<Violation> {
  const all = readAllFromStorage();
  const idx = all.findIndex((item) => item.id === violationId);
  if (idx === -1) {
    throw new Error("السجل المطلوب غير موجود.");
  }

  const current = all[idx];
  const allowedByPublisher =
    actor.role === "publisher" &&
    (current.workflowStatus === "ready_to_publish" ||
      current.workflowStatus === "published");
  const allowedByDataEntry =
    actor.role === "data_entry" &&
    (current.workflowStatus === "draft" ||
      current.workflowStatus === "needs_revision");

  if (!allowedByPublisher && !allowedByDataEntry) {
    throw new Error("لا تملك صلاحية تعديل حالة تعتيم الأدلة في هذه المرحلة.");
  }

  const evIdx = current.evidence.findIndex((ev) => ev.id === evidenceId);
  if (evIdx === -1) {
    throw new Error("الدليل المطلوب غير موجود.");
  }

  const nextEvidence = current.evidence.map((ev) =>
    ev.id === evidenceId ? { ...ev, isSensitive } : ev
  );

  const nowIso = new Date().toISOString();
  const targetTitle = current.evidence[evIdx].title;

  const updated: Violation = {
    ...current,
    evidence: nextEvidence,
    auditLog: [
      ...current.auditLog,
      {
        id: makeUniqueId("AUD"),
        action: "evidence_sensitivity_updated",
        actorRole: actor.role,
        actorName: actor.name,
        fromStatus: current.workflowStatus,
        toStatus: current.workflowStatus,
        note: `${isSensitive ? "تفعيل" : "إلغاء"} التعتيم على الدليل: ${targetTitle}`,
        timestamp: nowIso,
      },
    ],
  };

  all[idx] = updated;
  writeAllToStorage(all);
  return deepClone(updated);
}

/**
 * إعادة ضبط بيانات العرض التجريبي في localStorage إلى السجلات العشرة الأصلية
 */
export async function resetDemoData(): Promise<Violation[]> {
  const fresh = deepClone(MOCK_VIOLATIONS);
  writeAllToStorage(fresh);
  return fresh;
}
