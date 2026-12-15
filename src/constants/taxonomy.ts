import type {
  ActorRole,
  AuditAction,
  EvidenceType,
  Governorate,
  PrimaryCategory,
  StaffRole,
  VerificationLevel,
  WorkflowStatus,
} from "@/types/violation";

export interface CategoryMeta {
  id: PrimaryCategory;
  label: string;
  shortLabel: string;
  description: string;
  subcategories: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "children",
    label: "انتهاكات حقوق الأطفال",
    shortLabel: "الأطفال",
    description:
      "توثيق تجنيد الأطفال، المعسكرات الصيفية والتعبئة الأيديولوجية، استهداف المدارس، قتل وإصابة الأطفال، والحرمان من التعليم.",
    subcategories: [
      "تجنيد الأطفال",
      "المعسكرات الصيفية",
      "استهداف مدارس ومنشآت تعليمية",
      "قتل وإصابة أطفال",
      "الحرمان من التعليم",
      "استغلال المرافق التعليمية لأغراض عسكرية",
    ],
  },
  {
    id: "religious_intellectual",
    label: "الانتهاكات الدينية والفكرية",
    shortLabel: "الدينية والفكرية",
    description:
      "رصد تفجير واقتحام المساجد ودور القرآن، إغلاق المراكز الثقافية والمكتبات، التضييق على حرية المعتقد، وفرض خطب ومناهج قسرية.",
    subcategories: [
      "تفجير المساجد ودور القرآن",
      "اقتحام المساجد وفرض خطب قسرية",
      "إغلاق مراكز ثقافية ومكتبات",
      "التضييق على حرية المعتقد والفكر",
      "مصادرة كتب ومواد فكرية",
    ],
  },
  {
    id: "humanitarian",
    label: "الانتهاكات الإنسانية",
    shortLabel: "الإنسانية",
    description:
      "توثيق زراعة الألغام، تفجير المنازل، قصف الأحياء السكنية والمرافق الصحية، الحصار ومنع الإمدادات الإغاثية، والتهجير القسري.",
    subcategories: [
      "زراعة الألغام",
      "تفجير المنازل",
      "استهداف مرافق صحية وطبية",
      "الحصار ومنع الإمدادات الإغاثية",
      "التهجير والنزوح القسري",
      "قصف أحياء ومناطق سكنية",
    ],
  },
  {
    id: "women",
    label: "انتهاكات حقوق النساء",
    shortLabel: "النساء",
    description:
      "توثيق فرض قيود التنقل على النساء (المَحرَم)، الاعتقال التعسفي والإخفاء القسري للنساء، الحرمان من العمل العام، واقتحام المنازل.",
    subcategories: [
      "فرض قيود التنقل على النساء (المَحرَم)",
      "اعتقال تعسفي لنساء",
      "الإخفاء القسري لنساء",
      "الحرمان من العمل والمشاركة العامة",
      "التهديد والملاحقة للناشطات",
      "اقتحام منازل وترويع أسر",
    ],
  },
  {
    id: "freedoms_media",
    label: "انتهاكات الحريات والإعلام",
    shortLabel: "الحريات والإعلام",
    description:
      "رصد اعتقال الصحفيين، الإخفاء القسري، إغلاق المؤسسات الإعلامية، مصادرة المعدات الصحفية، الحجب الرقمي، والمحاكمات بسبب الرأي.",
    subcategories: [
      "اعتقال الصحفيين",
      "الإخفاء القسري",
      "إغلاق مؤسسات ومنصات إعلامية",
      "مصادرة معدات صحفية",
      "حجب مواقع وتقييد رقمي",
      "محاكمات بسبب الرأي والتعبير",
    ],
  },
  {
    id: "economic",
    label: "الانتهاكات الاقتصادية",
    shortLabel: "الاقتصادية",
    description:
      "توثيق فرض الجبايات والخُمس، مصادرة الممتلكات عبر «الحارس القضائي»، نهب الممتلكات الخاصة، ومصادرة القوافل والشحنات التجارية.",
    subcategories: [
      "فرض الجبايات والخُمس",
      'مصادرة الممتلكات عبر "الحارس القضائي"',
      "مصادرة ونهب ممتلكات خاصة",
      "استهداف منشآت تجارية وأسواق",
      "مصادرة شحنات وقوافل تجارية",
    ],
  },
];

export const CATEGORY_MAP: Record<PrimaryCategory, CategoryMeta> =
  CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<PrimaryCategory, CategoryMeta>
  );

export const GOVERNORATES: Governorate[] = [
  "تعز",
  "صنعاء",
  "الحديدة",
  "مأرب",
  "إب",
  "حجة",
];

export const GOVERNORATE_COORDINATES: Record<
  Governorate,
  { lat: number; lng: number }
> = {
  تعز: { lat: 13.5789, lng: 44.0178 },
  صنعاء: { lat: 15.3694, lng: 44.191 },
  الحديدة: { lat: 14.7978, lng: 42.9545 },
  مأرب: { lat: 15.4629, lng: 45.3258 },
  إب: { lat: 13.9667, lng: 44.1667 },
  حجة: { lat: 15.6917, lng: 43.6028 },
};

export interface VerificationMeta {
  id: VerificationLevel;
  label: string;
  description: string;
  criteria: string;
  badgeClass: string;
}

