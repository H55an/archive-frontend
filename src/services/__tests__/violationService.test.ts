import { beforeEach, describe, expect, it } from "vitest";
import {
  createViolation,
  getPublicViolationById,
  getPublishedStats,
  getViolationById,
  listViolations,
  resetDemoData,
  submitPublicReport,
  toggleEvidenceSensitivity,
  transitionWorkflow,
  updateViolation,
} from "@/services/violationService";
import type { RoleActor } from "@/types/violation";

function createMemoryStorage(): Storage {
  let store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store = new Map<string, string>();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) as string) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

const dataEntryActor: RoleActor = {
  role: "data_entry",
  name: "أحمد السقاف (مُدخِل بيانات)",
};
const reviewerActor: RoleActor = {
  role: "reviewer",
  name: "أروى المنصور (محققة حقوقية)",
};
const publisherActor: RoleActor = {
  role: "publisher",
  name: "خالد العمري (مسؤول النشر)",
};

describe("violationService", () => {
  beforeEach(async () => {
    const memoryStorage = createMemoryStorage();
    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: memoryStorage,
        dispatchEvent: () => true,
      },
      writable: true,
      configurable: true,
    });
    Object.defineProperty(globalThis, "localStorage", {
      value: memoryStorage,
      writable: true,
      configurable: true,
    });
    await resetDemoData();
  });

  it("seeds 10 realistic records with 6 published covering all 6 categories and 4 workflow states", async () => {
    const all = await listViolations();
    expect(all).toHaveLength(10);

    const published = all.filter((v) => v.workflowStatus === "published");
    expect(published).toHaveLength(6);

    const stats = await getPublishedStats();
    expect(stats.byCategory.children).toBeGreaterThanOrEqual(1);
    expect(stats.byCategory.religious_intellectual).toBeGreaterThanOrEqual(1);
    expect(stats.byCategory.humanitarian).toBeGreaterThanOrEqual(1);
    expect(stats.byCategory.women).toBeGreaterThanOrEqual(1);
    expect(stats.byCategory.freedoms_media).toBeGreaterThanOrEqual(1);
    expect(stats.byCategory.economic).toBeGreaterThanOrEqual(1);

    const nonPublishedStatuses = all
      .filter((v) => v.workflowStatus !== "published")
      .map((v) => v.workflowStatus)
      .sort();
    expect(nonPublishedStatuses).toEqual([
      "draft",
      "needs_revision",
      "pending_review",
      "ready_to_publish",
    ]);
  });

  it("calculates published stats without double-counting multi-category records in totals or impact", async () => {
    const stats = await getPublishedStats();

    // 6 published records total, even though VIO-2026-001 and VIO-2026-004 have secondary categories
    expect(stats.totalViolations).toBe(6);

    // Category counts reflect multi-category membership
    expect(stats.byCategory.children).toBe(1);
    expect(stats.byCategory.humanitarian).toBe(2); // 001 (secondary) + 002 (primary)
    expect(stats.byCategory.freedoms_media).toBe(2); // 003 (primary) + 004 (secondary)
    expect(stats.byCategory.women).toBe(1);
    expect(stats.byCategory.religious_intellectual).toBe(1);
    expect(stats.byCategory.economic).toBe(1);

    // Impact sums count each published record strictly once:
    // killed: 0 + 2 + 0 + 0 + 0 + 0 = 2
    // injured: 4 + 5 + 0 + 0 + 0 + 0 = 9
    // detained: 0 + 0 + 2 + 1 + 3 + 2 = 8
    // facilitiesDamaged: 1 + 2 + 1 + 0 + 1 + 2 = 7
    expect(stats.impact).toEqual({
      killed: 2,
      injured: 9,
      detained: 8,
      facilitiesDamaged: 7,
    });
  });

  it("filters public archive by search, primary/secondary category, governorate, year, and verification level", async () => {
    const humanitarian = await listViolations({
      publicOnly: true,
      category: "humanitarian",
    });
    expect(humanitarian.map((v) => v.id).sort()).toEqual([
      "VIO-2026-001",
      "VIO-2026-002",
    ]);

    const byGovernorate = await listViolations({
      publicOnly: true,
      governorate: "تعز",
    });
    expect(byGovernorate.map((v) => v.id)).toEqual(["VIO-2026-001"]);

    const byYear2024 = await listViolations({
      publicOnly: true,
      year: 2024,
    });
    expect(byYear2024.map((v) => v.id)).toEqual(["VIO-2026-005"]);

    const byVerification = await listViolations({
      publicOnly: true,
      verificationLevel: "un_report",
    });
    expect(byVerification.map((v) => v.id)).toEqual(["VIO-2026-002"]);

    const bySearch = await listViolations({
      publicOnly: true,
      search: "صحفيين",
    });
    expect(bySearch.map((v) => v.id)).toEqual(["VIO-2026-003"]);
  });

  it("hides unpublished records and strips internalNotes and auditLog in getPublicViolationById", async () => {
    const unpublished = await getPublicViolationById("VIO-2026-007");
    expect(unpublished).toBeNull();

    const published = await getPublicViolationById("VIO-2026-001");
    expect(published).not.toBeNull();
    expect(published?.id).toBe("VIO-2026-001");
    expect("internalNotes" in (published as object)).toBe(false);
    expect("auditLog" in (published as object)).toBe(false);

    const adminRecord = await getViolationById("VIO-2026-007");
    expect(adminRecord).not.toBeNull();
    expect(adminRecord?.internalNotes.length).toBeGreaterThan(0);
    expect(adminRecord?.auditLog.length).toBeGreaterThan(0);
  });

  it("saves public reports directly into pending_review with source=public_report and audit log entry", async () => {
    const created = await submitPublicReport({
      title: "بلاغ مواطن حول قصف حي سكني في تعز",
      summary: "تضرر منزلين جراء سقوط مقذوف دون إصابات بشرية.",
      details: "تفاصيل أولية مرسلة من شاهد عيان في المنطقة.",
      primaryCategory: "humanitarian",
      subcategories: ["قصف أحياء ومناطق سكنية"],
      governorate: "تعز",
      district: "المظفر",
      village: "حي الباب الكبير",
      incidentDate: "2026-03-14",
      impact: { facilitiesDamaged: 2 },
      evidenceTitle: "صورة أولية من الموقع",
      evidenceUrl: "/evidence/field-school-damage.svg",
      evidenceType: "image",
      evidenceIsSensitive: true,
    });

    expect(created.id).toBe("VIO-2026-011");
    expect(created.workflowStatus).toBe("pending_review");
    expect(created.source).toBe("public_report");
    expect(created.evidence).toHaveLength(1);
    expect(created.evidence[0].isSensitive).toBe(true);
    expect(created.auditLog[0].action).toBe("public_submitted");

    // Must not appear in public stats until published
    const stats = await getPublishedStats();
    expect(stats.totalViolations).toBe(6);
  });

  it("enforces data_entry permissions: can create, edit draft/needs_revision, submit for review, but cannot publish", async () => {
    const created = await createViolation(
      {
        title: "سجل توثيق جديد في إب",
        summary: "ملخص الواقعة",
        details: "تفاصيل الواقعة الميدانية",
        categories: {
          primary: "women",
          secondary: [],
          subcategories: ["تقييد حرية التنقل والسفر"],
        },
        location: {
          governorate: "إب",
          district: "المشنة",
          village: "المدينة",
          lat: 13.9667,
          lng: 44.1667,
        },
        incidentDate: "2026-03-12",
        impact: { killed: 0, injured: 0, detained: 1, facilitiesDamaged: 0 },
        evidence: [],
        verificationLevel: "field_documentation",
        initialStatus: "draft",
      },
      dataEntryActor
    );

    expect(created.workflowStatus).toBe("draft");

    const updated = await updateViolation(
      created.id,
      { title: "سجل توثيق محدّث في إب" },
      dataEntryActor
    );
    expect(updated.title).toBe("سجل توثيق محدّث في إب");

    const submitted = await transitionWorkflow(
      created.id,
      "submit_for_review",
      {},
      dataEntryActor
    );
    expect(submitted.workflowStatus).toBe("pending_review");

    // Data entry cannot edit a record already in pending_review
    await expect(
      updateViolation(created.id, { title: "محاولة تعديل" }, dataEntryActor)
    ).rejects.toThrow();

    // Data entry cannot publish
    await expect(
      transitionWorkflow("VIO-2026-007", "publish", {}, dataEntryActor)
    ).rejects.toThrow();
  });

  it("enforces reviewer permissions: can return for revision (note required) or approve for publish, cannot publish", async () => {
    // Rejects return_for_revision without note
    await expect(
      transitionWorkflow(
        "VIO-2026-008",
        "return_for_revision",
        { internalNote: "   " },
        reviewerActor
      )
    ).rejects.toThrow();

    // Reviewer can return with internal note
    const returned = await transitionWorkflow(
      "VIO-2026-008",
      "return_for_revision",
      {
        verificationLevel: "media",
        internalNote: "يرجى التحقق من أسماء المحال وتاريخ الواقعة.",
      },
      reviewerActor
    );
    expect(returned.workflowStatus).toBe("needs_revision");
    expect(returned.internalNotes.at(-1)?.content).toContain("يرجى التحقق");

    // Data entry resubmits
    await transitionWorkflow("VIO-2026-008", "submit_for_review", {}, dataEntryActor);

    // Reviewer approves for publish and updates verification level
    const approved = await transitionWorkflow(
      "VIO-2026-008",
      "approve_for_publish",
      {
        verificationLevel: "field_documentation",
        internalNote: "تم استكمال التحقق الميداني بالكامل.",
      },
      reviewerActor
    );
    expect(approved.workflowStatus).toBe("ready_to_publish");
    expect(approved.verificationLevel).toBe("field_documentation");

    // Reviewer cannot publish
    await expect(
      transitionWorkflow("VIO-2026-008", "publish", {}, reviewerActor)
    ).rejects.toThrow();
  });

  it("enforces publisher permissions: toggles sensitivity, publishes, temporarily unpublishes, updates stats and auditLog", async () => {
    const toggled = await toggleEvidenceSensitivity(
      "VIO-2026-007",
      "EVD-007-A",
      false,
      publisherActor
    );
    expect(toggled.evidence[0].isSensitive).toBe(false);
    expect(toggled.auditLog.at(-1)?.action).toBe("evidence_sensitivity_updated");

    const published = await transitionWorkflow(
      "VIO-2026-007",
      "publish",
      { reason: "اكتمال المراجعة النهائية" },
      publisherActor
    );
    expect(published.workflowStatus).toBe("published");
    expect(published.auditLog.at(-1)?.action).toBe("published");

    const statsAfterPublish = await getPublishedStats();
    expect(statsAfterPublish.totalViolations).toBe(7);
    expect(statsAfterPublish.byCategory.religious_intellectual).toBe(2);

    const unpublished = await transitionWorkflow(
      "VIO-2026-007",
      "temporary_unpublish",
      { reason: "إعادة تدقيق التعتيم على الشهادة المرئية" },
      publisherActor
    );
    expect(unpublished.workflowStatus).toBe("ready_to_publish");
    expect(unpublished.auditLog.at(-1)?.action).toBe("temporarily_unpublished");
    expect(unpublished.auditLog.at(-1)?.note).toContain("إعادة تدقيق");

    const statsAfterUnpublish = await getPublishedStats();
    expect(statsAfterUnpublish.totalViolations).toBe(6);
  });

  it("restores original 10 mock records on resetDemoData()", async () => {
    await transitionWorkflow("VIO-2026-007", "publish", {}, publisherActor);
    await submitPublicReport({
      title: "بلاغ مؤقت",
      summary: "ملخص",
      details: "تفاصيل",
      primaryCategory: "economic",
      subcategories: [],
      governorate: "مأرب",
      district: "المدينة",
      village: "المركز",
      incidentDate: "2026-03-14",
    });

    const beforeReset = await listViolations();
    expect(beforeReset).toHaveLength(11);

    await resetDemoData();
    const afterReset = await listViolations();
    expect(afterReset).toHaveLength(10);
    expect(
      afterReset.find((v) => v.id === "VIO-2026-007")?.workflowStatus
    ).toBe("ready_to_publish");
  });
});