export const VERIFICATION_LEVELS: VerificationMeta[] = [
  {
    id: "field_documentation",
    label: "توثيق ميداني",
    description:
      "رصد مباشر عبر راصدين ميدانيين مدربين مع إفادات شهود عيان ومعاينة موقعية وبيانات جغرافية.",
    criteria: "إفادتان متطابقتان على الأقل + معاينة ميدانية أو دليل مادي مؤرخ.",
    badgeClass: "bg-emerald-50 text-emerald-900 border-emerald-200",
  },
  {
    id: "un_report",
    label: "تقرير أممي",
    description:
      "وقائع موثقة أو مؤكدة ضمن تقارير صادرة عن هيئات ووكالات الأمم المتحدة وفرق الخبراء الدوليين.",
    criteria: "إحالة رقمية وموثقة لتقرير أو بيان رسمي صادر عن جهة أممية معتمدة.",
    badgeClass: "bg-sky-50 text-sky-900 border-sky-200",
  },
  {
    id: "rights_organization",
    label: "منظمة حقوقية",
    description:
      "وقائع موثقة بالتعاون أو الاستناد إلى تقارير منظمات حقوقية محلية ودولية مستقلة ذات منهجية معتمدة.",
    criteria: "تقرير منشور أو محضر رصد مشترك مع التحقق من تطابق التواريخ والموقع.",
    badgeClass: "bg-indigo-50 text-indigo-900 border-indigo-200",
  },
  {
    id: "media",
    label: "إعلام",
    description:
      "وقائع مرصودة عبر تغطية إعلامية متعددة المصادر وخاضعة للتحقق الأولي والمقاطعة المفتوحة.",
    criteria: "مقاطعة مصدرين إعلاميين مستقلين على الأقل مع التحقق من الموقع والزمن.",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-200",
  },
];

export const VERIFICATION_MAP: Record<VerificationLevel, VerificationMeta> =
  VERIFICATION_LEVELS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<VerificationLevel, VerificationMeta>
  );

export interface WorkflowStatusMeta {
  id: WorkflowStatus;
  label: string;
  description: string;
  badgeClass: string;
}

export const WORKFLOW_STATUS_MAP: Record<WorkflowStatus, WorkflowStatusMeta> = {
  draft: {
    id: "draft",
    label: "مسودة",
    description: "سجل قيد الإعداد لدى مُدخِل البيانات ولم يُرسل للمراجعة بعد.",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
  },
  pending_review: {
    id: "pending_review",
    label: "قيد المراجعة",
    description: "بانتظار فحص المراجع/المحقق لتقييم الموثوقية والأدلة.",
    badgeClass: "bg-amber-50 text-amber-900 border-amber-300",
  },
  needs_revision: {
    id: "needs_revision",
    label: "يحتاج تعديلاً",
    description: "أُعيد لمُدخِل البيانات لاستكمال نواقص أو ملاحظات التحقق.",
    badgeClass: "bg-red-50 text-red-900 border-red-300",
  },
  ready_to_publish: {
    id: "ready_to_publish",
    label: "جاهز للنشر",
    description: "معتمد من المراجع وبانتظار مراجعة التعتيم والنشر النهائي.",
    badgeClass: "bg-indigo-50 text-indigo-900 border-indigo-300",
  },
  published: {
    id: "published",
    label: "منشور",
    description: "متاح للجمهور ويُحتسب تلقائياً في الإحصاءات والأرشيف العام.",
    badgeClass: "bg-emerald-50 text-emerald-900 border-emerald-300",
  },
};

export interface StaffRoleMeta {
  id: StaffRole;
  label: string;
  actorName: string;
  description: string;
}

export const STAFF_ROLES: StaffRoleMeta[] = [
  {
    id: "data_entry",
    label: "مُدخِل بيانات",
    actorName: "أحمد السقاف (مُدخِل بيانات)",
    description:
      "إنشاء السجلات، تعديل المسودات والسجلات المعادة للتعديل، وإرسالها للمراجعة دون صلاحية النشر أو الحذف.",
  },
  {
    id: "reviewer",
    label: "مراجع / محقق",
    actorName: "أروى المنصور (محققة حقوقية)",
    description:
      "فحص السجلات قيد المراجعة، تحديد مستوى الموثوقية، كتابة الملاحظات الداخلية، والإعادة للتعديل أو الاعتماد للنشر.",
  },
  {
    id: "publisher",
    label: "ناشر",
    actorName: "خالد العمري (مسؤول النشر)",
    description:
      "المراجعة النهائية للتعتيم وحماية الهوية، والنشر العام أو السحب المؤقت مع التوثيق التلقائي في سجل التدقيق.",
  },
];

export const STAFF_ROLE_MAP: Record<StaffRole, StaffRoleMeta> =
  STAFF_ROLES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<StaffRole, StaffRoleMeta>
  );

export const ACTOR_ROLE_LABELS: Record<ActorRole, string> = {
  data_entry: "مُدخِل بيانات",
  reviewer: "مراجع / محقق",
  publisher: "ناشر",
  public_reporter: "بلاغ جمهور (خارجي)",
};

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  created: "إنشاء سجل جديد",
  public_submitted: "استلام بلاغ عام (مسودة خارجية)",
  updated: "تحديث بيانات السجل",
  submitted_for_review: "إرسال للمراجعة والتحقق",
  returned_for_revision: "إعادة للتعديل",
  approved_for_publish: "اعتماد كجاهز للنشر",
  published: "نشر عام في الأرشيف",
  temporarily_unpublished: "سحب مؤقت من النشر العام",
  evidence_sensitivity_updated: "تحديث إعداد التعتيم للدليل",
};

export const EVIDENCE_TYPE_LABELS: Record<EvidenceType, string> = {
  image: "صورة توثيقية",
  video: "تسجيل مرئي",
  document: "وثيقة / تقرير",
  link: "رابط مرجعي",
};

export const PLATFORM_SHORT_NAME = "أرشيف";
export const PLATFORM_TAGLINE = "منصة توثيق انتهاكات الحوثيين";
export const PLATFORM_NAME = `${PLATFORM_SHORT_NAME} — ${PLATFORM_TAGLINE}`;
