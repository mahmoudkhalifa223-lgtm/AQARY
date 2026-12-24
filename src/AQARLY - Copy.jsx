
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import "./AQARLY.css";
import aqaryLogo from "./assets/aqary-logo.jsx";

/* ============================================================
   Supabase

   ⚠️⚠️⚠️  حط القيمتين بتوعك هنا  ⚠️⚠️⚠️

   من Supabase: افتح مشروعك → Connect (فوق على الشمال) → App Frameworks
   وهتلاقي:
     • Project URL              →  حطها في SUPABASE_URL
     • Publishable key / anon   →  حطها في SUPABASE_ANON_KEY

   الـ anon key عادي يبقى ظاهر في الكود، لأن الحماية الحقيقية هي الـ RLS.
   ⚠️ متحطش الـ service_role key هنا أبداً.
   ============================================================ */

const SUPABASE_URL = "https://yzuobzkcpnbxkznlsmus.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_UvOYiJUArlfU44LZVZYgNw_krhXyVjm";

// بنتأكد إن القيمتين اتحطوا فعلاً قبل ما نعمل اتصال
const SUPABASE_READY =
    Boolean(SUPABASE_URL) &&
    Boolean(SUPABASE_ANON_KEY) &&
    !SUPABASE_URL.startsWith("PUT_") &&
    !SUPABASE_ANON_KEY.startsWith("PUT_");

// بنقرا اللينك قبل ما createClient يشيل التوكن من الهاش،
// وإلا الحدث PASSWORD_RECOVERY بيحصل قبل ما React يسمع عليه
const INITIAL_URL_HASH = typeof window !== "undefined" ? (window.location.hash || "") : "";
const PASSWORD_RECOVERY_ERROR = (() => {
    const match = /error_description=([^&]*)/.exec(INITIAL_URL_HASH);
    if (!match) return "";
    try {
        return decodeURIComponent(match[1].replace(/\+/g, " "));
    } catch {
        return "";
    }
})();
// لو اللينك اتحرق أو خلص، سوبابيز بيرجّع خطأ في الهاش — بنعرضه بدل ما نوديه لشاشة الدخول
const STARTED_IN_PASSWORD_RECOVERY =
    INITIAL_URL_HASH.includes("type=recovery") || Boolean(PASSWORD_RECOVERY_ERROR);

const supabase = SUPABASE_READY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

/* ============================================================
   تحويل صف من جدول properties لشكل العقار اللي الواجهة بتقراه
   ============================================================ */

function mapPropertyRow(row) {
    if (!row) return null;

    const toNumberOrNull = (value) => {
        if (value === null || value === undefined || value === "") return null;
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    };

    const priceNumber = toNumberOrNull(row.price);
    const areaNumber = toNumberOrNull(row.area_m2);

    return {
        id: row.id,
        title: row.title || "",
        propertyType: row.type || "",
        transactionType: row.transaction_type || "",
        area: row.location || "",
        areaSize: areaNumber === null ? "" : String(areaNumber),
        areaSizeValue: areaNumber,
        price: priceNumber === null ? "" : String(priceNumber),
        priceValue: priceNumber,
        description: row.description || "",
        replyMessage: row.reply_message || "",
        status: row.marketing_status || "available",
        lat: row.lat === null || row.lat === undefined ? null : Number(row.lat),
        lng: row.lng === null || row.lng === undefined ? null : Number(row.lng),
        coverUrl: row.cover_url || "",
        createdAt: row.created_at || "",
        project: row.project || "",
        bedrooms: row.bedrooms === null || row.bedrooms === undefined ? "" : String(row.bedrooms),
        bathrooms: row.bathrooms === null || row.bathrooms === undefined ? "" : String(row.bathrooms),
        finishing: row.finishing || "",
        negotiable: row.negotiable !== false,
        photos: [],
        media: [],
        photoNames: [],
        fromBackend: true,
    };
}

// تحويل العقار من شكل الواجهة لصف جاهز للـ insert/update في جدول properties
function propertyToRow(property) {
    const toNumberOrNull = (value) => {
        if (value === null || value === undefined || value === "") return null;
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    };

    const toIntegerOrNull = (value) => {
        const parsed = toNumberOrNull(value);
        return parsed === null ? null : Math.round(parsed);
    };

    return {
        title: (property.title || "").trim(),
        type: property.propertyType || "apartment",
        transaction_type: property.transactionType === "rent" ? "rent" : "sale",
        area_m2: toNumberOrNull(property.areaSize),
        price: toNumberOrNull(property.price),
        description: (property.description || "").trim() || null,
        reply_message: (property.replyMessage || "").trim() || null,
        location: property.area || null,
        project: (property.project || "").trim() || null,
        bedrooms: toIntegerOrNull(property.bedrooms),
        bathrooms: toIntegerOrNull(property.bathrooms),
        finishing: property.finishing || null,
        negotiable: Boolean(property.negotiable),
        lat: property.lat === null || property.lat === undefined || property.lat === "" ? null : Number(property.lat),
        lng: property.lng === null || property.lng === undefined || property.lng === "" ? null : Number(property.lng),
    };
}

// سعر العقار بنفس شكل السعر اللي بيتحفظ من الفورم
function formatPropertyPrice(property, isArabic) {
    if (!property) return "";

    const raw = property.priceValue !== undefined && property.priceValue !== null
        ? property.priceValue
        : property.price;

    const value = Number(raw);

    if (raw === "" || raw === null || raw === undefined || !Number.isFinite(value)) {
        return isArabic ? "السعر غير محدد" : "Price not set";
    }

    const suffix = property.transactionType === "rent"
        ? (isArabic ? " / شهريًا" : " / monthly")
        : "";

    return `${value.toLocaleString(isArabic ? "ar-EG" : "en-US")} ${isArabic ? "جنيه" : "EGP"}${suffix}`;
}

// تاريخ ووقت مختصر للداشبورد
function formatDateTime(value, isArabic) {
    const date = new Date(value || 0);
    if (!Number.isFinite(date.getTime())) return "";
    return date.toLocaleString(isArabic ? "ar-EG" : "en-US", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
    });
}

// رسائل الأخطاء اللي بترجع من Supabase بالعربي
function authErrorMessage(error, isArabic) {
    const message = (error && error.message) || "";
    const code = (error && error.code) || "";
    const lower = message.toLowerCase();

    const has = (...values) => values.some((value) => lower.includes(value));

    if (code === "invalid_credentials" || has("invalid login credentials")) {
        return isArabic
            ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            : "Wrong email or password.";
    }
    if (code === "email_not_confirmed" || has("email not confirmed")) {
        return isArabic
            ? "لازم تأكد بريدك الإلكتروني الأول. افتح الرسالة اللي بعتناها على بريدك."
            : "Confirm your email first. Open the message we sent to your inbox.";
    }
    if (code === "user_already_exists" || has("already registered", "already been registered", "user already exists")) {
        return isArabic
            ? "البريد ده معمول له حساب بالفعل. جرّب تسجيل الدخول."
            : "This email already has an account. Try signing in.";
    }
    if (code === "weak_password" || has("password should be", "at least 6 characters")) {
        return isArabic
            ? "كلمة المرور ضعيفة. خليها 6 حروف على الأقل."
            : "That password is too weak. Use at least 6 characters.";
    }
    if (code === "email_address_invalid" || has("unable to validate email", "invalid email")) {
        return isArabic
            ? "صيغة البريد الإلكتروني غير صحيحة."
            : "That email address looks invalid.";
    }
    if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit" || has("rate limit", "too many requests")) {
        return isArabic
            ? "بعتنا رسائل كتير في وقت قصير. استنى شوية وجرّب تاني."
            : "Too many attempts in a short time. Wait a bit and try again.";
    }
    if (code === "signup_disabled" || has("signups not allowed", "signup is disabled")) {
        return isArabic
            ? "إنشاء الحسابات متوقف حالياً في المشروع."
            : "Sign-ups are currently disabled for this project.";
    }
    if (has("failed to fetch", "networkerror", "network request failed")) {
        return isArabic
            ? "مش قادرين نوصل للسيرفر. اتأكد من الإنترنت وجرّب تاني."
            : "We could not reach the server. Check your connection and try again.";
    }

    return isArabic
        ? `حصل خطأ غير متوقع: ${message || "جرّب تاني"}`
        : `Something went wrong: ${message || "try again"}`;
}

const navigation = [
    { id: "dashboard", icon: "grid", ar: "لوحة التحكم", en: "Dashboard" },
    { id: "properties", icon: "file", ar: "العقارات", en: "Properties" },
    { id: "marketing", icon: "megaphone", ar: "التسويق والإعلانات", en: "Marketing & Ads" },
];

const messages = {
    ar: {
        brandSub: "منصة ذكاء عقاري",
        workspace: "مساحة العمل",
        mainMenu: "مساحة العمل الرئيسية",
        dashboard: "لوحة التحكم",
        search: "ابحث عن عميل أو منطقة أو وحدة...",
        welcome: "أهلاً بك، أحمد",
        welcomeSub: "إليك نظرة عامة على أداء منصتك اليوم.",
        overview: "نظرة عامة",
        total: "إجمالي العملاء",
        new: "عملاء جدد",
        qualified: "عملاء مؤهلون",
        verified: "عملاء تم التحقق منهم",
        vsLast: "مقارنة بالفترة السابقة",
        source: "العملاء حسب المصدر",
        sourceSub: "توزيع العملاء حسب قناة الوصول",
        latest: "أحدث العملاء",
        latestSub: "آخر العملاء الذين تم تسجيلهم في المنصة",
        popular: "أكثر المناطق طلباً",
        popularSub: "المناطق الأكثر جذباً لاهتمام العملاء",
        viewAll: "عرض الكل",
        name: "اسم العميل",
        property: "تفاصيل الطلب",
        score: "درجة الاهتمام",
        status: "الحالة",
        hot: "مهتم جدًا",
        warm: "مهتم",
        cool: "اهتمام مبدئي",
        facebook: "فيسبوك",
        instagram: "إنستجرام",
        website: "الموقع الإلكتروني",
        whatsapp: "واتساب",
        referral: "ترشيح",
        clients: "عميل",
        theme: "تغيير المظهر",
        language: "تغيير اللغة",
        profileRole: "مدير المبيعات",
        profileName: "أحمد سامي",
        footer: "جميع الحقوق محفوظة",
        currentSection: "القسم الحالي",
        stage: "المرحلة",
        inProgress: "قيد التجهيز",
        stageMessage: "سيتم بناء واجهة هذه المرحلة ضمن خطوات تنفيذ المشروع، مع الحفاظ على نفس الهوية وتجربة الاستخدام.",
        stageBack: "العودة إلى لوحة التحكم",
        sidebarClose: "إغلاق القائمة",
        menuOpen: "فتح القائمة",
    },
    en: {
        brandSub: "Real Estate Intelligence",
        workspace: "Workspace",
        mainMenu: "MAIN WORKSPACE",
        dashboard: "Dashboard",
        search: "Search for a lead, area or property...",
        welcome: "Welcome back, Ahmed",
        welcomeSub: "Here is an overview of your platform today.",
        overview: "Overview",
        total: "Total Leads",
        new: "New Leads",
        qualified: "Qualified Leads",
        verified: "Verified Leads",
        vsLast: "Compared to previous period",
        source: "Leads by Source",
        sourceSub: "Distribution by acquisition channel",
        latest: "Latest Leads",
        latestSub: "Recently registered leads on your platform",
        popular: "Most Requested Areas",
        popularSub: "Areas attracting the most customer interest",
        viewAll: "View all",
        name: "Customer",
        property: "Request details",
        score: "Interest score",
        status: "Status",
        hot: "Highly Interested",
        warm: "Interested",
        cool: "Early Interest",
        facebook: "Facebook",
        instagram: "Instagram",
        website: "Website",
        whatsapp: "WhatsApp",
        referral: "Referral",
        clients: "Leads",
        theme: "Change theme",
        language: "Change language",
        profileRole: "Sales Manager",
        profileName: "Ahmed Sami",
        footer: "All rights reserved",
        currentSection: "Current section",
        stage: "Stage",
        inProgress: "In preparation",
        stageMessage: "This section will be built in the upcoming implementation steps, using the same visual identity and user experience.",
        stageBack: "Back to dashboard",
        sidebarClose: "Close sidebar",
        menuOpen: "Open sidebar",
    },
};

function Icon({ name, size = 20 }) {
    const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.7,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
    };

    const paths = {
        grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
        search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
        send: <><path d="m21 3-7.2 18-3.9-7.1L3 10z" /><path d="M9.9 13.9 21 3" /></>,
        file: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" /><path d="M13 3v7h7M8 14h8M8 17h8" /></>,
        target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
        shield: <><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6z" /><path d="m8.5 12 2.3 2.3 4.7-5" /></>,
        handoff: <><path d="M4 12h12" /><path d="m12 6 6 6-6 6" /><path d="M20 5v14" /></>,
        sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
        moon: <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />,
        globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
        bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
        menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
        arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
        chevron: <path d="m9 18 6-6-6-6" />,
        "chevron-down": <path d="m6 9 6 6 6-6" />,
        link: <><path d="M10 13a5 5 0 0 0 7.07 0l3-3A5 5 0 0 0 13 2.93l-1.72 1.72" /><path d="M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.72-1.72" /></>,
        lock: <><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.2" /><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" /></>,
        calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
        users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
        trend: <><path d="m3 17 6-6 4 4 8-9" /><path d="M15 6h6v6" /></>,
        image: <><rect x="3" y="3" width="18" height="18" rx="2.5" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
        video: <><rect x="3" y="5" width="13" height="14" rx="2" /><path d="m16 10 5-3v10l-5-3z" /></>,
        play: <path d="m8 5 11 7-11 7z" />,
        megaphone: <><path d="m3 11 18-5v12L3 13z" /><path d="M7 14.1 9 21h4l-2-6.5" /><path d="M21 9v6" /></>,
        plus: <><path d="M12 5v14M5 12h14" /></>,
        building: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M10 21v-3h4v3" /></>,
        "log-out": <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
        edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" /></>,
        trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5m4-5v5" /></>,
        "message-circle": <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
        check: <path d="m5 12 4 4L19 6" />,
        x: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
        share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 10.6 6.8-4.2" /><path d="m8.6 13.4 6.8 4.2" /></>,
        info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    };

    return <svg {...common}>{paths[name] || paths.grid}</svg>;
}

const ACCOUNT_PROFILE_KEY = "aqarly_profile";
const DEFAULT_PROFILE = {
    name: "",
    phone: "",
    email: "",
    office: "",
    avatar: "",
};

function loadProfile() {
    try {
        const saved = JSON.parse(localStorage.getItem(ACCOUNT_PROFILE_KEY) || "{}");
        return { ...DEFAULT_PROFILE, ...(saved && typeof saved === "object" ? saved : {}) };
    } catch {
        return { ...DEFAULT_PROFILE };
    }
}

function cacheProfile(next) {
    try {
        localStorage.setItem(ACCOUNT_PROFILE_KEY, JSON.stringify(next));
    } catch (error) {
        console.error("Could not cache the profile:", error);
    }
}

// أكتر من حساب على نفس المتصفح: كل حساب بنحفظ جلسته لوحده ونبدّل بينهم
const SAVED_ACCOUNTS_KEY = "aqary_saved_accounts";
const MAX_SAVED_ACCOUNTS = 6;

function readSavedAccounts() {
    try {
        const raw = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || "[]");
        if (!Array.isArray(raw)) return [];
        return raw.filter((item) => item && item.id && item.session && item.session.access_token && item.session.refresh_token);
    } catch {
        return [];
    }
}

function writeSavedAccounts(list) {
    try {
        localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(list.slice(0, MAX_SAVED_ACCOUNTS)));
    } catch (error) {
        console.error("Could not save the accounts:", error);
    }
    return list.slice(0, MAX_SAVED_ACCOUNTS);
}

function saveAccountEntry(entry) {
    if (!entry || !entry.id || !entry.session || !entry.session.access_token || !entry.session.refresh_token) {
        return readSavedAccounts();
    }
    const rest = readSavedAccounts().filter((item) => item.id !== entry.id);
    return writeSavedAccounts([{ ...entry, savedAt: Date.now() }, ...rest]);
}

function removeAccountEntry(id) {
    return writeSavedAccounts(readSavedAccounts().filter((item) => item.id !== id));
}

function accountEntryFromSession(currentSession, extra = {}) {
    if (!currentSession || !currentSession.user || !currentSession.access_token || !currentSession.refresh_token) return null;
    const previous = readSavedAccounts().find((item) => item.id === currentSession.user.id) || {};
    return {
        ...previous,
        ...extra,
        id: currentSession.user.id,
        email: currentSession.user.email || previous.email || "",
        session: {
            access_token: currentSession.access_token,
            refresh_token: currentSession.refresh_token,
        },
    };
}

function getInitials(name, fallback) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return fallback;
    return parts.slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
}

const accountCopy = {
    ar: {
        title: "حسابي",
        back: "رجوع",
        changePhoto: "تغيير الصورة",
        photoNote: "رفع الصورة هيشتغل لما السيرفر يجهز.",
        personal: "البيانات الشخصية",
        personalSub: "البيانات دي بتظهر لعملائك وفريقك",
        fullName: "الاسم بالكامل",
        phone: "رقم الموبايل",
        email: "البريد الإلكتروني",
        office: "اسم المكتب",
        prefs: "التفضيلات",
        prefsSub: "اللغة والمظهر الخاص بحسابك",
        appLang: "لغة التطبيق",
        appLangSub: "اللغة المستخدمة في كل الصفحات",
        appTheme: "المظهر",
        appThemeSub: "الوضع الليلي أو النهاري",
        dark: "داكن",
        light: "فاتح",
        security: "الأمان",
        securitySub: "حماية حسابك",
        changePassword: "تغيير كلمة المرور",
        changePasswordSub: "تقدر تغيّرها من هنا في أي وقت",
        logout: "تسجيل الخروج",
        logoutSub: "الخروج من هذا الجهاز",
        save: "حفظ التغييرات",
        saved: "تم حفظ التغييرات",
        cancel: "إلغاء",
        soon: "قريبًا",
        namePh: "اكتب اسمك",
        officePh: "اسم مكتبك",
        invalidEmail: "البريد الإلكتروني غير صحيح",
    },
    en: {
        title: "My account",
        back: "Back",
        changePhoto: "Change photo",
        photoNote: "Photo upload will work once the server is ready.",
        personal: "Personal details",
        personalSub: "Shown to your clients and team",
        fullName: "Full name",
        phone: "Phone number",
        email: "Email",
        office: "Office name",
        prefs: "Preferences",
        prefsSub: "Language and appearance for your account",
        appLang: "App language",
        appLangSub: "Used across all pages",
        appTheme: "Appearance",
        appThemeSub: "Dark or light mode",
        dark: "Dark",
        light: "Light",
        security: "Security",
        securitySub: "Protect your account",
        changePassword: "Change password",
        changePasswordSub: "You can change it here any time",
        logout: "Log out",
        logoutSub: "Sign out from this device",
        save: "Save changes",
        saved: "Changes saved",
        cancel: "Cancel",
        soon: "Soon",
        namePh: "Enter your name",
        officePh: "Your office name",
        invalidEmail: "Email address is not valid",
    },
};

const accountLinksCopy = {
    ar: {
        title: "ربط الحسابات",
        subtitle: "اربط صفحاتك الاجتماعية عشان تنشر إعلاناتك من AQARY على طول.",
        connected: "متصل",
        notConnected: "غير متصل",
        hint: "تقدر تربط صفحتك وتنشر منها",
        connect: "ربط",
        soon: "قريبًا",
        soonHint: "لسه مش متاح — جاي في خطوة بعد كده",
        disconnect: "فصل",
        singlePageNote: "صفحة واحدة مربوطة",
        accountsConnected: (count) => (count === 1 ? "حساب واحد متصل" : count === 2 ? "حسابين متصلين" : `${count} حسابات متصلة`),
        facebookDialogTitle: "ربط صفحة فيسبوك",
        instagramDialogTitle: "ربط حساب إنستجرام",
        dialogState: "جاهز للربط",
        dialogBody: "هيتم فتح صفحة تسجيل الدخول من ميتا عشان توافق على ربط صفحتك بـ AQARY. الربط لصفحة واحدة بس.",
        dialogMulti: "صفحة واحدة بس بتتربط بالحساب. عايز تغيّرها؟ افصل الصفحة الحالية واربط غيرها.",
        dialogSteps: [
            "تدوس متابعة وتوافق على الصلاحيات في شاشة ميتا",
            "لو ميتا عرضتلك صفحاتك، اختار صفحة واحدة بس",
            "ترجع هنا وتلاقي الصفحة متصلة وتقدر تنشر منها",
        ],
        instagramDialogBody: "هيتم فتح صفحة تسجيل الدخول من ميتا عشان توافق على ربط حساب إنستجرام بـ AQARY. الحساب لازم يكون Business أو Creator ومربوط بصفحة فيسبوك.",
        instagramDialogMulti: "حساب إنستجرام واحد بس لكل صفحة فيسبوك. لو عندك أكتر من حساب، اللي هتختاره في شاشة ميتا هو اللي هيتربط.",
        instagramSteps: [
            "تدوس متابعة وتوافق على صلاحيات إنستجرام في شاشة ميتا",
            "تختار الحساب (والبورتفوليو لو ميتا طلبته)",
            "ترجع هنا وتلاقي حساب الإنستجرام متصل باسمه",
        ],
        dialogWorking: "بنجهز صفحة تسجيل الدخول من ميتا...",
        retry: "حاول تاني",
        instagramOnPage: "حساب الإنستجرام جاي من صفحة فيسبوك المربوطة.",
        instagramNote: "إنستجرام مش بيقبل غير حساب Business أو Creator. التحويل مجاني من إعدادات إنستجرام: Account type ← Switch to professional account، وبعدها لازم الحساب يكون مربوط بصفحة فيسبوك.",
        instagramHint: "حساب مهني مربوط بصفحة فيسبوك",
        facebookNeedsPage: "فيسبوك بينشر على صفحة (Page) بس، مش على بروفايل شخصي — حتى لو البروفايل في وضع احترافي. اعمل صفحة من فيسبوك واربطها.",
        connectError: "مقدرناش نبدأ الربط. اتأكد إن دالة meta-oauth متسطبة على المشروع، وجرب تاني.",
        linkedNotice: "تم ربط الصفحة على السيرفر.",
        linkErrorTitle: "الربط مكتملش",
        noPageTitle: "مفيش صفحة وصلت للتطبيق",
        createPage: "اعمل صفحة",
        linkedFacebookOnly: "تم ربط الصفحة. إنستجرام مش متصل لأن حسابه لازم يكون Business. الخطوات: إنستجرام ← الإعدادات ← نوع الحساب وأدواته ← التبديل لحساب احترافي ← اختار Business، وبعدها الإعدادات ← الحساب ← ربط بصفحة فيسبوك ← اختار صفحة خلف، وارجع اضغط ربط تاني.",
        sharedPageNotice: "الصفحة اتربطت. خلي بالك: الصفحة دي مربوطة كمان بحساب تاني في عقاري — الاتنين هيشوفوا نفس البوستات والتعليقات، وأي مسح أو تعديل على فيسبوك هيظهر عند الاتنين.",
        disconnectFailed: "مقدرناش نفصل الحساب. جرب تاني.",
        noPageNotice: "الحساب اتفتح بس مفيش صفحة وصلت للتطبيق. اتأكد إنك علّمت على صفحتك في شاشة ميتا (ميتا بتسأل أي صفحات توافق عليها)، وإن حسابك له دور Admin على الصفحة جوه Business Portfolio. وبعدها اضغط ربط تاني.",
        failedNotice: "الربط مكتملش. جرب تاني.",
        continue: "متابعة",
        cancel: "إلغاء",
        done: "تمام",
    },
    en: {
        title: "Connected accounts",
        subtitle: "Link your social pages so you can publish ads straight from AQARY.",
        connected: "Connected",
        notConnected: "Not connected",
        hint: "Link your page to publish from here",
        connect: "Connect",
        soon: "Coming soon",
        soonHint: "Not available yet — coming later",
        disconnect: "Disconnect",
        singlePageNote: "One page connected",
        accountsConnected: (count) => (count === 1 ? "1 account connected" : `${count} accounts connected`),
        facebookDialogTitle: "Connect your Facebook Page",
        instagramDialogTitle: "Connect your Instagram account",
        dialogState: "Ready to connect",
        dialogBody: "We will open the Meta sign-in page so you can approve linking your page to AQARY. One page only.",
        dialogMulti: "One page per account. To use a different page, disconnect the current one and connect it instead.",
        dialogSteps: [
            "Press continue and approve the permissions in the Meta screen",
            "If Meta lists your pages, pick one page only",
            "Come back here and publish from it",
        ],
        instagramDialogBody: "We will open the Meta sign-in page so you can approve linking your Instagram account to AQARY. The account has to be Business or Creator and linked to a Facebook Page.",
        instagramDialogMulti: "One Instagram account per Facebook Page. Whichever account you pick in the Meta screen is the one that gets linked.",
        instagramSteps: [
            "Press continue and approve the Instagram permissions in the Meta screen",
            "Pick the account (and the portfolio if Meta asks for it)",
            "Come back here and see the Instagram account connected by name",
        ],
        dialogWorking: "Opening the Meta sign-in page...",
        retry: "Try again",
        instagramOnPage: "This Instagram account comes from the linked Facebook Page.",
        instagramNote: "Instagram only accepts Business or Creator accounts. Switching is free in Instagram settings: Account type → Switch to professional account, and the account has to be linked to a Facebook Page.",
        instagramHint: "A professional account linked to your Facebook Page",
        facebookNeedsPage: "Facebook publishes to a Page, not a personal profile — even one in professional mode. Create a Page and connect it.",
        connectError: "Could not start the connection. Make sure the meta-oauth function is deployed to the project, then try again.",
        linkedNotice: "The page is linked on the server.",
        linkErrorTitle: "The connection did not finish",
        noPageTitle: "No Page reached the app",
        createPage: "Create a Page",
        linkedFacebookOnly: "The Page is linked. Instagram is not connected because it must be a Business account. Steps: Instagram → Settings → Account type and tools → Switch to professional account → Business, then Settings → Account → Connect a Facebook Page → pick your Page, then press connect again here.",
        sharedPageNotice: "The Page is linked. Note: this Page is also linked to another AQARY account — both see the same posts and comments, and any delete or edit on Facebook shows in both.",
        disconnectFailed: "Could not disconnect the account. Try again.",
        noPageNotice: "The account opened but no Page reached the app. Make sure you ticked your Page in the Meta screen (Meta asks which Pages you approve), and that your account has an Admin role on the Page inside the Business Portfolio. Then press connect again.",
        failedNotice: "The connection did not finish. Try again.",
        continue: "Continue",
        cancel: "Cancel",
        done: "Got it",
    },
};

// نتيجة ربط ميتا لما ترجّعنا للـ app (?meta=linked). بنشيلها من العنوان
// عشان الريفريش ما يكررهاش، وبنحتفظ بيها للشاشة اللي هتعرض الرسالة.
function readMetaLinkResult() {
    try {
        const url = new URL(window.location.href);
        const result = url.searchParams.get("meta");
        if (!result) return "";
        url.searchParams.delete("meta");
        window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
        return result;
    } catch {
        return "";
    }
}

const META_LINK_RESULT = readMetaLinkResult();
// النجاح بيظهر كسطر تحت الفورم، والأخطاء (link_error / no_page) بتظهر مودال
const META_SUCCESS_RESULTS = ["linked", "linked_shared", "linked_no_instagram"];

function metaResultNotice(result, copy) {
    if (!result) return "";
    if (result === "linked") return copy.linkedNotice;
    if (result === "linked_shared") return copy.sharedPageNotice;
    if (result === "linked_no_instagram") return copy.linkedFacebookOnly;
    if (result === "no_page") return copy.noPageNotice;
    return copy.failedNotice;
}

// بيطلب لينك تسجيل الدخول من دالة meta-oauth ويرجّع إما لينك أو سبب الفشل
async function startMetaConnect(platform = "facebook") {
    if (!SUPABASE_READY || !supabase) return { ok: false, reason: "not_ready" };

    try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData || !sessionData.session) return { ok: false, reason: "no_session" };

        // كل منصة ليها تكوين ميتا بتاعها، فبنبعت المنصة للدالة وهي تختار الـ config_id
        const { data, error } = await supabase.functions.invoke("meta-oauth", {
            body: { platform: platform === "instagram" ? "instagram" : "facebook" },
        });
        if (error) {
            console.error("Could not start the Meta connection:", error);
            return { ok: false, reason: "invoke_failed" };
        }
        if (!data || data.ok !== true || !data.url) {
            console.error("The Meta connection function answered without a URL:", data);
            return { ok: false, reason: (data && data.error) || "invoke_failed" };
        }
        return { ok: true, url: String(data.url) };
    } catch (error) {
        console.error("Could not start the Meta connection:", error);
        return { ok: false, reason: "invoke_failed" };
    }
}

function accountInitial(account, lang) {
    const label = String((lang === "ar" ? account.ar : account.en) || account.handle || "")
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .trim();
    const firstWord = label.split(/\s+/).filter(Boolean)[0] || "A";
    return Array.from(firstWord)[0].toUpperCase();
}

function AccountLinkDialog({ platform, copy, onClose }) {
    const [stage, setStage] = useState("intro");
    const [failure, setFailure] = useState("");

    const isInstagramDialog = platform === "instagram";

    const handleContinue = async () => {
        setFailure("");
        setStage("working");
        const result = await startMetaConnect(platform);
        if (!result.ok) {
            setFailure(copy.connectError);
            setStage("error");
            return;
        }
        window.location.assign(result.url);
    };

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    return (
        <div className="account-link-scrim" role="presentation" onClick={onClose}>
            <div
                className="account-link-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="account-link-dialog-title"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="account-link-dialog-head">
                    <span className={`marketing-platform-mark ${platform}`}><PlatformLogo platform={platform} size={22} /></span>
                    <div>
                        <h2 id="account-link-dialog-title">{isInstagramDialog ? copy.instagramDialogTitle : copy.facebookDialogTitle}</h2>
                        <small>{copy.dialogState}</small>
                    </div>
                </div>

                {stage === "intro" ? (
                    <>
                        <p className="account-link-dialog-body">{isInstagramDialog ? copy.instagramDialogBody : copy.dialogBody}</p>
                        <p className="account-link-dialog-multi">{isInstagramDialog ? copy.instagramNote : copy.facebookNeedsPage}</p>
                        <ol className="account-link-dialog-steps">
                            {(isInstagramDialog ? copy.instagramSteps : copy.dialogSteps).map((item) => <li key={item}>{item}</li>)}
                        </ol>
                        <p className="account-link-dialog-multi">{isInstagramDialog ? copy.instagramDialogMulti : copy.dialogMulti}</p>
                    </>
                ) : stage === "working" ? (
                    <p className="account-link-dialog-body">{copy.dialogWorking}</p>
                ) : (
                    <p className="account-link-dialog-body account-link-dialog-error">{failure}</p>
                )}

                <div className="account-link-dialog-actions">
                    {stage === "intro" ? (
                        <>
                            <button type="button" className="account-link-dialog-ghost" onClick={onClose}>{copy.cancel}</button>
                            <button type="button" className="account-link-dialog-primary" onClick={handleContinue}>{copy.continue}</button>
                        </>
                    ) : stage === "working" ? (
                        <button type="button" className="account-link-dialog-primary" disabled>{copy.dialogWorking}</button>
                    ) : (
                        <>
                            <button type="button" className="account-link-dialog-ghost" onClick={onClose}>{copy.cancel}</button>
                            <button type="button" className="account-link-dialog-primary" onClick={handleContinue}>{copy.retry}</button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function ChangePasswordDialog({ lang, onChangePassword, onClose }) {
    const ar = lang === "ar";
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [stage, setStage] = useState("form");
    const [failure, setFailure] = useState("");

    const copy = ar ? {
        title: "تغيير كلمة المرور",
        sub: "اختار كلمة مرور جديدة لحسابك.",
        current: "كلمة المرور الحالية",
        next: "كلمة المرور الجديدة",
        confirm: "أكد كلمة المرور الجديدة",
        hint: "٦ حروف على الأقل.",
        save: "تغيير كلمة المرور",
        cancel: "إلغاء",
        working: "بنجهز...",
        done: "تم تغيير كلمة المرور. استخدم الجديدة في الدخول بعد كده.",
        close: "تمام",
        empty: "اكتب كلمة المرور الحالية الأول.",
        short: "كلمة المرور الجديدة لازم ٦ حروف على الأقل.",
        mismatch: "الكلمتين مش زي بعض.",
        wrong: "كلمة المرور الحالية غلط.",
        failed: "مش قادرين نغيّرها دلوقتي. جرّب تاني.",
    } : {
        title: "Change password",
        sub: "Choose a new password for your account.",
        current: "Current password",
        next: "New password",
        confirm: "Confirm new password",
        hint: "At least 6 characters.",
        save: "Change password",
        cancel: "Cancel",
        working: "Working...",
        done: "Your password has been changed. Use the new one next time you sign in.",
        close: "Done",
        empty: "Enter your current password first.",
        short: "The new password needs at least 6 characters.",
        mismatch: "The two passwords do not match.",
        wrong: "Your current password is not correct.",
        failed: "We could not change it right now. Try again.",
    };

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (stage === "working") return;

        setFailure("");

        if (!currentPassword) {
            setFailure(copy.empty);
            return;
        }
        if (newPassword.length < 6) {
            setFailure(copy.short);
            return;
        }
        if (newPassword !== confirmPassword) {
            setFailure(copy.mismatch);
            return;
        }

        setStage("working");
        const result = await onChangePassword({ currentPassword, newPassword });

        if (!result || !result.ok) {
            setStage("form");
            setFailure(result && result.error === "wrong-password" ? copy.wrong : copy.failed);
            return;
        }

        setStage("done");
    };

    return (
        <div className="account-link-scrim" role="presentation" onClick={onClose}>
            <div
                className="account-link-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="change-password-title"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                    if (event.key === "Enter") handleSubmit(event);
                }}
            >
                <div className="account-link-dialog-head">
                    <span className="account-row-icon"><Icon name="shield" size={19} /></span>
                    <div>
                        <h2 id="change-password-title">{copy.title}</h2>
                        <small>{copy.sub}</small>
                    </div>
                </div>

                {stage === "done" ? (
                    <p className="account-link-dialog-body">{copy.done}</p>
                ) : (
                    <>
                        <label className="account-field">
                            <span>{copy.current}</span>
                            <div className="account-input">
                                <input
                                    type="password"
                                    name="aqary-current-pass"
                                    value={currentPassword}
                                    onChange={(event) => setCurrentPassword(event.target.value)}
                                    autoComplete="new-password"
                                    readOnly
                                    onFocus={(event) => event.currentTarget.removeAttribute("readonly")}
                                    disabled={stage === "working"}
                                />
                            </div>
                        </label>
                        <label className="account-field">
                            <span>{copy.next}</span>
                            <div className="account-input">
                                <input
                                    type="password"
                                    name="aqary-new-pass"
                                    value={newPassword}
                                    onChange={(event) => setNewPassword(event.target.value)}
                                    autoComplete="new-password"
                                    disabled={stage === "working"}
                                />
                            </div>
                        </label>
                        <label className="account-field">
                            <span>{copy.confirm}</span>
                            <div className="account-input">
                                <input
                                    type="password"
                                    name="aqary-confirm-pass"
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    autoComplete="new-password"
                                    disabled={stage === "working"}
                                />
                            </div>
                        </label>
                        <p className="account-link-dialog-multi">{copy.hint}</p>
                        {failure && <p className="account-link-dialog-body account-link-dialog-error">{failure}</p>}
                    </>
                )}

                <div className="account-link-dialog-actions">
                    {stage === "done" ? (
                        <button type="button" className="account-link-dialog-primary" onClick={onClose}>{copy.close}</button>
                    ) : (
                        <>
                            <button type="button" className="account-link-dialog-ghost" onClick={onClose} disabled={stage === "working"}>{copy.cancel}</button>
                            <button type="button" className="account-link-dialog-primary" disabled={stage === "working"} onClick={handleSubmit}>{stage === "working" ? copy.working : copy.save}</button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

function AccountPage({ lang, t, profile, onSaveProfile, onBack, onLogout, metaResult = "", onChangePassword = null, onChangeAvatar = null, onAccountsChanged = null, ownerId = "" }) {
    const c = accountCopy[lang] || accountCopy.ar;
    const [form, setForm] = useState(() => ({
        name: profile.name || t.profileName,
        phone: profile.phone,
        email: profile.email,
        office: profile.office,
    }));
    const links = accountLinksCopy[lang] || accountLinksCopy.ar;
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");
    const [linkDialog, setLinkDialog] = useState(null);
    const [passwordDialog, setPasswordDialog] = useState(false);
    const avatarInputRef = useRef(null);
    const [avatarBusy, setAvatarBusy] = useState(false);
    const [avatarError, setAvatarError] = useState("");
    const [avatarPreview, setAvatarPreview] = useState("");
    const [avatarCropSrc, setAvatarCropSrc] = useState("");
    // البروفايل بيوصل من السيرفر بعد ما الصفحة بتفتح، فبنحدّث الخانات اللي هو ماغيّرهاش
    const lastSyncedProfile = useRef({
        name: profile.name || "",
        phone: profile.phone || "",
        email: profile.email || "",
        office: profile.office || "",
    });

    useEffect(() => {
        setForm((current) => {
            const next = { ...current };
            let changed = false;

            ["name", "phone", "email", "office"].forEach((key) => {
                const incoming = (profile[key] || "").toString();
                if (current[key] === lastSyncedProfile.current[key] && current[key] !== incoming) {
                    next[key] = incoming;
                    changed = true;
                }
            });

            return changed ? next : current;
        });

        lastSyncedProfile.current = {
            name: profile.name || "",
            phone: profile.phone || "",
            email: profile.email || "",
            office: profile.office || "",
        };
    }, [profile]);

    const handleAvatarFile = (event) => {
        const file = event.target.files && event.target.files[0];
        if (event.target) event.target.value = "";
        if (!file || !onChangeAvatar) return;
        setAvatarError("");
        setAvatarCropSrc(URL.createObjectURL(file));
    };

    const closeAvatarCrop = () => {
        setAvatarCropSrc((current) => {
            if (current) URL.revokeObjectURL(current);
            return "";
        });
    };

    const handleAvatarCropped = async (blob) => {
        if (!blob || !onChangeAvatar) return;
        setAvatarBusy(true);
        setAvatarError("");
        const result = await onChangeAvatar(blob);
        setAvatarBusy(false);
        if (!result || !result.ok) {
            setAvatarError(lang === "ar" ? "مش قادرين نرفع الصورة دلوقتي. جرّب تاني." : "We could not upload the photo right now. Try again.");
            return;
        }
        closeAvatarCrop();
    };
    // الحسابات الحقيقية من linked_accounts بس — مفيش أي حالة تجريبية
    const [realAccounts, setRealAccounts] = useState(() => (!SUPABASE_READY || !supabase ? [] : null));
    const [accountsRefresh, setAccountsRefresh] = useState(0);

    useEffect(() => {
        if (!SUPABASE_READY || !supabase) {
            return undefined;
        }

        // من غير صاحب الحساب منعرفش نجيب صفوفه، فمنقراش حاجة
        if (!ownerId) return undefined;

        let alive = true;
        supabase
            .from("linked_accounts")
            .select("*")
            .eq("owner_id", ownerId)
            .order("created_at", { ascending: true })
            .then(({ data, error: loadError }) => {
                if (!alive) return;
                if (loadError) {
                    console.error("Could not load the linked accounts:", loadError);
                    setRealAccounts([]);
                    return;
                }
                setRealAccounts(Array.isArray(data) ? data : []);
                // عشان شاشة التسويق تعرف على طول إن الصفحة اتغيرت
                if (onAccountsChanged) onAccountsChanged();
            });

        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- onAccountsChanged is a parent callback; adding it to deps would refetch on every parent render
    }, [accountsRefresh]);

    const realTiles = useMemo(() => {
        if (!Array.isArray(realAccounts) || realAccounts.length === 0) return null;

        const next = MARKETING_PLATFORMS.reduce((acc, platform) => {
            acc[platform.id] = [];
            return acc;
        }, {});

        // صفحة واحدة بس: أول صف فيسبوك هو صفحة النشر، وأي صف تاني بيتجاهل
        const pageRow = realAccounts.find((row) => row.platform === "facebook") || null;

        if (pageRow) {
            const label = pageRow.name || pageRow.handle || pageRow.external_id;

            next.facebook.push({
                id: pageRow.id,
                ar: label,
                en: label,
                handle: pageRow.handle || pageRow.external_id,
            });

            // حساب إنستجرام بييجي مربوط بالصفحة، فبيتعرض في تاب إنستجرام لوحده
            if (pageRow.instagram_business_account_id) {
                const instagramName = pageRow.instagram_username || pageRow.name || "Instagram";
                next.instagram.push({
                    id: `ig-${pageRow.id}`,
                    ar: instagramName,
                    en: instagramName,
                    handle: pageRow.instagram_username ? `@${pageRow.instagram_username}` : pageRow.instagram_business_account_id,
                    instagramOf: pageRow.id,
                });
            }
        }

        return next;
    }, [realAccounts]);

    // صفحة مربوطة من غير حساب إنستجرام مهني: إنستجرام بيفضل غير متصل،
    // والشاشة بتقول السبب والخطوة الناقصة بدل ما تدّعي إنه اتوصل.
    const instagramBlocked = SUPABASE_READY
        && Boolean(realTiles)
        && realTiles.facebook.length > 0
        && realTiles.instagram.length === 0;

    // الأخطاء بتظهر مودال؛ السطر تحت الفورم للنجاح بس
    const [metaErrorOpen, setMetaErrorOpen] = useState(() => Boolean(META_LINK_RESULT) && !META_SUCCESS_RESULTS.includes(META_LINK_RESULT));

    useEffect(() => {
        if (!metaErrorOpen) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") setMetaErrorOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [metaErrorOpen]);

    const metaErrorText = useMemo(
        () => (metaResult && !META_SUCCESS_RESULTS.includes(metaResult) ? metaResultNotice(metaResult, links) : ""),
        [metaResult, links],
    );

    const metaNotice = useMemo(() => {
        if (!metaResult || !META_SUCCESS_RESULTS.includes(metaResult)) return "";
        if (metaResult === "linked" && instagramBlocked) return links.linkedFacebookOnly;
        return metaResultNotice(metaResult, links);
    }, [metaResult, instagramBlocked, links]);

    // الحالة من linked_accounts بس: مفيش أي مصدر تاني للحسابات المربوطة
    const tiles = useMemo(() => {
        if (realTiles) return realTiles;
        return MARKETING_PLATFORMS.reduce((acc, platform) => {
            acc[platform.id] = [];
            return acc;
        }, {});
    }, [realTiles]);

    const platformLabel = (platformId) => {
        const platform = MARKETING_PLATFORMS.find((item) => item.id === platformId);
        if (!platform) return platformId;
        return platformId === "x" ? "X" : platform.label;
    };

    const disconnectAccount = async (platformId, accountId) => {
        const entry = (tiles[platformId] || []).find((account) => account.id === accountId);

        if (!entry) return;

        if (!SUPABASE_READY || !supabase) {
            setError(links.disconnectFailed);
            return;
        }

        setNotice("");
        setError("");

        const { error: disconnectError } = entry.instagramOf
            ? await supabase
                .from("linked_accounts")
                .update({ instagram_business_account_id: null, instagram_username: null })
                .eq("id", entry.instagramOf)
                .eq("owner_id", ownerId)
            : await supabase
                .from("linked_accounts")
                .delete()
                .eq("id", entry.id)
                .eq("owner_id", ownerId);

        if (disconnectError) {
            console.error("Could not disconnect the account:", disconnectError);
            setError(links.disconnectFailed);
            return;
        }

        setAccountsRefresh((current) => current + 1);
        if (onAccountsChanged) onAccountsChanged();
    };

    const update = (key) => (event) => {
        setForm((current) => ({ ...current, [key]: event.target.value }));
        setNotice("");
        setError("");
    };

    const handleSave = (event) => {
        event.preventDefault();
        const email = form.email.trim();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError(c.invalidEmail);
            return;
        }
        onSaveProfile({
            ...profile,
            name: form.name.trim(),
            phone: form.phone.trim(),
            email,
            office: form.office.trim(),
        });
        setNotice(c.saved);
    };

    const handleCancel = () => {
        setForm({
            name: profile.name || t.profileName,
            phone: profile.phone,
            email: profile.email,
            office: profile.office,
        });
        setNotice("");
        setError("");
        onBack();
    };

    const shownName = form.name.trim() || t.profileName;
    const initials = getInitials(shownName, "AS");

    return (
        <form className="account-page" onSubmit={handleSave} noValidate>
            <div className="account-head">
                <button type="button" className="account-back" onClick={handleCancel} aria-label={c.back}>
                    <span className="account-back-icon"><Icon name="chevron" size={18} /></span>
                </button>
                <h1>{c.title}</h1>
            </div>

            <section className="account-card account-hero">
                <div className="account-avatar-wrap">
                    <button
                        type="button"
                        className={`account-avatar${profile.avatarUrl ? " is-clickable" : ""}`}
                        onClick={() => {
                            if (profile.avatarUrl) setAvatarPreview(profile.avatarUrl);
                            else if (avatarInputRef.current) avatarInputRef.current.click();
                        }}
                        aria-label={c.changePhoto}
                    >
                        {profile.avatarUrl
                            ? <img src={profile.avatarUrl} alt="" />
                            : initials}
                    </button>
                </div>
                <div className="account-hero-copy">
                    <strong>{shownName}</strong>
                    <small>{t.profileRole}{form.office.trim() ? ` · ${form.office.trim()}` : ""}</small>
                    {avatarError && <small className="account-avatar-error">{avatarError}</small>}
                </div>
                <button type="button" className="account-ghost-button" onClick={() => avatarInputRef.current && avatarInputRef.current.click()} disabled={avatarBusy}>
                    {avatarBusy ? (lang === "ar" ? "بنجهز..." : "Working...") : c.changePhoto}
                </button>
                <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleAvatarFile}
                />
            </section>

            <div className="account-grid">
                <section className="account-card account-main-card">
                    <div className="account-card-title">
                        <h2>{c.personal}</h2>
                        <p>{c.personalSub}</p>
                    </div>
                    <div className="account-fields">
                        <label className="account-field">
                            <span>{c.fullName}</span>
                            <div className="account-input">
                                <Icon name="users" size={17} />
                                <input value={form.name} onChange={update("name")} placeholder={c.namePh} autoComplete="name" />
                            </div>
                        </label>
                        <label className="account-field">
                            <span>{c.phone}</span>
                            <div className="account-input">
                                <Icon name="message-circle" size={17} />
                                <input dir="ltr" type="tel" value={form.phone} onChange={update("phone")} placeholder="+20 100 123 4567" autoComplete="tel" />
                            </div>
                        </label>
                        <label className="account-field">
                            <span>{c.email}</span>
                            <div className={`account-input ${error ? "account-input-error" : ""}`}>
                                <Icon name="send" size={17} />
                                <input dir="ltr" type="email" value={form.email} onChange={update("email")} placeholder="name@example.com" autoComplete="email" />
                            </div>
                            {error && <em className="account-error">{error}</em>}
                        </label>
                        <label className="account-field">
                            <span>{c.office}</span>
                            <div className="account-input">
                                <Icon name="building" size={17} />
                                <input value={form.office} onChange={update("office")} placeholder={c.officePh} autoComplete="organization" />
                            </div>
                        </label>
                    </div>
                </section>

                <div className="account-side">
                    <section className="account-card">
                        <div className="account-card-title">
                            <h2>{c.security}</h2>
                            <p>{c.securitySub}</p>
                        </div>
                        <button type="button" className="account-row account-row-button" onClick={() => setPasswordDialog(true)}>
                            <span className="account-row-icon"><Icon name="shield" size={19} /></span>
                            <div className="account-row-copy">
                                <strong>{c.changePassword}</strong>
                                <small>{c.changePasswordSub}</small>
                            </div>
                            <span className="account-row-chevron"><Icon name="chevron" size={16} /></span>
                        </button>
                        <button type="button" className="account-row account-row-button account-row-danger" onClick={onLogout}>
                            <span className="account-row-icon"><Icon name="log-out" size={19} /></span>
                            <div className="account-row-copy">
                                <strong>{c.logout}</strong>
                                <small>{c.logoutSub}</small>
                            </div>
                            <span className="account-row-chevron"><Icon name="chevron" size={16} /></span>
                        </button>
                    </section>
                </div>

                <section className="account-card account-links-card">
                    <div className="account-card-title">
                        <h2>{links.title}</h2>
                        <p>{links.subtitle}</p>
                    </div>
                    <div className="account-link-list">
                        {MARKETING_PLATFORMS.map((platform) => {
                            const accounts = tiles[platform.id] || [];
                            const isLinked = accounts.length > 0;
                            // تيك توك وإكس بيظهروا هنا بس، مقفولين، عشان يبان إنهم جايين
                            const notReady = platform.id === "tiktok" || platform.id === "x";
                            // إنستجرام ملوش ربط لوحده: حالته بتيجي من صفحة فيسبوك المربوطة
                            const isInstagram = platform.id === "instagram";
                            return (
                                <article className={`account-link-tile ${isLinked ? "is-linked" : ""} ${notReady ? "is-not-ready" : ""}`} key={platform.id}>
                                    <div className="account-link-tile-head">
                                        <span className={`marketing-platform-mark ${platform.id}`}><PlatformLogo platform={platform.id} size={19} /></span>
                                        <div className="account-link-tile-title">
                                            <strong>{platformLabel(platform.id)}</strong>
                                            <small>{notReady
                                                ? links.soonHint
                                                : isLinked
                                                    ? links.accountsConnected(accounts.length)
                                                    : (isInstagram ? links.instagramHint : links.hint)}</small>
                                        </div>
                                        {notReady
                                            ? <span className="account-link-status is-soon">{links.soon}</span>
                                            : <span className={`account-link-status ${isLinked ? "is-on" : ""}`}><i />{isLinked ? links.connected : links.notConnected}</span>}
                                    </div>

                                    {isLinked && !notReady && (
                                        <ul className="account-link-accounts">
                                            {accounts.map((account) => (
                                                <li className="account-link-account" key={account.id}>
                                                    <span className="account-link-account-avatar" aria-hidden="true">{accountInitial(account, lang)}</span>
                                                    <div className="account-link-account-copy">
                                                        <strong>
                                                            <span className="account-link-account-name">{lang === "ar" ? account.ar : account.en}</span>
                                                        </strong>
                                                        <small dir="auto">{account.handle}</small>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="account-link-account-action"
                                                        onClick={() => disconnectAccount(platform.id, account.id)}
                                                    >
                                                        {links.disconnect}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    <div className="account-link-tile-foot">
                                        {notReady ? (
                                            <button type="button" className="account-link-action is-soon" disabled>{links.soon}</button>
                                        ) : isInstagram && isLinked ? (
                                            <span className="account-link-single">{links.instagramOnPage}</span>
                                        ) : isLinked ? (
                                            <span className="account-link-single">{links.singlePageNote}</span>
                                        ) : (
                                            <button
                                                type="button"
                                                className="account-link-action is-connect"
                                                onClick={() => setLinkDialog({ platformId: platform.id })}
                                            >
                                                {links.connect}
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            </div>

            <div className="account-actions">
                {(notice || metaNotice) && (
                    <span className="account-notice">
                        <Icon name={metaNotice && metaNotice === links.linkedFacebookOnly ? "info" : "check"} size={16} />
                        {notice || metaNotice}
                    </span>
                )}
                <button type="button" className="account-cancel" onClick={handleCancel}>{c.cancel}</button>
                <button type="submit" className="account-save">{c.save}</button>
            </div>

            {avatarCropSrc && (
                <AvatarCropper
                    key={avatarCropSrc}
                    src={avatarCropSrc}
                    lang={lang}
                    busy={avatarBusy}
                    error={avatarError}
                    onCancel={closeAvatarCrop}
                    onConfirm={handleAvatarCropped}
                />
            )}

            {avatarPreview && (
                <div className="avatar-lightbox" role="presentation" onClick={() => setAvatarPreview("")}>
                    <img src={avatarPreview} alt="" />
                </div>
            )}

            {passwordDialog && onChangePassword && (
                <ChangePasswordDialog
                    lang={lang}
                    onChangePassword={onChangePassword}
                    onClose={() => setPasswordDialog(false)}
                />
            )}

            {metaErrorOpen && (
                <div className="account-link-scrim" role="presentation" onClick={() => setMetaErrorOpen(false)}>
                    <div
                        className="account-link-dialog account-error-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="account-error-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="account-link-dialog-head">
                            <span className="account-error-mark"><Icon name="info" size={20} /></span>
                            <div>
                                <h2 id="account-error-title">{metaResult === "no_page" ? links.noPageTitle : links.linkErrorTitle}</h2>
                            </div>
                        </div>
                        <p className="account-link-dialog-body">{metaErrorText}</p>
                        <div className="account-link-dialog-actions">
                            {metaResult === "no_page" && (
                                <button
                                    type="button"
                                    className="account-link-dialog-primary"
                                    onClick={() => window.open("https://www.facebook.com/pages/create", "_blank", "noopener,noreferrer")}
                                >
                                    {links.createPage}
                                </button>
                            )}
                            <button type="button" className="account-link-dialog-ghost" onClick={() => setMetaErrorOpen(false)}>
                                {links.cancel}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {linkDialog && (
                <AccountLinkDialog
                    platform={linkDialog.platformId}
                    copy={links}
                    onClose={() => setLinkDialog(null)}
                />
            )}
        </form>
    );
}

function Sidebar({ active, setActive, openProperties, lang, open, setOpen, t, onLogout, accounts = [], currentAccountId = "", onSwitchAccount = null, onAddAccount = null, onRefreshAccounts = null }) {
    const [accountsOpen, setAccountsOpen] = useState(false);
    const workspaceBlockRef = useRef(null);
    // الحسابات التانية اللي بنبدّل لها بضغطة من الكارت نفسه (زي فيسبوك)
    const otherAccounts = accounts.filter((account) => account.id !== currentAccountId).slice(0, 2);

    // قايمة الحسابات بتتقفل أول ما تدوس بره
    useEffect(() => {
        if (!accountsOpen) return undefined;
        const handlePointerDown = (event) => {
            if (workspaceBlockRef.current && !workspaceBlockRef.current.contains(event.target)) setAccountsOpen(false);
        };
        document.addEventListener("mousedown", handlePointerDown);
        return () => document.removeEventListener("mousedown", handlePointerDown);
    }, [accountsOpen]);
    const isArabic = lang === "ar";

    return (
        <>
            {open && <button className="mobile-scrim" onClick={() => setOpen(false)} aria-label={t.sidebarClose} />}
            <aside className={`sidebar ${open ? "sidebar-open" : "sidebar-closed"}`}>
                <div className="brand">
                    <div className="brand-mark" style={{ background: "transparent", boxShadow: "none", border: "none" }}><img src={aqaryLogo} alt="AQARY" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} /></div>
                    <div className="brand-copy">
                        <strong>AQARY</strong>
                        <small>{t.brandSub}</small>
                    </div>
                    <span className="brand-status" />
                </div>

                <div className="workspace-block" ref={workspaceBlockRef}>
                    <div
                        className="workspace-switch account-open"
                        role="button"
                        tabIndex={0}
                        onClick={() => { setAccountsOpen(false); setActive("account"); setOpen(false); }}
                        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setAccountsOpen(false); setActive("account"); setOpen(false); } }}
                    >
                        <div className="workspace-avatar">{t.profileAvatar ? <img src={t.profileAvatar} alt="" /> : (t.profileInitials || "AS")}</div>
                        <div className="workspace-copy">
                            <strong>{t.workspace}</strong>
                            <small>{t.profileName}</small>
                        </div>
                        {otherAccounts.length > 0 && (
                            <span className="workspace-quick-switch">
                                {otherAccounts.map((account) => {
                                    const label = account.name || account.email || (lang === "ar" ? "حساب" : "Account");
                                    return (
                                        <button
                                            type="button"
                                            key={account.id}
                                            className="workspace-quick-avatar"
                                            title={lang === "ar" ? `تبديل إلى ${label}` : `Switch to ${label}`}
                                            aria-label={lang === "ar" ? `تبديل إلى ${label}` : `Switch to ${label}`}
                                            onClick={(event) => { event.stopPropagation(); if (onSwitchAccount) onSwitchAccount(account); }}
                                        >
                                            {account.avatar ? <img src={account.avatar} alt="" /> : getInitials(label, "A")}
                                        </button>
                                    );
                                })}
                            </span>
                        )}
                        <button
                            type="button"
                            className={`workspace-chevron ${accountsOpen ? "is-open" : ""}`}
                            aria-expanded={accountsOpen}
                            aria-label={lang === "ar" ? "الحسابات" : "Accounts"}
                            onClick={(event) => {
                                event.stopPropagation();
                                if (onRefreshAccounts) onRefreshAccounts();
                                setAccountsOpen((value) => !value);
                            }}
                        >
                            <Icon name="chevron" size={15} />
                        </button>
                    </div>

                    {accountsOpen && (
                        <div className="account-switcher" role="menu">
                            <div className="account-switcher-head">{lang === "ar" ? "الحسابات" : "Accounts"}</div>
                            {accounts.map((account) => {
                                const isCurrent = account.id === currentAccountId;
                                const label = account.name || account.email || (lang === "ar" ? "حساب" : "Account");
                                return (
                                    <button
                                        type="button"
                                        role="menuitem"
                                        key={account.id}
                                        className={`account-switcher-row ${isCurrent ? "is-current" : ""}`}
                                        onClick={() => {
                                            setAccountsOpen(false);
                                            if (!isCurrent && onSwitchAccount) onSwitchAccount(account);
                                        }}
                                    >
                                        <span className="account-switcher-avatar">{account.avatar ? <img src={account.avatar} alt="" /> : getInitials(label, "A")}</span>
                                        <span className="account-switcher-copy">
                                            <strong>{label}</strong>
                                            {account.email ? <small>{account.email}</small> : null}
                                        </span>
                                        {isCurrent && <span className="account-switcher-check"><Icon name="check" size={15} /></span>}
                                    </button>
                                );
                            })}
                            <button
                                type="button"
                                role="menuitem"
                                className="account-switcher-add"
                                onClick={() => { setAccountsOpen(false); if (onAddAccount) onAddAccount(); }}
                            >
                                <span className="account-switcher-plus"><Icon name="plus" size={14} /></span>
                                <span>{lang === "ar" ? "إضافة حساب" : "Add account"}</span>
                            </button>
                            <button
                                type="button"
                                role="menuitem"
                                className="account-switcher-manage"
                                onClick={() => { setAccountsOpen(false); setActive("account"); setOpen(false); }}
                            >
                                {lang === "ar" ? "إدارة الحساب" : "Manage account"}
                            </button>
                        </div>
                    )}
                </div>

                <div className="sidebar-label">{t.mainMenu}</div>

                <nav className="navigation">
                    {navigation.map((item) => (
                        <button
                            key={item.id}
                            className={`nav-link ${active === item.id ? "active" : ""}`}
                            onClick={() => {
                                if (item.id === "properties" && openProperties) openProperties("list");
                                else setActive(item.id);
                                setOpen(false);
                            }}
                        >
                            <span className="nav-link-icon"><Icon name={item.icon} size={19} /></span>
                            <span className="nav-link-text">{isArabic ? item.ar : item.en}</span>
                            {active === item.id && <span className="nav-active-mark" />}
                            {item.id === "marketing" && <span className="nav-ai">ADS</span>}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-plan">
                        <div className="plan-topline">
                            <span>{isArabic ? "منصة AQARY" : "AQARY Platform"}</span>
                        </div>
                        <strong>{isArabic ? "رحلتك العقارية تبدأ هنا" : "Your real estate journey starts here"}</strong>
                        <p>{isArabic ? "كل استفسار مهم، وكل عميل يستحق المتابعة." : "Every inquiry matters. Every lead deserves attention."}</p>
                    </div>

                    <button
                        className="logout-button"
                        onClick={onLogout}
                        type="button"
                    >
                        <Icon name="log-out" size={18} />
                        <span>{isArabic ? "تسجيل الخروج" : "Log out"}</span>
                    </button>
                </div>
            </aside>
        </>
    );
}

const AQARLY_MEDIA_DB = "aqarly_media_db";
const AQARLY_MEDIA_STORE = "property_media";
let aqarlyMediaDbPromise = null;

function openAqarlyMediaDb() {
    if (aqarlyMediaDbPromise) return aqarlyMediaDbPromise;

    aqarlyMediaDbPromise = new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            aqarlyMediaDbPromise = null;
            reject(new Error("IndexedDB is not available in this browser"));
            return;
        }

        const request = window.indexedDB.open(AQARLY_MEDIA_DB, 1);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(AQARLY_MEDIA_STORE)) {
                db.createObjectStore(AQARLY_MEDIA_STORE, { keyPath: "id" });
            }
        };
        request.onsuccess = () => {
            const db = request.result;
            db.onversionchange = () => {
                db.close();
                aqarlyMediaDbPromise = null;
            };
            resolve(db);
        };
        request.onerror = () => {
            aqarlyMediaDbPromise = null;
            reject(request.error || new Error("Could not open media storage"));
        };
    });

    return aqarlyMediaDbPromise;
}

async function saveAqarlyMediaBlob(id, blob) {
    const db = await openAqarlyMediaDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(AQARLY_MEDIA_STORE, "readwrite");
        transaction.objectStore(AQARLY_MEDIA_STORE).put({ id, blob });
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error || new Error("Could not save media"));
        transaction.onabort = () => reject(transaction.error || new Error("Media save was cancelled"));
    });
}

async function getAqarlyMediaBlob(id) {
    if (!id) return null;
    const db = await openAqarlyMediaDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(AQARLY_MEDIA_STORE, "readonly");
        const request = transaction.objectStore(AQARLY_MEDIA_STORE).get(id);
        request.onsuccess = () => resolve(request.result?.blob || null);
        request.onerror = () => reject(request.error || new Error("Could not load media"));
        transaction.onerror = () => reject(transaction.error || new Error("Could not read media"));
    });
}

const PROPERTY_MEDIA_BUCKET = "property-media";
// الفيديو ليه بكت لوحده لأن بكت الصور مقفول على JPEG
const PROPERTY_VIDEO_BUCKET = "property-video";
// سقف البكت على الخطة المجانية. مش بنرفض بيه: بنعيد ترميز الفيديو عشان يدخل تحته
const PROPERTY_VIDEO_MAX_BYTES = 50 * 1024 * 1024;
const PROPERTY_VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
// السقف الحقيقي هو حجم الملف. الدقيقة هي الشرح اللي البروكر يفهمه،
// وبترفع مع الباقة: البايتات ثابتة هنا، والدقيقة كمان.
const PROPERTY_VIDEO_MAX_SECONDS = 60;

// أي صورة بتروح للتخزين لازم تكون JPEG حقيقي (مش امتداد متغيّر)
async function blobToJpeg(blob) {
    if (!blob) return null;
    if (blob.type === "image/jpeg") return blob;

    const objectUrl = URL.createObjectURL(blob);
    try {
        const image = await new Promise((resolve, reject) => {
            const element = new Image();
            element.onload = () => resolve(element);
            element.onerror = reject;
            element.src = objectUrl;
        });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, image.naturalWidth);
        canvas.height = Math.max(1, image.naturalHeight);
        const context = canvas.getContext("2d");
        if (!context) return null;
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);
        return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    } catch (error) {
        console.error("Could not convert the photo to JPEG:", error);
        return null;
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

async function mediaItemBlob(item) {
    if (!item) return null;
    if (item.blob) return item.blob;
    if (item.dataUrl) {
        const response = await fetch(item.dataUrl);
        return response.blob();
    }
    if (item.id) return getAqarlyMediaBlob(item.id);
    return null;
}

// بيرفع صور العقار للبكت الخاص، وبيسجّل مسارها في property_media
// بنقرأ مدة الفيديو من غير ما نرفعه
function readVideoDuration(file) {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(file);
        const video = document.createElement("video");
        video.preload = "metadata";
        video.muted = true;
        const done = (value) => {
            URL.revokeObjectURL(url);
            resolve(value);
        };
        video.onloadedmetadata = () => done(Number.isFinite(video.duration) ? video.duration : 0);
        video.onerror = () => done(0);
        video.src = url;
    });
}

// قص أول N ثانية من فيديو. ده إعادة ترميز حقيقية في المتصفح (MediaRecorder)،
// مش نسخ للستريم: بياخد وقت زي مدة الفيديو نفسه وبيقلل الجودة شوية.
async function trimVideoFile(file, seconds, maxBytes) {
    if (typeof MediaRecorder === "undefined") return null;

    const mimeType = ["video/mp4", "video/webm"].find(
        (type) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type)
    );
    if (!mimeType) return null;

    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";

    const ready = await new Promise((resolve) => {
        video.onloadedmetadata = () => resolve(true);
        video.onerror = () => resolve(false);
    });

    if (!ready || !video.videoWidth) {
        URL.revokeObjectURL(url);
        return null;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context || typeof canvas.captureStream !== "function") {
        URL.revokeObjectURL(url);
        return null;
    }

    const stream = canvas.captureStream(30);
    const targetBits = Math.max(800000, Math.floor((maxBytes * 0.85 * 8) / seconds));

    // صوت الفيديو: بنوصّل عنصر الفيديو بالرسم البياني للصوت وناخد منه تراك.
    // مش بنوصّله بالسماعات، فمفيش صوت بيطلع للمستخدم وقت القص.
    let audioContext = null;
    let hasAudio = false;
    try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (AudioCtor) {
            audioContext = new AudioCtor();
            const source = audioContext.createMediaElementSource(video);
            const destination = audioContext.createMediaStreamDestination();
            source.connect(destination);
            const [audioTrack] = destination.stream.getAudioTracks();
            if (audioTrack) {
                stream.addTrack(audioTrack);
                hasAudio = true;
            }
            video.muted = false;
            video.volume = 1;
        }
    } catch (error) {
        console.warn("Could not capture the video audio while trimming:", error);
    }

    let recorder = null;
    try {
        recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: targetBits });
    } catch {
        URL.revokeObjectURL(url);
        return null;
    }

    const chunks = [];
    const finished = new Promise((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
        recorder.ondataavailable = (event) => {
            if (event.data && event.data.size) chunks.push(event.data);
        };
    });

    recorder.start(500);
    video.currentTime = 0;

    let stopped = false;
    const drawFrame = () => {
        if (stopped) return;
        if (video.currentTime >= seconds || video.ended) {
            stopped = true;
            recorder.stop();
            video.pause();
            return;
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        requestAnimationFrame(drawFrame);
    };

    try {
        await video.play();
        requestAnimationFrame(drawFrame);
    } catch {
        recorder.stop();
        URL.revokeObjectURL(url);
        return null;
    }

    const blob = await finished;
    URL.revokeObjectURL(url);
    if (audioContext) audioContext.close().catch(() => { });
    if (!blob || !blob.size) return null;
    blob.hasAudio = hasAudio;
    return blob;
}

// امتداد الفيديو زي ما الموبايل بعته (mp4 من أندرويد، mov من آيفون)
function videoExtension(type, name) {
    const fromName = String(name || "").split(".").pop().toLowerCase();
    if (["mp4", "mov", "webm", "m4v"].includes(fromName)) return fromName === "m4v" ? "mp4" : fromName;
    if (type === "video/quicktime") return "mov";
    if (type === "video/webm") return "webm";
    return "mp4";
}

// الفورم هو المرجع: بيرفع الجديد، ويحافظ على اللي موجود، ويشيل اللي اتشال
// من الجدول ومن التخزين كمان، عشان الصورة المحذوفة ما ترجعش تاني بعد الريفريش.
async function syncPropertyMedia(ownerId, propertyId, items) {
    const failed = [];
    if (!supabase || !ownerId || !propertyId) return { failed };
    // لو القائمة نفسها مش موجودة منمسحش. إنما فاضية معناها المستخدم شال كل حاجة، وده حذف مقصود.
    if (!Array.isArray(items)) return { failed };

    const finalRows = [];
    let position = 0;

    for (const item of items) {
        if (item.storagePath) {
            finalRows.push({ path: item.storagePath, kind: item.type === "video" ? "video" : "image", position });
            position += 1;
            continue;
        }

        const blob = await mediaItemBlob(item);
        if (!blob) continue;

        const name = String(item.id || `media-${Date.now()}-${position}`).replace(/[^a-zA-Z0-9_-]/g, "");

        if (item.type === "video") {
            const contentType = blob.type || item.mimeType || "video/mp4";
            if (!PROPERTY_VIDEO_TYPES.includes(contentType)) {
                failed.push({ name: item.name || name, reason: "unsupported_video" });
                continue;
            }
            if (blob.size > PROPERTY_VIDEO_MAX_BYTES) {
                failed.push({ name: item.name || name, reason: "too_large" });
                continue;
            }

            const path = `${ownerId}/${propertyId}/${name}.${videoExtension(contentType, item.name)}`;
            const { error } = await supabase
                .storage
                .from(PROPERTY_VIDEO_BUCKET)
                .upload(path, blob, { contentType, upsert: true });

            if (error) {
                console.error("Could not upload the property video:", error);
                failed.push({ name: item.name || name, reason: "upload_failed" });
                continue;
            }

            finalRows.push({ path, kind: "video", position });
            position += 1;
            continue;
        }

        const jpeg = await blobToJpeg(blob);
        if (!jpeg) continue;

        const path = `${ownerId}/${propertyId}/${name}.jpg`;
        const { error } = await supabase
            .storage
            .from(PROPERTY_MEDIA_BUCKET)
            .upload(path, jpeg, { contentType: "image/jpeg", upsert: true });

        if (error) {
            console.error("Could not upload the property photo:", error);
            failed.push({ name: item.name || name, reason: "upload_failed" });
            continue;
        }

        finalRows.push({ path, kind: "image", position });
        position += 1;
    }

    // فيه عناصر في الفورم بس مفيش ولا واحد اتجهز؟ يبقى الرفع فشل، ومنمسحش حاجة
    if (!finalRows.length && items.length) return { failed };

    const keep = new Set(finalRows.map((row) => row.path));

    const { data: existingRows, error: readError } = await supabase
        .from("property_media")
        .select("id, path")
        .eq("property_id", propertyId)
        .eq("owner_id", ownerId);

    if (readError) console.error("Could not read the property media rows:", readError);

    const existing = Array.isArray(existingRows) ? existingRows : [];
    const stale = existing.filter((row) => !keep.has(row.path));

    if (stale.length) {
        const { error: deleteError } = await supabase
            .from("property_media")
            .delete()
            .in("id", stale.map((row) => row.id))
            .eq("owner_id", ownerId);

        if (deleteError) console.error("Could not delete the removed media rows:", deleteError);

        const isVideoPath = (path) => /\.(mp4|mov|webm|m4v)$/i.test(String(path));
        const staleImages = stale.filter((row) => !isVideoPath(row.path)).map((row) => row.path);
        const staleVideos = stale.filter((row) => isVideoPath(row.path)).map((row) => row.path);

        if (staleImages.length) await supabase.storage.from(PROPERTY_MEDIA_BUCKET).remove(staleImages);
        if (staleVideos.length) await supabase.storage.from(PROPERTY_VIDEO_BUCKET).remove(staleVideos);
    }

    const existingByPath = new Map(existing.map((row) => [row.path, row.id]));
    const newRows = finalRows.filter((row) => !existingByPath.has(row.path));

    if (newRows.length) {
        const { error: insertError } = await supabase.from("property_media").insert(newRows.map((row) => ({
            owner_id: ownerId,
            property_id: propertyId,
            path: row.path,
            url: row.path,
            kind: row.kind,
            position: row.position,
        })));

        if (insertError) console.error("Could not save the media rows:", insertError);
    }

    for (const row of finalRows) {
        const existingId = existingByPath.get(row.path);
        if (!existingId) continue;
        await supabase.from("property_media").update({ position: row.position }).eq("id", existingId).eq("owner_id", ownerId);
    }

    const cover = finalRows.find((row) => row.kind === "image") || finalRows[0];
    if (cover) {
        await supabase.from("properties").update({ cover_path: cover.path }).eq("id", propertyId).eq("owner_id", ownerId);
    } else if (!items.length) {
        // اتحذف كل حاجة: لازم الغلاف يتمسح كمان، وإلا المعاينة هتفضل بتحاول تجيب ملف مش موجود
        await supabase.from("properties").update({ cover_path: null }).eq("id", propertyId).eq("owner_id", ownerId);
    }

    return { failed };
}

// لينك موقّت للوسيط المخزّن على سوبابيز (البكتين خاصين، مفيش لينك ثابت)
async function signedMediaUrl(path) {
    if (!supabase || !path) return "";
    const bucket = /\.(mp4|mov|webm|m4v)$/i.test(String(path)) ? PROPERTY_VIDEO_BUCKET : PROPERTY_MEDIA_BUCKET;
    try {
        const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
        if (error) {
            console.error("Could not sign the media link:", error);
            return "";
        }
        return data?.signedUrl || "";
    } catch (error) {
        console.error("Could not sign the media link:", error);
        return "";
    }
}

// بنقرأ وسائط العقار من السيرفر ونوقّع لها لينكات، عشان تفضل ظاهرة بعد أي حفظ أو تحديث
async function loadPropertyMedia(ownerId, propertyId) {
    if (!supabase || !propertyId || !ownerId) return [];
    const { data: rows, error } = await supabase
        .from("property_media")
        .select("id, path, kind, position")
        .eq("property_id", propertyId)
        .eq("owner_id", ownerId)
        .order("position", { ascending: true });

    if (error) {
        console.error("Could not load the property media:", error);
        return [];
    }

    const list = Array.isArray(rows) ? rows : [];
    if (!list.length) return [];

    const signed = await Promise.all(list.map((row) => signedMediaUrl(row.path)));
    return list.map((row, index) => ({
        id: row.id || `stored-${index}`,
        type: row.kind === "video" ? "video" : "image",
        storagePath: row.path,
        previewUrl: signed[index] || "",
    }));
}

async function deleteAqarlyMediaBlob(id) {
    if (!id) return;
    const db = await openAqarlyMediaDb();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(AQARLY_MEDIA_STORE, "readwrite");
        transaction.objectStore(AQARLY_MEDIA_STORE).delete(id);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error || new Error("Could not delete media"));
    });
}

function toStoredMediaMetadata(item) {
    const stored = {};
    Object.keys(item || {}).forEach((key) => {
        // previewUrl and url can be temporary object URLs; never persist them.
        // Keep dataUrl for legacy properties that already stored inline media.
        if (key !== "previewUrl" && key !== "url") {
            stored[key] = item[key];
        }
    });
    return stored;
}

function isVideoMedia(item) {
    return item?.type === "video" || String(item?.mimeType || item?.mime || "").startsWith("video/");
}

function getPropertyMediaItems(property) {
    if (Array.isArray(property?.media) && property.media.length) {
        return property.media.map((item, index) => ({
            ...item,
            id: item.id || `media-${property?.id || "property"}-${index}`,
            type: item.type || (isVideoMedia(item) ? "video" : "image"),
        }));
    }

    const legacyPhotos = Array.isArray(property?.photos) ? property.photos : [];
    return legacyPhotos.map((photo, index) => {
        if (typeof photo === "string") {
            return { id: `legacy-${property?.id || "property"}-${index}`, name: `Photo ${index + 1}`, type: "image", dataUrl: photo };
        }
        return {
            ...photo,
            id: photo.id || `legacy-${property?.id || "property"}-${index}`,
            type: photo.type || (isVideoMedia(photo) ? "video" : "image"),
            dataUrl: photo.dataUrl || photo.url || "",
        };
    });
}

function compressPropertyImage(file) {
    return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();
        const cleanup = () => URL.revokeObjectURL(objectUrl);

        image.onload = () => {
            try {
                const maxDimension = 1600;
                const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const context = canvas.getContext("2d");
                if (!context) throw new Error("Image canvas is not available");
                // خلفية بيضا الأول: JPEG مفيهوش شفافية، وبدون كده الشفاف يطلع أسود
                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                // JPEG حقيقي: إنستجرام مش بيقبل غير JPEG، فالتحويل بيحصل هنا
                canvas.toBlob((jpegBlob) => {
                    cleanup();
                    resolve(jpegBlob || file);
                }, "image/jpeg", 0.88);
            } catch {
                cleanup();
                resolve(file);
            }
        };

        image.onerror = () => {
            cleanup();
            resolve(file);
        };
        image.src = objectUrl;
    });
}

// مسودة إضافة العقار: بتتحفظ عشان الريفريش ميمسحش اللي هو كاتبه
const PROPERTY_DRAFT_KEY = "aqarly_property_draft";
const readPropertyDraft = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(PROPERTY_DRAFT_KEY) || "null");
        return saved && typeof saved === "object" ? saved : null;
    } catch (error) {
        console.error("Could not load the property draft:", error);
        return null;
    }
};

const PROPERTY_STATUS_LABELS = {
    ar: { all: "الكل", available: "متاح", reserved: "محجوز", sold: "تم البيع", rented: "مؤجر" },
    en: { all: "All", available: "Available", reserved: "Reserved", sold: "Sold", rented: "Rented" },
};

// بحث ذكي على الخريطة (Photon) — بيكمّل أسماء المناطق والكمبوندات
const hasArabicText = (value) => /[\u0600-\u06FF]/.test(String(value || ""));

// بنجهّز أجزاء الاسم: لو الكلام اللي اتكتب عربي، منسيبش أجزاء لاتينية
const placeLabelParts = (parts, lang) => {
    const seen = new Set();
    return parts
        .filter((part) => typeof part === "string" && part.trim())
        .map((part) => part.trim())
        .filter((part) => (lang === "ar" ? hasArabicText(part) : true))
        .filter((part) => (seen.has(part) ? false : (seen.add(part), true)))
        .slice(0, 3);
};

const photonFeatureLabel = (feature, lang = "en") => {
    const p = feature?.properties || {};
    const parts = placeLabelParts([p.name, p.street, p.district || p.locality, p.city || p.county, p.state], lang);
    return parts.join(" · ");
};

// حدود مصر: عشان البحث ميجبش "العاصمة" من اليابان
const EGYPT_BBOX = "24.6,22.0,36.9,31.7";

const photonSearchPlaces = async (value, lang = "en") => {
    const text = String(value || "").trim();
    if (text.length < 3) return [];
    try {
        const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&limit=8&lat=30.0444&lon=31.2357&bbox=${EGYPT_BBOX}`);
        const data = await response.json();
        const features = Array.isArray(data?.features) ? data.features : [];
        return features
            .map((feature) => {
                const coordinates = feature?.geometry?.coordinates || [];
                return { label: photonFeatureLabel(feature, lang), lat: Number(coordinates[1]), lng: Number(coordinates[0]) };
            })
            .filter((item) => item.label);
    } catch (error) {
        console.error("Could not search places:", error);
        return [];
    }
};

// مصدر تاني للبحث (OpenStreetMap) — بيقبل اللغة، فبيرجّع الأسماء العربية بالعربي
let lastNominatimSearchAt = 0;

// ثانية بين كل طلب واللي بعده لمصدر OpenStreetMap (شرط استخدامهم)
const waitForNominatimSlot = async () => {
    const wait = Math.max(0, 1100 - (Date.now() - lastNominatimSearchAt));
    if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
    lastNominatimSearchAt = Date.now();
};

const nominatimSearchPlaces = async (text, lang) => {
    await waitForNominatimSlot();
    try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(text)}&countrycodes=eg&limit=8&addressdetails=1&accept-language=${lang}`;
        const response = await fetch(url);
        const data = await response.json();
        return (Array.isArray(data) ? data : [])
            .map((row) => {
                const a = row?.address || {};
                const parts = placeLabelParts(
                    [row.name, a.road || a.suburb || a.neighbourhood, a.city_district || a.city || a.town || a.village, a.state],
                    lang,
                );
                return { label: parts.join(" · ") || String(row?.display_name || ""), lat: Number(row.lat), lng: Number(row.lon) };
            })
            .filter((item) => item.label);
    } catch (error) {
        console.error("Could not search the second place source:", error);
        return [];
    }
};

// البحث الموحّد: لغته على حسب اللي انت كاتبه، وبيجمع المصدرين مع بعض
const searchPlaces = async (value) => {
    const text = String(value || "").trim();
    if (text.length < 3) return [];
    const lang = hasArabicText(text) ? "ar" : "en";
    const settled = await Promise.allSettled([photonSearchPlaces(text, lang), nominatimSearchPlaces(text, lang)]);
    const merged = [];
    settled.forEach((result) => {
        if (result.status === "fulfilled" && Array.isArray(result.value)) merged.push(...result.value);
    });
    const seenLabels = new Set();
    const seenPoints = [];
    const unique = [];
    for (const item of merged) {
        if (!item?.label) continue;
        const key = item.label.replace(/\s+/g, " ").trim();
        if (seenLabels.has(key)) continue;
        if (seenPoints.some(([lat, lng]) => Math.abs(lat - item.lat) < 0.005 && Math.abs(lng - item.lng) < 0.005)) continue;
        seenLabels.add(key);
        seenPoints.push([item.lat, item.lng]);
        unique.push(item);
        if (unique.length >= 7) break;
    }
    return unique;
};

// الاسم العربي للمكان: الشارع/الحي · المدينة · المحافظة
const arabicPlaceName = async (lat, lng) => {
    try {
        await waitForNominatimSlot();
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&accept-language=ar`);
        const data = await response.json();
        const a = data?.address || {};
        const parts = [
            a.road || a.pedestrian || a.suburb || a.neighbourhood,
            a.suburb || a.city_district || a.city || a.town || a.village,
            a.state,
        ].filter(Boolean);
        const label = [...new Set(parts)].slice(0, 3).join(" · ");
        return label || (typeof data?.display_name === "string" ? data.display_name.split("،").slice(0, 3).join(" · ") : "");
    } catch (error) {
        console.error("Could not read the Arabic place name:", error);
        return "";
    }
};

const photonReversePlace = async (lat, lng) => {
    const arabic = await arabicPlaceName(lat, lng);
    if (arabic) return arabic;
    try {
        const response = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&limit=1`);
        const data = await response.json();
        const feature = Array.isArray(data?.features) ? data.features[0] : null;
        return feature ? photonFeatureLabel(feature) : "";
    } catch (error) {
        console.error("Could not read the place name:", error);
        return "";
    }
};

// اختيار موقع العقار على خريطة مجانية (OpenStreetMap) — بيدّي اسم المنطقة تلقائيًا
function LocationPicker({ lang, initialArea = "", initialLat = null, initialLng = null, onClose, onPick }) {
    const ar = lang === "ar";
    const mapNodeRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const searchTimerRef = useRef(null);
    const [ready, setReady] = useState(false);
    const [busy, setBusy] = useState(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [error, setError] = useState("");
    const [picked, setPicked] = useState(
        initialLat && initialLng ? { lat: Number(initialLat), lng: Number(initialLng), label: initialArea || "" } : null,
    );

    // الاسم اللي بيتكتب في الخانة — بالعربي الأول
    const reverseLookup = async (lat, lng) => photonReversePlace(lat, lng);

    const placeMarker = async (lat, lng, zoom = 16) => {
        const map = mapRef.current;
        if (!map || !window.L) return;
        if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
        } else {
            markerRef.current = window.L.marker([lat, lng]).addTo(map);
        }
        map.setView([lat, lng], zoom);
        setBusy(true);
        const label = await reverseLookup(lat, lng);
        setBusy(false);
        setPicked({ lat, lng, label });
    };

    useEffect(() => {
        let cancelled = false;

        const boot = async () => {
            try {
                if (!window.L) {
                    if (!document.getElementById("aqarly-leaflet-css")) {
                        const css = document.createElement("link");
                        css.id = "aqarly-leaflet-css";
                        css.rel = "stylesheet";
                        css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
                        document.head.appendChild(css);
                    }
                    await new Promise((resolve, reject) => {
                        const existing = document.getElementById("aqarly-leaflet-js");
                        if (existing) {
                            existing.addEventListener("load", resolve);
                            existing.addEventListener("error", reject);
                            return;
                        }
                        const script = document.createElement("script");
                        script.id = "aqarly-leaflet-js";
                        script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
                        script.onload = resolve;
                        script.onerror = reject;
                        document.head.appendChild(script);
                    });
                }
                if (cancelled || !mapNodeRef.current || !window.L) return;

                const startLat = initialLat ? Number(initialLat) : 30.0444;
                const startLng = initialLng ? Number(initialLng) : 31.2357;
                const map = window.L.map(mapNodeRef.current, { center: [startLat, startLng], zoom: initialLat ? 16 : 11 });
                window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    maxZoom: 19,
                    attribution: "© OpenStreetMap",
                }).addTo(map);
                mapRef.current = map;

                if (initialLat && initialLng) {
                    markerRef.current = window.L.marker([startLat, startLng]).addTo(map);
                }

                map.on("click", (event) => {
                    placeMarker(event.latlng.lat, event.latlng.lng, map.getZoom());
                });

                setReady(true);
            } catch (loadError) {
                console.error("Could not load the map:", loadError);
                setError(ar ? "الخريطة مش راضية تفتح. جرّب تحدّث الصفحة." : "The map could not load. Try refreshing.");
            }
        };

        boot();

        return () => {
            cancelled = true;
            if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
            markerRef.current = null;
        };
    }, [ar, initialLat, initialLng]);

    // بحث ذكي: بيكمّل النتائج وانت بتكتب (بعد نص ثانية من السكون)
    const runSearch = async (text) => {
        const value = String(text || "").trim();
        if (value.length < 3) {
            setResults([]);
            return;
        }
        setBusy(true);
        setError("");
        try {
            const places = await searchPlaces(value);
            setResults(places);
            if (!places.length) setError(ar ? "ملقيناش المكان ده. جرّب اسم تاني." : "We could not find that place. Try another name.");
        } catch (searchError) {
            console.error("Could not search the map:", searchError);
            setError(ar ? "البحث مش شغال دلوقتي. جرّب تاني." : "Search is not working right now. Try again.");
        } finally {
            setBusy(false);
        }
    };

    const handleQueryChange = (value) => {
        setQuery(value);
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => runSearch(value), 320);
    };

    const useMyLocation = () => {
        if (!navigator.geolocation) {
            setError(ar ? "جهازك مش بيدعم تحديد الموقع." : "This device cannot share a location.");
            return;
        }
        setBusy(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setBusy(false);
                placeMarker(position.coords.latitude, position.coords.longitude, 17);
            },
            () => {
                setBusy(false);
                setError(ar ? "مقدرناش نجيب موقعك. اتأكد إنك سامح بالموقع." : "We could not get your location. Check the permission.");
            },
            { enableHighAccuracy: true, timeout: 10000 },
        );
    };

    return (
        <div className="location-picker-overlay" role="dialog" aria-modal="true">
            <div className="location-picker">
                <div className="location-picker-head">
                    <div>
                        <span className="panel-kicker">AQARY / {ar ? "موقع العقار" : "PROPERTY LOCATION"}</span>
                        <h3>{ar ? "حدد مكان العقار على الخريطة" : "Pick the property on the map"}</h3>
                    </div>
                    <button type="button" className="location-picker-close" onClick={onClose} aria-label={ar ? "إغلاق" : "Close"}>
                        <Icon name="close" size={16} />
                    </button>
                </div>

                <div className="location-picker-search">
                    <input
                        type="text"
                        value={query}
                        placeholder={ar ? "دوّر على منطقة أو شارع…" : "Search an area or a street…"}
                        onChange={(event) => handleQueryChange(event.target.value)}
                        onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); runSearch(query); } }}
                    />
                    <button type="button" onClick={() => runSearch(query)} disabled={busy}>{ar ? "ابحث" : "Search"}</button>
                    <button type="button" className="location-picker-locate" onClick={useMyLocation} disabled={busy}>
                        <Icon name="target" size={15} /> {ar ? "موقعي" : "My location"}
                    </button>
                </div>

                {results.length > 0 && (
                    <div className="location-picker-results">
                        {results.map((item, index) => (
                            <button
                                type="button"
                                key={`${item.label}-${index}`}
                                onClick={() => {
                                    setResults([]);
                                    setQuery(item.label);
                                    placeMarker(item.lat, item.lng, 16);
                                }}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                )}

                <div className="location-picker-map" ref={mapNodeRef} />
                {!ready && !error && <p className="location-picker-note">{ar ? "بنحمّل الخريطة…" : "Loading the map…"}</p>}
                {error && <p className="location-picker-note is-error">{error}</p>}

                <div className="location-picker-foot">
                    <p>{picked?.label ? (busy ? (ar ? "بنجيب اسم المكان…" : "Reading the place…") : picked.label) : (ar ? "دوس على الخريطة عند مكان العقار." : "Tap the map where the property is.")}</p>
                    <div>
                        <button type="button" className="location-picker-ghost" onClick={onClose}>{ar ? "إلغاء" : "Cancel"}</button>
                        <button
                            type="button"
                            className="location-picker-primary"
                            disabled={!picked || busy}
                            onClick={() => picked && onPick({ lat: picked.lat, lng: picked.lng, area: picked.label })}
                        >
                            {ar ? "استخدم المكان ده" : "Use this place"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PropertyManager({ lang, properties, onAddProperty, onUpdateProperty, onOpenDetails, editingProperty, initialTab = "list", loading = false, error = false, onReload, onTabChange = null }) {
    const isArabic = lang === "ar";
    const [statusFilter, setStatusFilter] = useState("all");
    const [mapOpen, setMapOpen] = useState(false);
    const [areaSuggestions, setAreaSuggestions] = useState([]);
    const [areaOpen, setAreaOpen] = useState(false);
    const [areaBusy, setAreaBusy] = useState(false);
    const areaTimerRef = useRef(null);
    const [recentAreas, setRecentAreas] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem("aqarly_recent_areas") || "[]");
            return Array.isArray(saved) ? saved.filter((item) => item && item.label).slice(0, 6) : [];
        } catch (error) {
            console.error("Could not load the recent areas:", error);
            return [];
        }
    });

    const rememberArea = (entry) => {
        if (!entry || !entry.label) return;
        setRecentAreas((current) => {
            const next = [entry, ...current.filter((item) => item.label !== entry.label)].slice(0, 6);
            try {
                localStorage.setItem("aqarly_recent_areas", JSON.stringify(next));
            } catch (error) {
                console.error("Could not save the recent areas:", error);
            }
            return next;
        });
    };

    const handleAreaChange = (event) => {
        const value = event.target.value;
        setForm((current) => ({ ...current, area: value }));
        setAreaOpen(true);
        if (areaTimerRef.current) clearTimeout(areaTimerRef.current);
        if (value.trim().length < 3) {
            setAreaSuggestions([]);
            return;
        }
        setAreaBusy(true);
        areaTimerRef.current = setTimeout(async () => {
            const places = await searchPlaces(value);
            setAreaSuggestions(places);
            setAreaBusy(false);
        }, 320);
    };

    const pickArea = async (entry) => {
        setForm((current) => ({ ...current, area: entry.label, lat: entry.lat ?? current.lat, lng: entry.lng ?? current.lng }));
        rememberArea(entry);
        setAreaOpen(false);
        setAreaSuggestions([]);

        // بعد ما يختار، بنجيب الاسم العربي للمكان ونستبدله لو لسه زي ما هو
        if (typeof entry.lat === "number" && typeof entry.lng === "number") {
            const arabic = await arabicPlaceName(entry.lat, entry.lng);
            if (!arabic) return;
            setForm((current) => (current.area === entry.label ? { ...current, area: arabic } : current));
            rememberArea({ label: arabic, lat: entry.lat, lng: entry.lng });
        }
    };

    const locateMeInline = () => {
        if (!navigator.geolocation) return;
        setAreaBusy(true);
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            const label = await photonReversePlace(latitude, longitude);
            setAreaBusy(false);
            if (!label) return;
            pickArea({ label, lat: latitude, lng: longitude });
        }, () => setAreaBusy(false), { enableHighAccuracy: true, timeout: 10000 });
    };

    useEffect(() => () => { if (areaTimerRef.current) clearTimeout(areaTimerRef.current); }, []);

    const areaChoices = (() => {
        const raw = areaSuggestions.length ? areaSuggestions : recentAreas;
        const seen = new Set();
        return raw.filter((entry) => {
            if (!entry?.label || seen.has(entry.label)) return false;
            seen.add(entry.label);
            return true;
        }).slice(0, 6);
    })();
    const visibleProperties = statusFilter === "all"
        ? properties
        : properties.filter((property) => (property.status || "available") === statusFilter);

    const c = isArabic ? {
        eyebrow: "إدارة العقارات",
        title: "أضف عقارك إلى AQARY",
        description: "أدخل بيانات الوحدة حتى نتمكن من مطابقتها مع العملاء المناسبين.",
        basic: "المعلومات الأساسية",
        propertyTitle: "اسم أو عنوان العقار",
        titlePlaceholder: "مثال: شقة مميزة في التجمع الخامس",
        transaction: "نوع العملية",
        sale: "بيع",
        rent: "إيجار",
        type: "نوع العقار",
        area: "المنطقة",
        chooseArea: "اختر المنطقة",
        project: "اسم المشروع أو الكمبوند",
        projectPlaceholder: "اختياري",
        specs: "مواصفات العقار",
        size: "المساحة بالمتر",
        bedrooms: "غرف النوم",
        bathrooms: "الحمامات",
        finishing: "التشطيب",
        chooseFinishing: "اختر التشطيب",
        finished: "تشطيب كامل",
        semiFinished: "نصف تشطيب",
        core: "بدون تشطيب",
        financial: "السعر والتفاصيل المالية",
        price: "السعر المطلوب",
        descriptionLabel: "وصف إضافي",
        descriptionPlaceholder: "اكتب أي تفاصيل مهمة عن العقار...",
        readyReplyLabel: "رسالة جاهزة للعميل (اختياري)",
        readyReplyPlaceholder: "مثال: أهلاً {الاسم}، بشأن شقة ١٤٠ متر في الحي السادس... تحب أبعتهالك بالتفاصيل والصور؟",
        readyReplyHint: "اكتب {الاسم} في أي مكان، وهيتحول لاسم العميل لوحده وقت النسخ.",
        photos: "صور وفيديوهات العقار",
        photosHint: "أضف صور وفيديوهات العقار. أقصى مدة للفيديو دقيقة واحدة، ولو أطول بنقصّره لأول دقيقة لوحده.",
        save: "حفظ العقار",
        saved: "تمت إضافة العقار بنجاح.",
        myProperties: "عقاراتي المضافة",
        empty: "لم تضف أي عقارات حتى الآن.",
        find: "اكتشف العملاء المناسبين",
        propertiesCount: "عقار",
        apartment: "شقة",
        villa: "فيلا",
        duplex: "دوبلكس",
        chalet: "شاليه",
        commercial: "تجاري",
        egp: "جنيه",
        monthly: "شهريًا",
    } : {
        eyebrow: "Property Management",
        title: "Add a property to AQARY",
        description: "Enter the property details so we can match it with suitable customers.",
        basic: "Basic information",
        propertyTitle: "Property title",
        titlePlaceholder: "Example: Apartment in Fifth Settlement",
        transaction: "Transaction type",
        sale: "For sale",
        rent: "For rent",
        type: "Property type",
        area: "Location",
        chooseArea: "Choose a location",
        project: "Project or compound",
        projectPlaceholder: "Optional",
        specs: "Property specifications",
        size: "Area in square meters",
        bedrooms: "Bedrooms",
        bathrooms: "Bathrooms",
        finishing: "Finishing",
        chooseFinishing: "Choose finishing",
        finished: "Fully finished",
        semiFinished: "Semi-finished",
        core: "Core and shell",
        financial: "Price and financial details",
        price: "Asking price",
        descriptionLabel: "Additional description",
        descriptionPlaceholder: "Enter any important property details...",
        readyReplyLabel: "Ready message for the customer (optional)",
        readyReplyPlaceholder: "e.g. Hi {name}, about the 140 sqm flat in the 6th District... want me to send the details and photos?",
        readyReplyHint: "Type {name} anywhere and it becomes the customer's name when you copy.",
        photos: "Property photos and videos",
        photosHint: "Add the property's photos and videos. Videos can be up to one minute; longer clips are cut to the first minute automatically.",
        save: "Save property",
        saved: "Property added successfully.",
        myProperties: "My properties",
        empty: "You have not added any properties yet.",
        find: "Find matching customers",
        propertiesCount: "properties",
        apartment: "Apartment",
        villa: "Villa",
        duplex: "Duplex",
        chalet: "Chalet",
        commercial: "Commercial",
        egp: "EGP",
        monthly: "monthly",
    };

    const areaOptions = [
        { value: "التجمع الخامس", ar: "التجمع الخامس", en: "Fifth Settlement" },
        { value: "الشيخ زايد", ar: "الشيخ زايد", en: "Sheikh Zayed" },
        { value: "العاصمة الإدارية", ar: "العاصمة الإدارية", en: "New Administrative Capital" },
        { value: "الساحل الشمالي", ar: "الساحل الشمالي", en: "North Coast" },
        { value: "مدينتي", ar: "مدينتي", en: "Madinaty" },

    ];

    const typeOptions = [
        { value: "apartment", label: c.apartment },
        { value: "villa", label: c.villa },
        { value: "duplex", label: c.duplex },
        { value: "chalet", label: c.chalet },
        { value: "commercial", label: c.commercial },
    ];

    const initialForm = {
        title: "",
        transactionType: "sale",
        propertyType: "apartment",
        area: "",
        project: "",
        areaSize: "",
        bedrooms: "",
        bathrooms: "",
        finishing: "",
        price: "",
        negotiable: true,
        description: "",
        replyMessage: "",
        photos: [],
        media: [],
        photoNames: [],
        lat: null,
        lng: null,
    };

    const [form, setForm] = useState(() => {
        if (editingProperty) {
            return {
                ...initialForm,
                ...editingProperty,
                media: getPropertyMediaItems(editingProperty),
                areaSize: editingProperty.areaSize || editingProperty.areaSizeValue || "",
                price: editingProperty.price || editingProperty.priceValue || "",
            };
        }

        // لو كان كاتب حاجة وعمل ريفريش، نرجّعه زي ما هو
        const draft = readPropertyDraft();
        if (draft) return { ...initialForm, ...draft, photos: [], media: [], photoNames: [] };

        return initialForm;
    });
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [activeTab, setActiveTab] = useState(() => (editingProperty ? "add" : (initialTab === "add" ? "add" : "list")));
    const [photoProcessing, setPhotoProcessing] = useState(false);
    const [photoError, setPhotoError] = useState("");
    const [photoWarning, setPhotoWarning] = useState("");
    const [trimPrompt, setTrimPrompt] = useState(null);
    const [previewMedia, setPreviewMedia] = useState(null);
    const [mediaPreviews, setMediaPreviews] = useState(() => getPropertyMediaItems(editingProperty).map((item) => ({
        ...item,
        previewUrl: item.dataUrl || item.url || "",
    })));

    useEffect(() => {
        let cancelled = false;
        const temporaryUrls = [];

        const loadExistingMedia = async () => {
            const items = getPropertyMediaItems(editingProperty);
            const resolved = await Promise.all(items.map(async (item) => {
                let previewUrl = item.dataUrl || item.url || "";
                if (!previewUrl && item.storagePath) {
                    previewUrl = await signedMediaUrl(item.storagePath);
                }
                if (!previewUrl && item.id) {
                    try {
                        const blob = await getAqarlyMediaBlob(item.id);
                        if (blob) {
                            previewUrl = URL.createObjectURL(blob);
                            temporaryUrls.push(previewUrl);
                        }
                    } catch (error) {
                        console.error("Could not load property media preview:", error);
                    }
                }
                return { ...item, previewUrl };
            }));

            if (!cancelled) setMediaPreviews(resolved);
            else temporaryUrls.forEach((url) => URL.revokeObjectURL(url));
        };

        loadExistingMedia();
        return () => {
            cancelled = true;
            temporaryUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [editingProperty]);

    const updateField = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));

        setSaved(false);
    };
    const getAreaLabel = (area) => {
        const selected = areaOptions.find((item) => item.value === area);

        if (!selected) return area;

        return isArabic ? selected.ar : selected.en;
    };

    // نحفظ مسودة العقار أول بأول (وهو مش بيعدّل عقار موجود)
    useEffect(() => {
        if (editingProperty) return;

        try {
            const draftFields = { ...form };
            delete draftFields.photos;
            delete draftFields.media;
            delete draftFields.photoNames;
            localStorage.setItem(PROPERTY_DRAFT_KEY, JSON.stringify(draftFields));
        } catch (error) {
            console.error("Could not save the property draft:", error);
        }
    }, [form, editingProperty]);

    // نبلّغ الأب بالتاب المفتوح، عشان الريفريش يفتح على نفس التاب
    useEffect(() => {
        if (onTabChange) onTabChange(activeTab);
    }, [activeTab, onTabChange]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        setSaveError("");
        setSaved(false);

        const priceValue = Number(form.price);
        const media = (form.media || []).map(toStoredMediaMetadata);
        const property = {
            ...form,
            media,
            photos: media.filter((item) => !isVideoMedia(item)).map(toStoredMediaMetadata),
            photoNames: media.map((item) => item.name).filter(Boolean),
            id: form.id || Date.now(),
            priceValue,
            areaSizeValue: Number(form.areaSize),
            priceLabel:
                `${priceValue.toLocaleString(isArabic ? "ar-EG" : "en-US")} ${c.egp}` +
                (form.transactionType === "rent" ? ` / ${c.monthly}` : ""),
        };

        setSaving(true);

        let savedProperty = null;
        try {
            savedProperty = form.id && onUpdateProperty
                ? await onUpdateProperty(property)
                : await onAddProperty(property);
        } catch (error) {
            console.error("Could not save the property:", error);
            setSaveError(
                isArabic
                    ? "مش قادرين نحفظ العقار على السيرفر. اتأكد من الإنترنت وجرّب تاني."
                    : "We could not save the property to the server. Check your connection and try again."
            );
            return;
        } finally {
            setSaving(false);
        }

        // لو ملف مشي معاه مشكلة، بنفضل في الفورم ونقول السبب.
        // بنحوّل الفورم لوضع التعديل على نفس العقار عشان إعادة المحاولة ما تعملش عقار تاني.
        if (savedProperty && Array.isArray(savedProperty.mediaFailures) && savedProperty.mediaFailures.length) {
            setForm((current) => ({ ...current, id: savedProperty.id }));
            setPhotoError(isArabic
                ? `العقار اتحفظ، بس ${savedProperty.mediaFailures.length} ملف مش اترفع. جرّب تحفظ تاني عشان يترفع.`
                : `The property was saved, but ${savedProperty.mediaFailures.length} file(s) did not upload. Save again to retry them.`);
            return;
        }

        mediaPreviews.forEach((item) => {
            if (item.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(item.previewUrl);
        });
        setMediaPreviews([]);
        setForm({ ...initialForm });
        try { localStorage.removeItem(PROPERTY_DRAFT_KEY); } catch (error) { console.error("Could not clear the property draft:", error); }
        setSaved(true);
        setActiveTab("list");
    };

    const getTypeLabel = (value) =>
        typeOptions.find((type) => type.value === value)?.label || value;

    // وسائط العقار: بنجهزها واحدة واحدة، وأي فيديو أطول من دقيقة بنسأله الأول قبل أي تجهيز
    const commitPreparedMedia = (preparedMedia) => {
        if (!preparedMedia.length) return;
        const metadata = preparedMedia.map(toStoredMediaMetadata);
        setForm((current) => ({
            ...current,
            media: [...(current.media || []), ...metadata],
            photoNames: [...(current.media || []), ...metadata].map((item) => item.name).filter(Boolean),
        }));
        setMediaPreviews((current) => [...current, ...preparedMedia]);
        setSaved(false);
    };

    const reportMediaProblems = (oversizedVideos, failedFiles) => {
        if (oversizedVideos.length) {
            setPhotoError(isArabic
                ? "مقدرناش نجهز الفيديو ده. جرّب فيديو تاني أو قصّره من معرض الموبايل."
                : "We could not prepare that video. Try another clip or trim it in your phone gallery.");
            return;
        }
        if (failedFiles.length) {
            setPhotoError(isArabic
                ? `تعذر تجهيز ${failedFiles.length} ملف. جرّب صيغة صورة أو فيديو مدعومة.`
                : `Could not prepare ${failedFiles.length} file(s). Try a supported image or video format.`);
        }
    };

    const storeMediaFile = async (file, blob) => {
        const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        await saveAqarlyMediaBlob(id, blob);
        return {
            id,
            name: file.name,
            type: file.type.startsWith("video/") ? "video" : "image",
            mimeType: blob.type || file.type,
            size: blob.size,
            previewUrl: URL.createObjectURL(blob),
        };
    };

    // إعادة ترميز فيديو بنفس أداة القص: بتضغطه عشان يدخل تحت سقف الحجم
    const reencodeVideo = async (file, seconds) => {
        const blob = await trimVideoFile(file, seconds, PROPERTY_VIDEO_MAX_BYTES);
        if (!blob || !blob.size) return null;
        const reencoded = new File(
            [blob],
            String(file.name || "video").replace(/\.[^.]+$/, "") + (blob.type === "video/webm" ? ".webm" : ".mp4"),
            { type: blob.type },
        );
        if (reencoded.size > PROPERTY_VIDEO_MAX_BYTES) return null;
        reencoded.hasAudio = blob.hasAudio !== false;
        return reencoded;
    };

    const prepareMediaFiles = async (files) => {
        const list = (Array.isArray(files) ? files : []).filter(Boolean);
        if (!list.length) return;

        setPhotoProcessing(true);
        setPhotoError("");
        setPhotoWarning("");

        const preparedMedia = [];
        const failedFiles = [];
        const oversizedVideos = [];
        let pendingTrim = null;
        let rest = [];

        for (let index = 0; index < list.length; index += 1) {
            const file = list[index];
            try {
                let videoFile = file;
                if (file.type.startsWith("video/")) {
                    if (!PROPERTY_VIDEO_TYPES.includes(file.type)) {
                        failedFiles.push(file.name);
                        continue;
                    }

                    // القرار قبل أي تجهيز: لو أطول من دقيقة بنسأل، ومفيش تقطيع غير بعد موافقته
                    const duration = await readVideoDuration(file);
                    if (duration > PROPERTY_VIDEO_MAX_SECONDS + 0.5) {
                        pendingTrim = file;
                        rest = list.slice(index + 1);
                        break;
                    }

                    // مش بنرفض الكبير: بنعيد ترميزه لوحده عشان يدخل تحت السقف من غير ما يشغل باله
                    if (file.size > PROPERTY_VIDEO_MAX_BYTES) {
                        const compressed = await reencodeVideo(file, Math.min(duration || PROPERTY_VIDEO_MAX_SECONDS, PROPERTY_VIDEO_MAX_SECONDS));
                        if (!compressed) {
                            failedFiles.push(file.name);
                            continue;
                        }
                        videoFile = compressed;
                    }
                }

                const blob = file.type.startsWith("image/") ? await compressPropertyImage(file) : videoFile;
                if (!blob) continue;
                preparedMedia.push(await storeMediaFile(file, blob));
            } catch (error) {
                console.error("Could not save property media:", file.name, error);
                failedFiles.push(file.name);
            }
        }

        commitPreparedMedia(preparedMedia);
        reportMediaProblems(oversizedVideos, failedFiles);
        setPhotoProcessing(false);

        if (pendingTrim) setTrimPrompt({ file: pendingTrim, rest });
    };

    const acceptTrimVideo = async () => {
        const pending = trimPrompt;
        if (!pending) return;

        setTrimPrompt(null);
        setPhotoProcessing(true);
        setPhotoWarning("");
        setPhotoError("");

        const preparedMedia = [];
        const failedFiles = [];
        const oversizedVideos = [];

        try {
            const trimmed = await trimVideoFile(pending.file, PROPERTY_VIDEO_MAX_SECONDS, PROPERTY_VIDEO_MAX_BYTES);
            if (!trimmed) {
                setPhotoError(isArabic
                    ? "المتصفح ده مش قادر يقصّ الفيديو. قصّره من معرض الموبايل الأول وجرّب تاني."
                    : "This browser could not trim the clip. Trim it in your phone gallery first and try again.");
            } else {
                const trimmedFile = new File(
                    [trimmed],
                    pending.file.name.replace(/\.[^.]+$/, "") + (trimmed.type === "video/webm" ? ".webm" : ".mp4"),
                    { type: trimmed.type },
                );
                preparedMedia.push(await storeMediaFile(pending.file, trimmedFile));
                if (trimmed.hasAudio === false) {
                    setPhotoWarning(isArabic
                        ? "الفيديو اتقصّ لأول دقيقة، بس من غير صوت لأن المتصفح مش سامح نسجّل الصوت."
                        : "The clip was cut to the first minute, but without sound because this browser would not let us record the audio.");
                }
            }
        } catch (error) {
            console.error("Could not trim the property video:", pending.file && pending.file.name, error);
            failedFiles.push(pending.file ? pending.file.name : "");
        }

        commitPreparedMedia(preparedMedia);
        reportMediaProblems(oversizedVideos, failedFiles);
        setPhotoProcessing(false);

        if (pending.rest && pending.rest.length) prepareMediaFiles(pending.rest);
    };

    const cancelTrimVideo = () => {
        const pending = trimPrompt;
        setTrimPrompt(null);
        setPhotoWarning(isArabic
            ? "تمام، الفيديو ما اتحفظش. اختار واحد أقصر من دقيقة لو حبيت."
            : "Okay, that clip was not saved. Pick one shorter than a minute if you want.");
        if (pending && pending.rest && pending.rest.length) prepareMediaFiles(pending.rest);
    };

    return (
        <section className="property-screen">
            <div className="property-page-heading">
                <div>
                    <div className="panel-kicker">AQARY / {c.eyebrow}</div>
                    <h1>{activeTab === "add" ? c.title : (isArabic ? "عقاراتي" : "My properties")}</h1>
                    <p>{activeTab === "add" ? c.description : (isArabic ? "كل العقارات اللي ضفتها في مكان واحد." : "All your properties in one place.")}</p>
                </div>
            </div>

            <div className="properties-tabs" role="tablist" aria-label={isArabic ? "أقسام العقارات" : "Property sections"}>
                <button type="button" className={activeTab === "add" ? "active" : ""} onClick={() => setActiveTab("add")}>
                    <Icon name="plus" size={16} /> {isArabic ? "إضافة عقار" : "Add property"}
                </button>
                <button type="button" className={activeTab === "list" ? "active" : ""} onClick={() => setActiveTab("list")}>
                    <Icon name="building" size={16} /> {isArabic ? "عقاراتي" : "My properties"}
                    <span className="properties-tab-count">{properties.length}</span>
                </button>
            </div>

            {activeTab === "add" && <form className="property-form" onSubmit={handleSubmit}>
                <div className="property-form-section">
                    <h2>{c.basic}</h2>

                    <div className="property-fields-grid">
                        <label className="property-field property-field-wide">
                            <span>{c.propertyTitle}</span>
                            <input
                                name="title"
                                value={form.title}
                                onChange={updateField}
                                placeholder={c.titlePlaceholder}
                                maxLength={100}
                                required
                            />
                        </label>

                        <label className="property-field">
                            <span>{c.transaction}</span>
                            <select
                                name="transactionType"
                                value={form.transactionType}
                                onChange={updateField}
                            >
                                <option value="sale">{c.sale}</option>
                                <option value="rent">{c.rent}</option>
                            </select>
                        </label>

                        <label className="property-field">
                            <span>{c.type}</span>
                            <select
                                name="propertyType"
                                value={form.propertyType}
                                onChange={updateField}
                                required
                            >
                                {typeOptions.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <div className="property-field property-area-field">
                            <span>{c.area}</span>
                            <div className="property-area-row">
                                <div className="property-area-input">
                                    <input
                                        name="area"
                                        value={form.area}
                                        onChange={handleAreaChange}
                                        onFocus={() => setAreaOpen(true)}
                                        onBlur={() => setTimeout(() => setAreaOpen(false), 160)}
                                        placeholder={isArabic ? "اكتب اسم المنطقة أو الكمبوند" : "Type the area or compound"}
                                        autoComplete="off"
                                        required
                                    />
                                    <button type="button" className="property-area-locate" onClick={locateMeInline} title={isArabic ? "استخدم موقعي" : "Use my location"} aria-label={isArabic ? "استخدم موقعي" : "Use my location"}>
                                        <Icon name="target" size={15} />
                                    </button>
                                </div>
                                <button type="button" className="property-map-button" onClick={() => setMapOpen(true)}>
                                    <Icon name="edit" size={15} />
                                    {isArabic ? "افتح الخريطة" : "Open the map"}
                                </button>
                            </div>

                            {areaOpen && areaChoices.length > 0 && (
                                <div className="property-area-suggestions">
                                    {areaSuggestions.length === 0 && (
                                        <small className="property-area-suggestions-title">{isArabic ? "آخر المناطق اللي استخدمتها" : "Recent areas"}</small>
                                    )}
                                    {areaChoices.map((entry, index) => (
                                        <button type="button" key={`${entry.label}-${index}`} onMouseDown={(event) => event.preventDefault()} onClick={() => pickArea(entry)}>
                                            {entry.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {areaBusy && <small className="property-area-hint">{isArabic ? "بندور على المكان..." : "Searching..."}</small>}
                            {!areaBusy && form.lat && form.lng && (
                                <small className="property-area-hint">
                                    {isArabic ? "الموقع متسجل على الخريطة بدقة" : "Exact map location saved"}
                                </small>
                            )}
                        </div>

                        <label className="property-field">
                            <span>{c.project}</span>
                            <input
                                name="project"
                                value={form.project}
                                onChange={updateField}
                                placeholder={c.projectPlaceholder}
                                maxLength={100}
                            />
                        </label>
                    </div>
                </div>

                <div className="property-form-section">
                    <h2>{c.specs}</h2>

                    <div className="property-fields-grid property-fields-four">
                        <label className="property-field">
                            <span>{c.size}</span>
                            <input
                                name="areaSize"
                                type="number"
                                min="1"
                                value={form.areaSize}
                                onChange={updateField}
                                required
                            />
                        </label>

                        <label className="property-field">
                            <span>{c.bedrooms}</span>
                            <input
                                name="bedrooms"
                                type="number"
                                min="0"
                                value={form.bedrooms}
                                onChange={updateField}
                            />
                        </label>

                        <label className="property-field">
                            <span>{c.bathrooms}</span>
                            <input
                                name="bathrooms"
                                type="number"
                                min="0"
                                value={form.bathrooms}
                                onChange={updateField}
                            />
                        </label>

                        <label className="property-field">
                            <span>{c.finishing}</span>
                            <select
                                name="finishing"
                                value={form.finishing}
                                onChange={updateField}
                            >
                                <option value="">{c.chooseFinishing}</option>
                                <option value="finished">{c.finished}</option>
                                <option value="semi">{c.semiFinished}</option>
                                <option value="core">{c.core}</option>
                            </select>
                        </label>
                    </div>
                </div>

                <div className="property-form-section">
                    <h2>{c.financial}</h2>

                    <label className="property-field property-price-field">
                        <span>{c.price} ({c.egp})</span>
                        <input
                            name="price"
                            type="number"
                            min="1"
                            step="1"
                            value={form.price}
                            onChange={updateField}
                            required
                        />
                    </label>

                </div>

                <div className="property-form-section">
                    <h2>{c.descriptionLabel}</h2>

                    <label className="property-field">
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={updateField}
                            placeholder={c.descriptionPlaceholder}
                            rows={4}
                            maxLength={1000}
                        />
                    </label>

                    <label className="property-field">
                        <span>{c.readyReplyLabel}</span>
                        <textarea
                            name="replyMessage"
                            value={form.replyMessage || ""}
                            onChange={updateField}
                            placeholder={c.readyReplyPlaceholder}
                            rows={3}
                            maxLength={600}
                        />
                        <small className="property-field-hint">{c.readyReplyHint}</small>
                    </label>

                    <label className="property-field property-photo-field">
                        <span>{c.photos}</span>
                        <input
                            type="file"
                            accept="image/*,video/*"
                            multiple
                            disabled={photoProcessing}
                            onChange={(event) => {
                                const input = event.currentTarget;
                                const selectedFiles = Array.from(input.files || []).filter((file) =>
                                    file.type.startsWith("image/") || file.type.startsWith("video/")
                                );
                                input.value = "";
                                if (selectedFiles.length) prepareMediaFiles(selectedFiles);
                            }}
                        />
                        {trimPrompt && (
                            <div className="property-photo-confirm" role="alert" onClick={(event) => event.stopPropagation()}>
                                <span>
                                    {isArabic
                                        ? `الفيديو «${trimPrompt.file.name}» أطول من دقيقة. تحب نقصّره لأول دقيقة ونحفظه؟`
                                        : `"${trimPrompt.file.name}" is longer than a minute. Want me to cut it to the first minute and save it?`}
                                </span>
                                <div className="property-photo-confirm-actions">
                                    <button
                                        type="button"
                                        className="property-photo-confirm-ok"
                                        onClick={acceptTrimVideo}
                                        disabled={photoProcessing}
                                    >
                                        {isArabic ? "أوكي، قصّره" : "Okay, trim it"}
                                    </button>
                                    <button
                                        type="button"
                                        className="property-photo-confirm-cancel"
                                        onClick={cancelTrimVideo}
                                        disabled={photoProcessing}
                                    >
                                        {isArabic ? "كنسل" : "Cancel"}
                                    </button>
                                </div>
                            </div>
                        )}
                        <small>{photoProcessing ? (isArabic ? "جاري تجهيز الوسائط..." : "Preparing media...") : c.photosHint}</small>
                        {photoWarning && <small className="property-photo-warning">{photoWarning}</small>}
                        {photoError && <small className="property-photo-error">{photoError}</small>}
                        {mediaPreviews.length > 0 && (
                            <div className="property-photo-preview-grid">
                                {mediaPreviews.map((media) => (
                                    <div className="property-photo-preview-item" key={media.id || media.name}>
                                        {media.previewUrl ? (
                                            <button
                                                type="button"
                                                className="property-photo-preview-open"
                                                aria-label={isVideoMedia(media) ? (isArabic ? "معاينة الفيديو" : "Preview video") : (isArabic ? "معاينة الصورة" : "Preview photo")}
                                                onClick={() => setPreviewMedia(media)}
                                            >
                                                {isVideoMedia(media)
                                                    ? <video src={media.previewUrl} preload="metadata" muted playsInline />
                                                    : <img src={media.previewUrl} alt={media.name || (isArabic ? "صورة العقار" : "Property photo")} />}
                                                {isVideoMedia(media) && <span className="property-photo-preview-play" aria-hidden="true">▶</span>}
                                            </button>
                                        ) : <div className="property-media-missing"><Icon name={isVideoMedia(media) ? "video" : "image"} size={22} /></div>}
                                        <span className="property-media-type">{isVideoMedia(media) ? (isArabic ? "فيديو" : "Video") : (isArabic ? "صورة" : "Photo")}</span>
                                        <button
                                            type="button"
                                            aria-label={isArabic ? "حذف الملف" : "Remove file"}
                                            onClick={() => {
                                                setForm((current) => ({
                                                    ...current,
                                                    media: (current.media || []).filter((item) => item.id !== media.id),
                                                    photoNames: (current.media || []).filter((item) => item.id !== media.id).map((item) => item.name).filter(Boolean),
                                                }));
                                                setMediaPreviews((current) => current.filter((item) => item.id !== media.id));
                                                if (media.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(media.previewUrl);
                                                deleteAqarlyMediaBlob(media.id).catch((error) => console.error("Could not remove media blob:", error));
                                            }}
                                        >×</button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {mediaPreviews.length > 0 && <small>{mediaPreviews.filter((item) => !isVideoMedia(item)).length} {isArabic ? "صور" : "photos"} · {mediaPreviews.filter((item) => isVideoMedia(item)).length} {isArabic ? "فيديوهات" : "videos"}</small>}
                    </label>

                    {previewMedia && (
                        <div className="property-media-viewer" role="dialog" aria-modal="true" onClick={() => setPreviewMedia(null)}>
                            <div className="property-media-viewer-inner" onClick={(event) => event.stopPropagation()}>
                                <button
                                    type="button"
                                    className="property-media-viewer-close"
                                    aria-label={isArabic ? "إغلاق" : "Close"}
                                    onClick={() => setPreviewMedia(null)}
                                >×</button>
                                {isVideoMedia(previewMedia)
                                    ? <video src={previewMedia.previewUrl} controls autoPlay playsInline />
                                    : <img src={previewMedia.previewUrl} alt={previewMedia.name || ""} />}
                                <span className="property-media-viewer-name">
                                    {previewMedia.name || ""}
                                    {isArabic ? " · ده اللي هيتحفظ" : " · this is what will be saved"}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {saved && (
                    <div className="property-success">
                        <Icon name="shield" size={16} />
                        {c.saved}
                    </div>
                )}

                {saveError && (
                    <div
                        className="property-success"
                        role="alert"
                        style={{
                            color: "var(--danger, #ef4444)",
                            background: "rgba(239, 68, 68, 0.10)",
                            border: "1px solid rgba(239, 68, 68, 0.35)",
                        }}
                    >
                        <Icon name="shield" size={16} />
                        {saveError}
                    </div>
                )}

                <button className="property-submit" type="submit" disabled={saving}>
                    {saving ? (isArabic ? "بنحفظ العقار..." : "Saving...") : c.save}
                    <Icon name="arrow" size={17} />
                </button>
            </form>}

            {mapOpen && (
                <LocationPicker
                    lang={lang}
                    initialArea={form.area}
                    initialLat={form.lat}
                    initialLng={form.lng}
                    onClose={() => setMapOpen(false)}
                    onPick={({ lat, lng, area }) => {
                        setForm((current) => ({ ...current, lat, lng, area: area || current.area }));
                        setMapOpen(false);
                    }}
                />
            )}

            {activeTab === "list" && <div className="my-properties-section">
                <div className="my-properties-heading">
                    <h2>{c.myProperties}</h2>
                    <span>{properties.length} {c.propertiesCount}</span>
                </div>

                {loading ? (
                    <div className="property-empty">
                        <Icon name="file" size={27} />
                        <p>{isArabic ? "بنجهّز عقاراتك من السيرفر..." : "Loading your properties..."}</p>
                    </div>
                ) : error ? (
                    <div className="property-empty">
                        <Icon name="shield" size={27} />
                        <p>{isArabic ? "مش قادرين نجيب عقاراتك من السيرفر. اتأكد من الإنترنت وجرّب تاني." : "We could not load your properties from the server. Check your connection and try again."}</p>
                        {onReload && (
                            <button type="button" className="property-match-button" onClick={onReload}>
                                {isArabic ? "جرّب تاني" : "Try again"}
                                <Icon name="arrow" size={15} />
                            </button>
                        )}
                    </div>
                ) : properties.length === 0 ? (
                    <div className="property-empty">
                        <Icon name="file" size={27} />
                        <p>{c.empty}</p>
                    </div>
                ) : (
                    <>
                        <div className="my-properties-filters">
                            {["all", "available", "reserved", "sold", "rented"].map((value) => {
                                const statusText = PROPERTY_STATUS_LABELS[isArabic ? "ar" : "en"];
                                const count = value === "all"
                                    ? properties.length
                                    : properties.filter((property) => (property.status || "available") === value).length;
                                if (value === "rented" && !properties.some((property) => property.status === "rented")) return null;
                                return (
                                    <button
                                        type="button"
                                        key={value}
                                        className={`my-properties-filter ${statusFilter === value ? "is-active" : ""} filter-${value}`}
                                        onClick={() => setStatusFilter(value)}
                                    >
                                        {statusText[value]}
                                        <span>{count}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="my-properties-grid">
                            {visibleProperties.map((property) => (
                                <article className={`my-property-card is-${property.status || "available"}`} key={property.id} role="button" tabIndex={0}
                                    onClick={() => onOpenDetails(property.id)}
                                    onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenDetails(property.id); } }}>

                                    <div className="my-property-card-top">
                                        <div>
                                            <strong>{property.title}</strong>
                                            <small>
                                                {getTypeLabel(property.propertyType)}
                                                {" · "}
                                                {getAreaLabel(property.area)}
                                            </small>
                                        </div>
                                        <div className="my-property-card-badges">
                                            <span className={`my-property-status status-${property.status || "available"}`}>
                                                {PROPERTY_STATUS_LABELS[isArabic ? "ar" : "en"][property.status || "available"]}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="my-property-meta">
                                        <strong>{formatPropertyPrice(property, isArabic)}</strong>
                                        <small>{property.areaSizeValue ? `${property.areaSizeValue} م²` : "—"}</small>
                                    </div>

                                    <button type="button" className="property-match-button"
                                        onClick={(event) => { event.stopPropagation(); onOpenDetails(property.id); }}>
                                        {isArabic ? "تفاصيل العقار" : "Property details"}
                                        <Icon name="arrow" size={15} />
                                    </button>
                                </article>
                            ))}
                        </div>
                    </>
                )}
            </div>}
        </section>
    );
}


// ===== كارت مشاركة العقار =====
// بنرسم الكارت على canvas عشان يطلع صورة جاهزة تتبعت على واتساب أو تتحفظ، مش لينك
// (لينك هيخلي العميل يفتح استوديو عقاري، وده مش المقصود)
const SHARE_CARD_W = 1080;
const SHARE_CARD_H = 1350;

function shareCardRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
}

function loadShareCardImage(url) {
    return new Promise((resolve) => {
        if (!url) {
            resolve(null);
            return;
        }
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = url;
    });
}

function shareCardPrice(property, isArabic) {
    const raw = property && property.priceValue !== undefined && property.priceValue !== null
        ? property.priceValue
        : property && property.price;
    const value = Number(raw);
    if (raw === "" || raw === null || raw === undefined || !Number.isFinite(value)) {
        return isArabic ? "السعر عند الطلب" : "Price on request";
    }
    const digits = value.toLocaleString("en-US");
    const suffix = property && property.transactionType === "rent"
        ? (isArabic ? " / شهريًا" : " / month")
        : "";
    return `${digits} ${isArabic ? "جنيه" : "EGP"}${suffix}`;
}

async function buildPropertyShareCard({ property, officeName, officePhone, isArabic, coverUrl }) {
    const W = SHARE_CARD_W;
    const INFO_H = 600;
    const PAD = 52;
    const ar = Boolean(isArabic);
    const family = "'IBM Plex Sans Arabic', Manrope, system-ui, sans-serif";
    const ink = "#ffffff";
    const softInk = "rgba(255,255,255,.66)";
    const accent = "#2ee6a8";

    if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
        try {
            await document.fonts.ready;
        } catch (error) {
            /* بنكمل بالخط الافتراضي */
        }
    }

    const cover = await loadShareCardImage(coverUrl);

    // ارتفاع الصورة بيتبع نسبتها الحقيقية، فمفيش كروب ولا فراغ
    const photoH = cover && cover.width
        ? Math.round(Math.min(1120, Math.max(620, W * (cover.height / cover.width))))
        : 720;
    const H = photoH + INFO_H;
    const PANEL_TOP = photoH;

    // بنرسم بدقة أعلى عشان واتساب لما يضغط الصورة تفضل نضيفة
    const SCALE = 2;
    const canvas = document.createElement("canvas");
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available");
    ctx.scale(SCALE, SCALE);

    // خلفية الكارت
    ctx.fillStyle = "#061318";
    ctx.fillRect(0, 0, W, H);

    // صورة العقار كاملة من غير كروب
    if (cover && cover.width && cover.height) {
        const fitRatio = Math.min(W / cover.width, photoH / cover.height);
        const drawW = cover.width * fitRatio;
        const drawH = cover.height * fitRatio;
        ctx.drawImage(cover, (W - drawW) / 2, (photoH - drawH) / 2, drawW, drawH);
    } else {
        const placeholder = ctx.createLinearGradient(0, 0, W, photoH);
        placeholder.addColorStop(0, "#12404f");
        placeholder.addColorStop(1, "#08222c");
        ctx.fillStyle = placeholder;
        ctx.fillRect(0, 0, W, photoH);
        ctx.strokeStyle = "rgba(255,255,255,.14)";
        ctx.lineWidth = 12;
        ctx.lineJoin = "round";
        const cx = W / 2;
        const cy = photoH / 2;
        ctx.beginPath();
        ctx.moveTo(cx - 130, cy - 20);
        ctx.lineTo(cx, cy - 150);
        ctx.lineTo(cx + 130, cy - 20);
        ctx.stroke();
        ctx.strokeRect(cx - 94, cy - 20, 188, 158);
    }

    // تظليل تحت الصورة عشان السعر يبان عليها
    const topShade = ctx.createLinearGradient(0, photoH - 300, 0, photoH);
    topShade.addColorStop(0, "rgba(6,19,24,0)");
    topShade.addColorStop(1, "rgba(6,19,24,.9)");
    ctx.fillStyle = topShade;
    ctx.fillRect(0, photoH - 300, W, 300);

    // ===== اللوح الزجاجي =====
    const panelPath = () => {
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.lineTo(0, PANEL_TOP + 34);
        ctx.quadraticCurveTo(0, PANEL_TOP, 34, PANEL_TOP);
        ctx.lineTo(W - 34, PANEL_TOP);
        ctx.quadraticCurveTo(W, PANEL_TOP, W, PANEL_TOP + 34);
        ctx.lineTo(W, H);
        ctx.closePath();
    };

    ctx.save();
    panelPath();
    ctx.clip();
    const glassTint = ctx.createLinearGradient(0, PANEL_TOP, 0, H);
    glassTint.addColorStop(0, "#0c2129");
    glassTint.addColorStop(1, "#061318");
    ctx.fillStyle = glassTint;
    ctx.fillRect(0, PANEL_TOP, W, H - PANEL_TOP);
    const sheen = ctx.createLinearGradient(0, PANEL_TOP, W, H);
    sheen.addColorStop(0, "rgba(255,255,255,.10)");
    sheen.addColorStop(.42, "rgba(255,255,255,.02)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, PANEL_TOP, W, H - PANEL_TOP);
    ctx.restore();

    panelPath();
    ctx.strokeStyle = "rgba(255,255,255,.16)";
    ctx.lineWidth = 2;
    ctx.stroke();
    const topLight = ctx.createLinearGradient(0, PANEL_TOP, W, PANEL_TOP);
    topLight.addColorStop(0, "rgba(255,255,255,0)");
    topLight.addColorStop(.5, "rgba(255,255,255,.42)");
    topLight.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = topLight;
    ctx.fillRect(60, PANEL_TOP + 1, W - 120, 2);

    // ===== السعر =====
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.save();
    ctx.shadowColor = "rgba(46,230,168,.45)";
    ctx.shadowBlur = 26;
    ctx.fillStyle = accent;
    ctx.font = `800 66px ${family}`;
    ctx.fillText(shareCardPrice(property, ar), PAD, photoH - 56);
    ctx.restore();

    // ===== حالة العقار =====
    const statusKey = (property && property.status) || "available";
    const statusText = ({
        available: ar ? "متاح" : "Available",
        reserved: ar ? "محجوز" : "Reserved",
        sold: ar ? "تم البيع" : "Sold",
        rented: ar ? "مؤجر" : "Rented",
    })[statusKey] || (ar ? "متاح" : "Available");
    ctx.font = `700 25px ${family}`;
    const statusWidth = ctx.measureText(statusText).width + 54;
    const statusX = W - PAD - statusWidth;
    const statusY = photoH - 96;
    ctx.fillStyle = "rgba(46,230,168,.16)";
    shareCardRoundRect(ctx, statusX, statusY, statusWidth, 52, 26);
    ctx.fill();
    ctx.strokeStyle = "rgba(46,230,168,.55)";
    ctx.lineWidth = 1.6;
    shareCardRoundRect(ctx, statusX, statusY, statusWidth, 52, 26);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(statusX + 26, statusY + 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = accent;
    ctx.fillText(statusText, statusX + 40, statusY + 34);

    // ===== عنوان العقار =====
    const title = (property && property.title) || (ar ? "عقار" : "Property");
    ctx.textAlign = ar ? "right" : "left";
    ctx.fillStyle = ink;
    ctx.font = `700 41px ${family}`;
    const maxTitleWidth = W - PAD * 2;
    const words = String(title).split(" ");
    let line = "";
    const lines = [];
    words.forEach((word) => {
        const attempt = line ? `${line} ${word}` : word;
        if (ctx.measureText(attempt).width > maxTitleWidth && line) {
            lines.push(line);
            line = word;
        } else {
            line = attempt;
        }
    });
    if (line) lines.push(line);
    const titleLines = lines.slice(0, 2);
    const locationText = [property && property.area, property && property.project].filter(Boolean).join(" · ");

    // بنحسب الكتلة كلها ونوسّطها جوه اللوح، عشان ما تبقاش لازقة فوق ولا تحت
    const titleBlockH = titleLines.length * 46 + (locationText ? 36 : 0);
    const topMargin = 70;
    const footerBlockH = officePhone ? 68 : 34;
    // المسافات بتتقسم بالتساوي عشان الكتلة تبقى في نص اللوح بالظبط
    const blockGap = Math.max(40, Math.round((INFO_H - topMargin - titleBlockH - 96 - footerBlockH - topMargin) / 2));
    const blockTop = PANEL_TOP + topMargin;

    titleLines.forEach((textLine, index) => {
        ctx.fillText(textLine, ar ? W - PAD : PAD, blockTop + 34 + index * 46);
    });
    if (locationText) {
        ctx.fillStyle = softInk;
        ctx.font = `500 26px ${family}`;
        ctx.fillText(locationText, ar ? W - PAD : PAD, blockTop + 34 + (titleLines.length - 1) * 46 + 42);
    }

    // ===== شريط التفاصيل الزجاجي =====
    const typeLabel = ({
        apartment: ar ? "شقة" : "Apartment",
        villa: ar ? "فيلا" : "Villa",
        duplex: "Duplex",
        chalet: ar ? "شاليه" : "Chalet",
        commercial: ar ? "تجاري" : "Commercial",
    })[property && property.propertyType] || (ar ? "عقار" : "Property");
    const areaValue = (property && (property.areaSizeValue || property.areaSize)) || "";
    const specs = [
        { value: property && property.bedrooms ? String(property.bedrooms) : "—", label: ar ? "غرف" : "Rooms" },
        { value: property && property.bathrooms ? String(property.bathrooms) : "—", label: ar ? "حمام" : "Baths" },
        { value: areaValue ? `${areaValue} ${ar ? "م²" : "m²"}` : "—", label: ar ? "المساحة" : "Area" },
        { value: typeLabel, label: ar ? "النوع" : "Type" },
    ];
    const barTop = blockTop + titleBlockH + blockGap;
    const barHeight = 96;
    ctx.fillStyle = "rgba(255,255,255,.06)";
    shareCardRoundRect(ctx, PAD, barTop, W - PAD * 2, barHeight, 22);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.12)";
    ctx.lineWidth = 1.5;
    shareCardRoundRect(ctx, PAD, barTop, W - PAD * 2, barHeight, 22);
    ctx.stroke();

    const cellWidth = (W - PAD * 2) / 4;
    specs.forEach((spec, index) => {
        const order = ar ? 3 - index : index;
        const cellX = PAD + order * cellWidth;
        if (index > 0) {
            ctx.strokeStyle = "rgba(255,255,255,.10)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cellX, barTop + 22);
            ctx.lineTo(cellX, barTop + barHeight - 22);
            ctx.stroke();
        }
        ctx.textAlign = "center";
        ctx.fillStyle = ink;
        ctx.font = `700 29px ${family}`;
        ctx.fillText(spec.value, cellX + cellWidth / 2, barTop + 46);
        ctx.fillStyle = softInk;
        ctx.font = `500 20px ${family}`;
        ctx.fillText(spec.label, cellX + cellWidth / 2, barTop + 76);
    });

    // ===== الفوتر =====
    const footerY = barTop + 96 + blockGap + 28;
    ctx.textAlign = ar ? "right" : "left";
    const footerTextX = ar ? W - PAD : PAD;
    ctx.fillStyle = ink;
    ctx.font = `700 27px ${family}`;
    ctx.fillText(officeName || (ar ? "عقاري" : "AQARY"), footerTextX, footerY);
    if (officePhone) {
        ctx.fillStyle = softInk;
        ctx.font = `500 21px ${family}`;
        ctx.fillText(officePhone, footerTextX, footerY + 34);
    }

    ctx.textAlign = ar ? "left" : "right";
    const brandX = ar ? PAD : W - PAD;
    ctx.fillStyle = accent;
    ctx.font = `800 25px ${family}`;
    ctx.fillText("A Q A R Y", brandX, footerY);
    ctx.fillStyle = softInk;
    ctx.font = `500 20px ${family}`;
    ctx.fillText(ar ? "عقاري" : "Aqari", brandX, footerY + 32);

    const bar = ctx.createLinearGradient(0, 0, W, 0);
    bar.addColorStop(0, "#27b7a5");
    bar.addColorStop(1, "#2ee6a8");
    ctx.fillStyle = bar;
    ctx.fillRect(0, H - 7, W, 7);

    return await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Could not export the card"));
        }, "image/png");
    });
}

function PropertyDetails({ property, lang, onBack, onUpdateStatus, onEdit, ownerId = "", pageScope = null, interactions = [], clients = [], interestRows = null, onOpenClient = null, onOpenAllInteractions = null, onOpenAllClients = null, officeName = "", officePhone = "" }) {
    const ar = lang === "ar";
    const [status, setStatus] = useState(property.status || "available");
    // أرقام البوستات وتعليقات العملاء بتاعت العقار ده، جاية من فيسبوك
    const [postRows, setPostRows] = useState([]);
    const [commentRows, setCommentRows] = useState([]);
    const [leadRows, setLeadRows] = useState([]);
    const [detailState, setDetailState] = useState("loading");
    const labels = ar ? {
        back: "العودة إلى عقاراتي", overview: "المعلومات الأساسية", marketing: "أداء التسويق",
        activity: "سجل النشاط", interactions: "التفاعلات والعملاء", status: "حالة العقار",
        available: "متاح", reserved: "محجوز", sold: "تم البيع", rented: "مؤجر",
        transaction: property.transactionType === "sale" ? "بيع" : property.transactionType === "rent" ? "إيجار" : "—", type: "نوع العقار",
        location: "الموقع", area: "المساحة", rooms: "غرف النوم", baths: "الحمامات",
        finishing: "التشطيب", project: "المشروع", price: "السعر", description: "الوصف",
        ads: "الإعلانات المنشورة", views: "المشاهدات", reactions: "التفاعلات", platforms: "المنصات",
        viewsShort: "مشاهدة", reactionsShort: "تفاعل", commentsShort: "تعليق", reach: "وصول",
        noData: "ستظهر بيانات التسويق والتفاعلات هنا بعد ربط الحسابات والباك إند.",
        noPosts: "لسه مفيش بوست منشور للعقار ده. أول ما تنشره من عقاري، مشاهداته وتفاعلاته هتظهر هنا لوحدها.",
        noComments: "لسه مفيش تعليقات على العقار ده. أول ما حد يعلّق على بوسته، هيظهر هنا باسمه وتعليقه.",
        loading: "بنجيب الأرقام من فيسبوك...", updated: "آخر تحديث", customer: "عميل",
        openPost: "افتح البوست", openComment: "افتح التعليق", leadsNote: "تفاعلات مسجلة على العقار:",
        noActivity: "سيظهر سجل أنشطة العقار هنا عند تنفيذ العمليات الفعلية.", edit: "تعديل بيانات العقار",
        created: "تمت إضافة العقار", pending: "بانتظار ربط بيانات التسويق",
        media: "صور وفيديوهات العقار", noMedia: "لسه مفيش صور أو فيديوهات مرفوعة على العقار ده.", facebook: "فيسبوك", instagram: "إنستجرام",
        share: "مشاركة العقار", shareWorking: "بنجهز الكارت...", shareSaved: "الكارت اتحفظ", shareCopied: "الكابشن اتنسخ — الصقه تحت الصورة", shareFailed: "معرفتش أجهز الكارت"
    } : {
        back: "Back to my properties", overview: "Property overview", marketing: "Marketing performance",
        activity: "Activity log", interactions: "Interactions & leads", status: "Property status",
        available: "Available", reserved: "Reserved", sold: "Sold", rented: "Rented",
        transaction: property.transactionType === "sale" ? "For sale" : property.transactionType === "rent" ? "For rent" : "—", type: "Property type",
        location: "Location", area: "Area", rooms: "Bedrooms", baths: "Bathrooms",
        finishing: "Finishing", project: "Project", price: "Price", description: "Description",
        ads: "Published ads", views: "Views", reactions: "Interactions", platforms: "Platforms",
        viewsShort: "views", reactionsShort: "interactions", commentsShort: "comments", reach: "Reach",
        noData: "Marketing and interaction data will appear here after accounts and backend are connected.",
        noPosts: "No post published for this property yet. Publish one from AQARY and its views and interactions will show up here.",
        noComments: "No comments on this property yet. When someone comments on its post, they will appear here.",
        loading: "Loading the numbers from Facebook...", updated: "Updated", customer: "Customer",
        openPost: "Open the post", openComment: "Open the comment", leadsNote: "Interactions recorded on this property:",
        noActivity: "Property activity will appear here as real operations are connected.", edit: "Edit property details",
        created: "Property added", pending: "Waiting for marketing data connection",
        media: "Property photos & videos", noMedia: "No photos or videos uploaded for this property yet.", facebook: "Facebook", instagram: "Instagram",
        share: "Share property", shareWorking: "Preparing the card...", shareSaved: "Card saved", shareCopied: "Caption copied — paste it under the image", shareFailed: "Could not build the card"
    };
    const statusOptions = ["available", "reserved", property.transactionType === "rent" ? "rented" : "sold"];
    const statusLabel = (value) => labels[value] || labels.available;
    const typeLabel = ({ apartment: ar ? "شقة" : "Apartment", villa: ar ? "فيلا" : "Villa", duplex: "Duplex", chalet: ar ? "شاليه" : "Chalet", commercial: ar ? "تجاري" : "Commercial" })[property.propertyType] || property.propertyType;
    const finishingLabel = ({ finished: ar ? "تشطيب كامل" : "Fully finished", semi: ar ? "نصف تشطيب" : "Semi-finished", core: ar ? "بدون تشطيب" : "Core and shell" })[property.finishing] || "—";
    // صور العقار كصور صغيرة جوه المعلومات الأساسية، مش قسم لوحده
    const detailMedia = getPropertyMediaItems(property).filter((item) => item.previewUrl);
    const detailMediaShown = detailMedia.slice(0, 6);
    const detailMediaHidden = detailMedia.length - detailMediaShown.length;

    // كارت المشاركة: بنجهزه كصورة ونفتح مشاركة الموبايل، ولو مش متاحة بننزّله
    const [shareState, setShareState] = useState("idle");
    const handleShareCard = async () => {
        if (shareState === "working") return;
        setShareState("working");
        try {
            const coverItem = detailMedia.find((item) => item.previewUrl && !isVideoMedia(item));
            const blob = await buildPropertyShareCard({
                property,
                officeName,
                officePhone,
                isArabic: ar,
                coverUrl: coverItem ? coverItem.previewUrl : "",
            });
            const safeTitle = String(property.title || "aqary-property").replace(/[\\/:*?"<>|]+/g, " ").trim() || "aqary-property";
            const fileName = `${safeTitle}.png`;
            const file = new File([blob], fileName, { type: "image/png" });
            // لينك البوست بيروح في الكابشن اللي مع الصورة، لأن الصورة نفسها مش بتتداس
            const shareLinks = [];
            postRows.forEach((post) => {
                const link = post.permalink || post.instagram_permalink;
                if (link && !shareLinks.includes(link)) shareLinks.push(link);
            });
            const shareText = [
                property.title || "",
                shareCardPrice(property, ar),
                ...shareLinks.slice(0, 2),
            ].filter(Boolean).join("\n");
            // بننسخ الكابشن الأول عشان المتصفح بيسمح بالنسخ وقت الضغطة بس
            let captionCopied = false;
            if (shareLinks.length && typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
                try {
                    await navigator.clipboard.writeText(shareText);
                    captionCopied = true;
                } catch (error) {
                    /* لو المتصفح رفض النسخ بنكمل عادي */
                }
            }
            if (typeof navigator !== "undefined" && navigator.canShare && navigator.canShare({ files: [file] })) {
                const payload = { files: [file], title: property.title || "" };
                if (shareLinks.length) payload.text = shareText;
                await navigator.share(payload);
                setShareState(captionCopied ? "copied" : "idle");
                if (captionCopied) setTimeout(() => setShareState("idle"), 3000);
                return;
            }
            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = objectUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
            setShareState(captionCopied ? "copied" : "saved");
            setTimeout(() => setShareState("idle"), 3600);
        } catch (error) {
            if (error && error.name === "AbortError") {
                setShareState("idle");
                return;
            }
            console.warn("Could not build the share card:", error);
            setShareState("error");
            setTimeout(() => setShareState("idle"), 3200);
        }
    };

    const countText = (value) => Number(value || 0).toLocaleString(ar ? "ar-EG" : "en-US");
    const dateText = (value) => {
        const time = new Date(value || 0).getTime();
        if (!Number.isFinite(time) || time <= 0) return "—";
        return new Intl.DateTimeFormat(ar ? "ar-EG" : "en-US", { day: "numeric", month: "short", year: "numeric" }).format(time);
    };
    const timeText = (value) => {
        const time = new Date(value || 0).getTime();
        if (!Number.isFinite(time) || time <= 0) return "—";
        return new Intl.DateTimeFormat(ar ? "ar-EG" : "en-US", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(time);
    };
    const initialsOf = (name) => {
        const clean = String(name || "").trim();
        if (!clean) return "؟";
        const parts = clean.split(/\s+/).slice(0, 2);
        return parts.map((part) => part[0]).join("");
    };

    // بنقرا أرقام البوستات وتعليقاتها بتاعت العقار ده أول ما نفتح صفحته
    useEffect(() => {
        let alive = true;

        const loadPropertyNumbers = async () => {
            if (!SUPABASE_READY || !supabase) {
                if (alive) setDetailState("unavailable");
                return;
            }

            // من غير صاحب الحساب منعرفش نجيب أرقامه
            if (!ownerId) {
                setDetailState("unavailable");
                return;
            }

            setDetailState("loading");

            // بوستات العقار ده من social_posts (كل الأعمدة، عشان أعمدة إنستجرام تيجي معاها)
            const loadPropertyPosts = async () => {
                const postsResult = await supabase
                    .from("social_posts")
                    .select("*")
                    .eq("property_id", property.id)
                    .eq("owner_id", ownerId)
                    .order("posted_at", { ascending: false })
                    .limit(20);

                if (postsResult.error) console.warn("Could not load the property posts:", postsResult.error);
                return Array.isArray(postsResult.data) ? postsResult.data : [];
            };

            const posts = await loadPropertyPosts();

            if (!alive) return;

            const postIds = posts.map((post) => post.id).filter(Boolean);
            // عمود source بيقول التعليق جاي من أنهي منصة؛ لو لسه مش مضاف بنقرا من غيره وناخده من صف البوست
            const loadComments = async () => {
                if (!postIds.length) return { data: [] };
                const withSource = await supabase
                    .from("social_comments")
                    .select("id, body, permalink_url, commented_at, author_name, post_id, like_count, removed_at, source, account_id")
                    .in("post_id", postIds)
                    .eq("owner_id", ownerId)
                    .order("commented_at", { ascending: false })
                    .limit(20);
                if (!withSource.error) return withSource;
                return supabase
                    .from("social_comments")
                    .select("id, body, permalink_url, commented_at, author_name, post_id, like_count, removed_at, account_id")
                    .in("post_id", postIds)
                    .eq("owner_id", ownerId)
                    .order("commented_at", { ascending: false })
                    .limit(20);
            };
            const commentsRequest = loadComments();

            const [commentsResult, leadsResult] = await Promise.all([
                commentsRequest,
                supabase
                    .from("interactions")
                    .select("id, kind, note, happened_at, source")
                    .eq("property_id", property.id)
                    .eq("owner_id", ownerId)
                    .order("happened_at", { ascending: false })
                    .limit(20),
            ]);

            if (!alive) return;

            // صفحة اتفصلت من «ربط الحسابات»؟ بوستاتها وتعليقاتها متظهرش هنا
            const pageAllows = (accountId) => (!pageScope || !pageScope.ready ? true : pageScope.accountLinked(accountId));
            const livePosts = posts.filter((post) => pageAllows(post.account_id) && (!post.removed_at
                || (Boolean(post.instagram_media_id || post.instagram_permalink) && !post.instagram_removed_at)));
            const postById = new Map(posts.map((post) => [String(post.id), post]));
            const liveComments = (Array.isArray(commentsResult.data) ? commentsResult.data : [])
                .filter((comment) => !comment.removed_at && pageAllows(comment.account_id))
                .map((comment) => {
                    const post = postById.get(String(comment.post_id)) || null;
                    const source = comment.source || (post && post.source) || (post && post.instagram_permalink && !post.permalink ? "instagram" : "");
                    const fallbackLink = post
                        ? (source === "instagram" ? (post.instagram_permalink || post.permalink || "") : (post.permalink || post.instagram_permalink || ""))
                        : "";
                    return { ...comment, source, permalink: comment.permalink_url || fallbackLink };
                });
            setPostRows(livePosts);
            setCommentRows(liveComments);
            setLeadRows(Array.isArray(leadsResult.data) ? leadsResult.data : []);
            setDetailState(livePosts.length ? "ready" : "empty");
        };

        loadPropertyNumbers();

        return () => { alive = false; };
        // pageScope ثابت طالما الحسابات المربوطة ما اتغيرتش، فمش بيعمل ريفريش زيادة
    }, [property.id, ownerId, pageScope]);

    const totals = postRows.reduce((sum, post) => ({
        impressions: sum.impressions + (Number(post.impressions) || 0),
        interactions: sum.interactions + (Number(post.reactions_count) || 0) + (Number(post.comments_count) || 0),
        comments: sum.comments + (Number(post.comments_count) || 0),
    }), { impressions: 0, interactions: 0, comments: 0 });
    const lastSync = postRows.map((post) => post.stats_synced_at).filter(Boolean).sort().pop() || "";

    // تفاعلات العقار ده وعملاؤه: نفس كارتَي الداشبورد بس على بيانات العقار
    const propertyInteractions = useMemo(
        () => (interactions || []).filter((row) => String(row.property_id) === String(property.id)),
        [interactions, property.id],
    );
    const propertyClientRows = useMemo(() => {
        if (interestRows === null) return null;
        const ids = new Set(propertyInteractions.map((row) => String(row.client_id || "")).filter(Boolean));
        return interestRows.filter((row) => ids.has(String(row.client_id)));
    }, [interestRows, propertyInteractions]);
    const propertyClientSources = useMemo(() => buildClientSources(propertyInteractions), [propertyInteractions]);


    // سجل النشاط: بنكتب اللي إحنا متأكدين منه من الداتا بس
    const activityRows = [];
    const createdStamp = new Date(property.createdAt || property.id);
    if (Number.isFinite(createdStamp.getTime())) {
        activityRows.push({ key: "created", text: labels.created, time: createdStamp.toLocaleString(ar ? "ar-EG" : "en-US") });
    }
    postRows.forEach((post) => {
        const stamp = new Date(post.created_at || post.stats_synced_at || 0);
        if (!Number.isFinite(stamp.getTime()) || stamp.getTime() <= 0) return;
        activityRows.push({ key: `post-${post.id}`, text: ar ? "اتنشر بوست للعقار" : "Post published", time: stamp.toLocaleString(ar ? "ar-EG" : "en-US") });
    });

    return (
        <section className="property-details-screen">
            <button className="property-back-button" onClick={onBack}><Icon name="arrow" size={16} /> {labels.back}</button>
            <div className="property-details-hero">
                <div><span className="panel-kicker">AQARY / {ar ? "تفاصيل العقار" : "PROPERTY DETAILS"}</span><h1>{property.title}</h1><p>{property.area}{property.project ? ` · ${property.project}` : ""}</p></div>
                <div className="property-status-control"><label>{labels.status}</label><select value={status} onChange={(e) => { setStatus(e.target.value); onUpdateStatus(property.id, e.target.value); }}>{statusOptions.map(v => <option key={v} value={v}>{statusLabel(v)}</option>)}</select></div>
            </div>
            <div className="property-details-grid">
                <article className="property-detail-panel property-overview-panel"><h2>{labels.overview}</h2><div className="property-detail-price">{formatPropertyPrice(property, ar)}</div>
                    <div className="property-detail-facts">
                        {[[labels.transaction, labels.transaction], [labels.type, typeLabel], [labels.location, property.area || "—"], [labels.area, `${property.areaSizeValue || property.areaSize || "—"} م²`], [labels.rooms, property.bedrooms || "—"], [labels.baths, property.bathrooms || "—"], [labels.finishing, finishingLabel], [labels.project, property.project || "—"]].map(([k, v], i) => <div key={i}><small>{k}</small><strong>{v}</strong></div>)}
                    </div>
                    <div className="property-detail-description"><h3>{labels.description}</h3><p>{property.description || (ar ? "لا يوجد وصف إضافي لهذا العقار." : "No additional description.")}</p></div>
                    <div className="property-detail-media">
                        <h3>{labels.media}</h3>
                        {detailMediaShown.length
                            ? <div className="property-photo-preview-grid">
                                {detailMediaShown.map((item, index) => (
                                    <div className="property-photo-preview-item" key={item.id || index}>
                                        {isVideoMedia(item)
                                            ? <video src={item.previewUrl} muted playsInline preload="metadata" />
                                            : <img src={item.previewUrl} alt={item.name || property.title || "Property media"} />}
                                    </div>
                                ))}
                                {detailMediaHidden > 0 && <div className="property-detail-media-more">{`+${detailMediaHidden}`}</div>}
                            </div>
                            : <p className="property-data-note">{labels.noMedia}</p>}
                    </div>
                    <div className="property-detail-actions">
                        <button className="property-submit property-edit-button" onClick={() => onEdit(property.id)}>{labels.edit}<Icon name="edit" size={16} /></button>
                        <button className="property-submit property-share-button" onClick={handleShareCard} disabled={shareState === "working"}>
                            {shareState === "working" ? labels.shareWorking : shareState === "saved" ? labels.shareSaved : shareState === "copied" ? labels.shareCopied : shareState === "error" ? labels.shareFailed : labels.share}
                            <Icon name="share" size={16} />
                        </button>
                    </div>
                </article>
            </div>
            <div className="property-details-bottom">
                <article className="property-detail-panel property-numbers-panel">
                    <h2>{labels.marketing}</h2>
                    {detailState === "loading" ? (
                        <div className="property-empty compact"><p>{labels.loading}</p></div>
                    ) : detailState === "ready" ? (
                        <>
                            <div className="property-metric-grid">
                                <div><strong>{countText(postRows.length)}</strong><small>{labels.ads}</small></div>
                                <div><strong>{countText(totals.impressions)}</strong><small>{labels.views}</small></div>
                                <div><strong>{countText(totals.interactions)}</strong><small>{labels.reactions}</small></div>
                            </div>
                            <div className="property-post-list">
                                {postRows.map((post) => (
                                    <div className="property-post-row" key={post.id}>
                                        <span className="post-stat-icon"><Icon name="megaphone" size={15} /></span>
                                        <div className="post-stat-copy">
                                            <strong>{dateText(post.posted_at || post.published_at || post.created_at)}</strong>
                                            <small>{labels.reach} {countText(post.reach)}</small>
                                            <span className="post-stat-platforms">
                                                {post.permalink && !post.removed_at ? <span className="platform-chip is-facebook">{labels.facebook}</span> : null}
                                                {(post.instagram_permalink || post.instagram_media_id) && !post.instagram_removed_at ? <span className="platform-chip is-instagram">{labels.instagram}</span> : null}
                                            </span>
                                        </div>
                                        <div className="post-stat-numbers">
                                            <div className="post-stat-number"><b>{countText(post.impressions)}</b><span>{labels.viewsShort}</span></div>
                                            <div className="post-stat-number"><b>{countText((Number(post.reactions_count) || 0) + (Number(post.comments_count) || 0))}</b><span>{labels.reactionsShort}</span></div>
                                            <div className="post-stat-number"><b>{countText(post.comments_count)}</b><span>{labels.commentsShort}</span></div>
                                        </div>
                                        {post.permalink || post.instagram_permalink ? (
                                            <a className="post-stat-open" href={post.permalink || post.instagram_permalink} target="_blank" rel="noreferrer" aria-label={labels.openPost}>
                                                <Icon name="arrow" size={14} />
                                            </a>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                            {lastSync ? <p className="property-data-note">{labels.updated} {timeText(lastSync)}</p> : null}
                        </>
                    ) : (
                        <>
                            <div className="property-metric-grid">{[labels.ads, labels.views, labels.reactions].map((k) => <div key={k}><strong>—</strong><small>{k}</small></div>)}</div>
                            <p className="property-data-note">{detailState === "unavailable" ? labels.noData : labels.noPosts}</p>
                        </>
                    )}
                </article>
                <article className="property-detail-panel property-activity-panel">
                    <h2>{labels.activity}</h2>
                    {activityRows.length ? (
                        <div className="property-activity-list">
                            {activityRows.map((row) => (
                                <div className="property-activity-item" key={row.key}>
                                    <span className="activity-dot" />
                                    <div><strong>{row.text}</strong><small>{row.time}</small></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="property-data-note">{labels.noActivity}</p>
                    )}
                </article>
            </div>
            {postRows.length > 0 && (
                <section className="dashboard-activity-grid">
                    <InteractionsCard
                        lang={lang}
                        items={propertyInteractions}
                        clients={clients}
                        properties={[{ id: property.id, title: property.title }]}
                        onOpenClient={onOpenClient}
                        onOpenAll={onOpenAllInteractions}
                    />
                    <ClientsCard
                        lang={lang}
                        rows={propertyClientRows}
                        sourcesByClient={propertyClientSources}
                        onOpenClient={onOpenClient}
                        onOpenAll={onOpenAllClients}
                    />
                </section>
            )}
            <div className="property-activity-line">
                <span className="activity-dot" />
                <span>{labels.created} · {(() => { const created = new Date(property.createdAt || property.id); return Number.isFinite(created.getTime()) ? created.toLocaleString(ar ? "ar-EG" : "en-US") : "—"; })()}</span>
            </div>
        </section>
    );
}

// ===== كروت التفاعلات والعملاء: كارت واحد مستخدم في الداشبورد وتفاصيل العقار =====
// الحد الأقصى للتحميل في الصفحات الكاملة، وبنحمّل على دفعات عشان الصفحة ما تتعلقش
const ALL_PAGE_LIMIT = 500;
const ALL_PAGE_BATCH = 200;

function formatCount(value, isArabic) {
    return Number(value || 0).toLocaleString(isArabic ? "ar-EG" : "en-US");
}

function buildInteractionRows(interactions, clients, properties, isArabic) {
    const clientById = new Map((clients || []).map((client) => [String(client.id), client]));
    const propertyById = new Map((properties || []).map((property) => [String(property.id), property]));
    return (interactions || []).map((interaction, index) => {
        const client = interaction.client_id ? clientById.get(String(interaction.client_id)) : null;
        const property = interaction.property_id ? propertyById.get(String(interaction.property_id)) : null;
        const source = interaction.source === "facebook" || interaction.source === "instagram" ? interaction.source : "";
        return {
            id: interaction.id,
            clientId: interaction.client_id || null,
            avatarIndex: (index % 3) + 1,
            name: (client && client.name) || (isArabic ? "عميل" : "Customer"),
            initials: getInitials((client && client.name) || "", "؟"),
            propertyTitle: (property && property.title) || "",
            note: interaction.note || "",
            source,
            sourceLabel: source === "instagram" ? (isArabic ? "إنستجرام" : "Instagram") : (isArabic ? "فيسبوك" : "Facebook"),
            time: formatDateTime(interaction.happened_at, isArabic),
        };
    });
}

// منصة كل عميل من تفاعلاته (فيسبوك / إنستجرام)
function buildClientSources(interactions) {
    const map = new Map();
    (interactions || []).forEach((interaction) => {
        if (!interaction.client_id) return;
        if (interaction.source !== "facebook" && interaction.source !== "instagram") return;
        const key = String(interaction.client_id);
        if (!map.has(key)) map.set(key, []);
        if (!map.get(key).includes(interaction.source)) map.get(key).push(interaction.source);
    });
    return map;
}

// بننزل بكارت في وسط الشاشة، بسلاسة إلا لو المستخدم طالب تقليل الحركة، وبننقل الفوكس عليه
function scrollToNode(node) {
    if (!node) return;
    const reduced = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof node.focus === "function") node.focus({ preventScroll: true });
    node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
}

function InteractionRow({ item, onOpenClient }) {
    const clickable = Boolean(onOpenClient && item.clientId);
    return (
        <div
            className={`dashboard-interaction ${clickable ? "is-clickable" : ""}`}
            role={clickable ? "button" : undefined}
            tabIndex={clickable ? 0 : undefined}
            onClick={clickable ? () => onOpenClient(item.clientId) : undefined}
            onKeyDown={clickable ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenClient(item.clientId); } } : undefined}
        >
            <div className={`dashboard-avatar avatar-${item.avatarIndex}`}>{item.initials}</div>
            <div className="dashboard-interaction-content">
                <div className="dashboard-interaction-top">
                    <strong>{item.name}</strong>
                    {item.source ? <span className={`platform-chip is-${item.source}`}>{item.sourceLabel}</span> : null}
                </div>
                {item.propertyTitle && <small>{item.propertyTitle}</small>}
                {item.note && <p>“{item.note}”</p>}
                <time>{item.time}</time>
            </div>
        </div>
    );
}

function InteractionsCard({ lang, items = [], clients = [], properties = [], onOpenClient = null, onOpenAll = null, cardRef = null }) {
    const isArabic = lang === "ar";
    // مطوي = ٣ صفوف، مفتوح = ٦، وزرار واحد بس بيظهر في المرة
    const [expanded, setExpanded] = useState(false);
    const rows = useMemo(() => buildInteractionRows(items, clients, properties, isArabic), [items, clients, properties, isArabic]);
    const shown = rows.slice(0, expanded ? 6 : 3);
    const canExpand = rows.length > 3;

    return (
        <article className="panel interactions-panel scroll-target" ref={cardRef} tabIndex={-1}>
            <div className="panel-heading">
                <div>
                    <div className="panel-kicker">{isArabic ? "تفاعلات العملاء" : "CUSTOMER INTERACTIONS"}</div>
                    <h2>{isArabic ? "أحدث التفاعلات والتعليقات" : "Latest interactions"}</h2>
                    <p>{isArabic ? "تابع ما يقوله الناس على عقاراتك" : "See what people are saying about your properties"}</p>
                </div>
            </div>
            {shown.length === 0 ? (
                <div className="property-empty compact">
                    <Icon name="message-circle" size={22} />
                    <p>{isArabic
                        ? "لسه مفيش تفاعلات. التفاعلات بتوصل لما تربط حساباتك وتنشر، أو لما تضيف عميل بنفسك."
                        : "No interactions yet. They arrive once you connect your accounts and publish, or when you add a customer yourself."}</p>
                </div>
            ) : (
                <div className="dashboard-interaction-list">
                    {shown.map((item) => (
                        <InteractionRow key={item.id} item={item} onOpenClient={onOpenClient} />
                    ))}
                </div>
            )}
            <div className="panel-card-actions">
                {canExpand ? (
                    <button type="button" className="view-all-button card-more-button" onClick={() => setExpanded((current) => !current)}>
                        {expanded ? (isArabic ? "عرض أقل" : "Show less") : (isArabic ? "عرض المزيد" : "Show more")}
                    </button>
                ) : null}
                {onOpenAll ? (
                    <button type="button" className="marketing-primary-button card-primary-wide" onClick={onOpenAll}>
                        <span>{isArabic ? "كل التفاعلات" : "All interactions"}</span>
                        <Icon name="arrow" size={15} />
                    </button>
                ) : null}
            </div>
        </article>
    );
}

function LeadTableRow({ row, index, isArabic, sources = [], onOpenClient = null }) {
    const clickable = Boolean(onOpenClient && row.client_id);
    const score = Number(row.score) || 0;
    return (
        <div
            className={`lead-table-row ${clickable ? "is-clickable" : ""}`}
            style={{ animationDelay: `${index * 55}ms` }}
            role={clickable ? "button" : undefined}
            tabIndex={clickable ? 0 : undefined}
            onClick={clickable ? () => onOpenClient(row.client_id) : undefined}
            onKeyDown={clickable ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenClient(row.client_id); } } : undefined}
        >
            <div className="lead-name-cell">
                <div className={`lead-avatar avatar-${(index % 5) + 1}`}>
                    {getInitials(row.name || "", "؟")}
                </div>
                <strong>{row.name || (isArabic ? "عميل" : "Customer")}</strong>
            </div>

            <div className="lead-property-cell">
                <span>{row.last_property_title || (isArabic ? "بدون عقار محدد" : "No property yet")}</span>
                <small>{isArabic
                    ? `${formatCount(row.interactions_count, true)} تفاعل`
                    : `${formatCount(row.interactions_count, false)} interactions`}</small>
                {sources.length > 0 && (
                    <div className="lead-platform-chips">
                        {sources.map((source) => (
                            <span className={`platform-chip is-${source}`} key={`${row.client_id}-${source}`}>
                                {source === "instagram" ? (isArabic ? "إنستجرام" : "Instagram") : (isArabic ? "فيسبوك" : "Facebook")}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div className="lead-score-cell">
                <div className="score-track">
                    <span style={{ width: `${Math.max(4, Math.min(100, score))}%` }} />
                </div>
                <strong>{formatCount(score, isArabic)}</strong>
            </div>

            <div>
                <span className={`lead-status status-${row.band || "cool"}`}>
                    {row.band === "hot"
                        ? (isArabic ? "مهتم جدًا" : "Hot")
                        : row.band === "warm"
                            ? (isArabic ? "مهتم" : "Warm")
                            : (isArabic ? "اهتمام مبدئي" : "Cool")}
                </span>
            </div>
        </div>
    );
}

// صف العميل في صفحة «كل العملاء»: أفاتار + اسم + درجة الاهتمام + التصنيف
function AllClientRow({ row, index, isArabic, onOpenClient = null }) {
    const clickable = Boolean(onOpenClient && row.client_id);
    const score = Number(row.score) || 0;
    return (
        <div
            className={`all-client-row ${clickable ? "is-clickable" : ""}`}
            style={{ animationDelay: `${index * 40}ms` }}
            role={clickable ? "button" : undefined}
            tabIndex={clickable ? 0 : undefined}
            onClick={clickable ? () => onOpenClient(row.client_id) : undefined}
            onKeyDown={clickable ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenClient(row.client_id); } } : undefined}
        >
            <div className={`lead-avatar avatar-${(index % 5) + 1}`}>
                {getInitials(row.name || "", "؟")}
            </div>
            <div className="all-client-copy">
                <strong>{row.name || (isArabic ? "عميل" : "Customer")}</strong>
                <small>{isArabic
                    ? `${formatCount(row.interactions_count, true)} تفاعل`
                    : `${formatCount(row.interactions_count, false)} interactions`}</small>
            </div>
            <div className="all-client-score">
                <div className="score-track">
                    <span style={{ width: `${Math.max(4, Math.min(100, score))}%` }} />
                </div>
                <strong>{formatCount(score, isArabic)}</strong>
            </div>
            <span className={`lead-status status-${row.band || "cool"}`}>
                {row.band === "hot"
                    ? (isArabic ? "مهتم جدًا" : "Hot")
                    : row.band === "warm"
                        ? (isArabic ? "مهتم" : "Warm")
                        : (isArabic ? "اهتمام مبدئي" : "Cool")}
            </span>
        </div>
    );
}

function ClientsCard({ lang, rows = null, sourcesByClient = null, onOpenClient = null, onOpenAll = null, cardRef = null }) {
    const isArabic = lang === "ar";
    const [expanded, setExpanded] = useState(false);
    const allRows = rows || [];
    const shown = allRows.slice(0, expanded ? 6 : 3);
    const canExpand = allRows.length > 3;

    return (
        <article className="panel latest-panel top-customers-panel scroll-target" ref={cardRef} tabIndex={-1}>
            <div className="panel-heading">
                <div>
                    <div className="panel-kicker">{isArabic ? "تصنيف العملاء" : "CUSTOMER RANKING"}</div>
                    <h2>{isArabic ? "أهم العملاء" : "Top customers"}</h2>
                    <p>{isArabic ? "مرتبين بدرجة الاهتمام من تفاعلاتهم الحقيقية" : "Ranked by interest score from their real interactions"}</p>
                </div>
            </div>

            {rows === null ? (
                <div className="property-empty compact">
                    <Icon name="users" size={22} />
                    <p>{isArabic ? "ترتيب العملاء لسه مش متفعّل على السيرفر." : "Customer ranking is not enabled on the server yet."}</p>
                </div>
            ) : shown.length === 0 ? (
                <div className="property-empty compact">
                    <Icon name="users" size={22} />
                    <p>{isArabic
                        ? "لسه مفيش عملاء على حسابك. أول ما حد يتفاعل مع بوستات صفحتك هيتحول لعميل ويظهر هنا بدرجة اهتمامه."
                        : "No customers yet. When someone interacts with your Page posts they become a customer and show up here with their interest score."}</p>
                </div>
            ) : (
                <div className="lead-table">
                    <div className="lead-table-head">
                        <span>{isArabic ? "العميل" : "Customer"}</span>
                        <span>{isArabic ? "آخر اهتمام" : "Last interest"}</span>
                        <span>{isArabic ? "درجة الاهتمام" : "Interest score"}</span>
                        <span>{isArabic ? "التصنيف" : "Band"}</span>
                    </div>
                    {shown.map((row, index) => (
                        <LeadTableRow
                            key={row.client_id}
                            row={row}
                            index={index}
                            isArabic={isArabic}
                            sources={(sourcesByClient && sourcesByClient.get(String(row.client_id))) || []}
                            onOpenClient={onOpenClient}
                        />
                    ))}
                </div>
            )}

            <div className="panel-card-actions">
                {canExpand ? (
                    <button type="button" className="view-all-button card-more-button" onClick={() => setExpanded((current) => !current)}>
                        {expanded ? (isArabic ? "عرض أقل" : "Show less") : (isArabic ? "عرض المزيد" : "Show more")}
                    </button>
                ) : null}
                {onOpenAll ? (
                    <button type="button" className="marketing-primary-button card-primary-wide" onClick={onOpenAll}>
                        <span>{isArabic ? "عرض كل العملاء" : "All customers"}</span>
                        <Icon name="arrow" size={15} />
                    </button>
                ) : null}
            </div>
        </article>
    );
}

// ===== الصفحة الكاملة: كل التفاعلات / كل العملاء =====
function AllScreenHeader({ title, subtitle, count, isArabic, loading, onBack }) {
    return (
        <div className="all-screen-head">
            <button type="button" className="property-back-button screen-back-button" onClick={onBack} aria-label={isArabic ? "رجوع" : "Back"}>
                <Icon name="arrow" size={16} />
            </button>
            <div className="screen-title-block">
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>
            {loading ? null : <span className="screen-count">{formatCount(count, isArabic)}</span>}
        </div>
    );
}

function PeriodFilter({ value, onChange, isArabic }) {
    const options = [
        { id: "7", label: isArabic ? "آخر ٧ أيام" : "Last 7 days" },
        { id: "30", label: isArabic ? "آخر ٣٠ يوم" : "Last 30 days" },
        { id: "90", label: isArabic ? "آخر ٩٠ يوم" : "Last 90 days" },
    ];
    return (
        <div className="filter-row">
            {options.map((option) => (
                <button
                    type="button"
                    key={option.id}
                    className={`filter-chip ${value === option.id ? "is-active" : ""}`}
                    aria-pressed={value === option.id}
                    onClick={() => onChange(option.id)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

// بنقرأ على دفعات لحد ٥٠٠ صف، عشان الليستة الكبيرة ما تعلقش الشاشة
async function loadRowsInBatches(queryForRange) {
    let collected = [];
    for (let from = 0; from < ALL_PAGE_LIMIT; from += ALL_PAGE_BATCH) {
        const to = Math.min(from + ALL_PAGE_BATCH, ALL_PAGE_LIMIT) - 1;
        const result = await queryForRange(from, to);
        if (result.error) return { rows: collected, error: result.error };
        const batch = Array.isArray(result.data) ? result.data : [];
        collected = collected.concat(batch);
        if (batch.length < ALL_PAGE_BATCH) break;
    }
    return { rows: collected, error: null };
}

function AllInteractionsPage({ lang, ownerId = "", pageScope = null, clients = [], properties = [], onBack, onOpenClient = null }) {
    const isArabic = lang === "ar";
    const [period, setPeriod] = useState("30");
    const [rows, setRows] = useState([]);
    const [loadedKey, setLoadedKey] = useState("");
    const [failedKey, setFailedKey] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const requestKey = `${ownerId}|${period}|${reloadKey}`;
    const loading = Boolean(ownerId) && loadedKey !== requestKey;
    const failed = failedKey === requestKey;

    useEffect(() => {
        if (!ownerId) return undefined;

        let alive = true;
        const since = new Date(Date.now() - Number(period) * 24 * 60 * 60 * 1000).toISOString();

        loadRowsInBatches((from, to) => supabase
            .from("interactions")
            .select("*")
            .eq("owner_id", ownerId)
            .gte("happened_at", since)
            .order("happened_at", { ascending: false })
            .range(from, to)
        ).then((result) => {
            if (!alive) return;
            setRows(result.rows);
            setFailedKey(result.error ? requestKey : "");
            setLoadedKey(requestKey);
        });

        return () => { alive = false; };
    }, [ownerId, period, reloadKey, requestKey]);

    // صفحة اتفصلت من «ربط الحسابات»؟ تفاعلاتها ما تظهرش
    const visibleRows = useMemo(() => rows.filter((row) => {
        if (!pageScope || !pageScope.ready) return true;
        return pageScope.pageLinked(row.page_name) && pageScope.accountLinked(row.account_id);
    }), [rows, pageScope]);

    const displayRows = useMemo(() => buildInteractionRows(visibleRows, clients, properties, isArabic), [visibleRows, clients, properties, isArabic]);

    return (
        <section className="all-screen">
            <AllScreenHeader
                title={isArabic ? "كل التفاعلات" : "All interactions"}
                subtitle={isArabic ? "كل تعليقات وتفاعلات عملائك في مكان واحد" : "Every comment and interaction across your properties"}
                count={displayRows.length}
                isArabic={isArabic}
                loading={loading}
                onBack={onBack}
            />
            <PeriodFilter value={period} onChange={setPeriod} isArabic={isArabic} />

            {failed ? (
                <article className="panel all-list-panel">
                    <div className="property-empty compact">
                        <Icon name="message-circle" size={22} />
                        <p>{isArabic ? "مش قادرين نجيب التفاعلات دلوقتي. جرّب تاني." : "We could not load the interactions right now. Try again."}</p>
                        <button type="button" className="view-all-button card-more-button" onClick={() => setReloadKey((current) => current + 1)}>
                            {isArabic ? "جرّب تاني" : "Try again"}
                        </button>
                    </div>
                </article>
            ) : loading ? (
                <article className="panel all-list-panel">
                    <div className="property-empty compact">
                        <Icon name="message-circle" size={22} />
                        <p>{isArabic ? "بنجهّز التفاعلات..." : "Loading the interactions..."}</p>
                    </div>
                </article>
            ) : displayRows.length === 0 ? (
                <article className="panel all-list-panel">
                    <div className="property-empty compact">
                        <Icon name="message-circle" size={22} />
                        <p>{isArabic ? "مفيش تفاعلات في الفترة دي." : "No interactions in this period."}</p>
                    </div>
                </article>
            ) : (
                <article className="panel all-list-panel">
                    <div className="dashboard-interaction-list">
                        {displayRows.map((item) => (
                            <InteractionRow key={item.id} item={item} onOpenClient={onOpenClient} />
                        ))}
                    </div>
                </article>
            )}
        </section>
    );
}

function AllClientsPage({ lang, ownerId = "", pageScope = null, onBack, onOpenClient = null }) {
    const isArabic = lang === "ar";
    const [period, setPeriod] = useState("30");
    const [rows, setRows] = useState([]);
    const [loadedKey, setLoadedKey] = useState("");
    const [failedKey, setFailedKey] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const requestKey = `${ownerId}|${period}|${reloadKey}`;
    const loading = Boolean(ownerId) && loadedKey !== requestKey;
    const failed = failedKey === requestKey;

    useEffect(() => {
        if (!ownerId) return undefined;

        let alive = true;
        const since = new Date(Date.now() - Number(period) * 24 * 60 * 60 * 1000).toISOString();

        const loadPage = async () => {
            // تفاعلات الفترة: منها بنعرف مين تفاعل وامتى، ومنها شيب المنصة
            // ملاحظة: جدول interactions مفيهوش page_name ولا account_id، فبنقرأ الأعمدة الموجودة بس
            const interactionsResult = await loadRowsInBatches((from, to) => supabase
                .from("interactions")
                .select("id, client_id, source, happened_at")
                .eq("owner_id", ownerId)
                .gte("happened_at", since)
                .order("happened_at", { ascending: false })
                .range(from, to));

            const rankingResult = await loadRowsInBatches((from, to) => supabase
                .from("client_interest")
                .select("*")
                .eq("owner_id", ownerId)
                .order("score", { ascending: false })
                .range(from, to));

            return {
                interactions: interactionsResult.rows,
                ranking: rankingResult.rows,
                error: interactionsResult.error || rankingResult.error,
            };
        };

        loadPage().then((result) => {
            if (!alive) return;
            if (result.error) console.warn("Could not load the customers page:", result.error);
            const liveInteractions = result.interactions;

            const lastSeen = new Map();
            liveInteractions.forEach((row) => {
                if (!row.client_id) return;
                const key = String(row.client_id);
                const time = new Date(row.happened_at || 0).getTime();
                if (!Number.isFinite(time) || time <= 0) return;
                if (!lastSeen.has(key) || lastSeen.get(key) < time) lastSeen.set(key, time);
            });

            const cutoff = Date.now() - Number(period) * 24 * 60 * 60 * 1000;
            const sourcesByClient = buildClientSources(liveInteractions);
            const liveRows = result.ranking.filter((row) => {
                const stamp = row.last_interest_at || row.last_interaction_at || "";
                const time = stamp ? new Date(stamp).getTime() : (lastSeen.get(String(row.client_id)) || 0);
                return Number.isFinite(time) && time >= cutoff;
            });

            setRows(liveRows.map((row) => ({ row, sources: sourcesByClient.get(String(row.client_id)) || [] })));
            setFailedKey(result.error ? requestKey : "");
            setLoadedKey(requestKey);
        });

        return () => { alive = false; };
    }, [ownerId, period, pageScope, reloadKey, requestKey]);

    return (
        <section className="all-screen">
            <AllScreenHeader
                title={isArabic ? "كل العملاء" : "All customers"}
                subtitle={isArabic ? "كل عميل على حسابك ودرجة اهتمامه" : "Every customer on your account and their interest score"}
                count={rows.length}
                isArabic={isArabic}
                loading={loading}
                onBack={onBack}
            />
            <PeriodFilter value={period} onChange={setPeriod} isArabic={isArabic} />

            {failed ? (
                <article className="panel all-list-panel">
                    <div className="property-empty compact">
                        <Icon name="users" size={22} />
                        <p>{isArabic ? "مش قادرين نجيب العملاء دلوقتي. جرّب تاني." : "We could not load the customers right now. Try again."}</p>
                        <button type="button" className="view-all-button card-more-button" onClick={() => setReloadKey((current) => current + 1)}>
                            {isArabic ? "جرّب تاني" : "Try again"}
                        </button>
                    </div>
                </article>
            ) : loading ? (
                <article className="panel all-list-panel">
                    <div className="property-empty compact">
                        <Icon name="users" size={22} />
                        <p>{isArabic ? "بنجهّز العملاء..." : "Loading the customers..."}</p>
                    </div>
                </article>
            ) : rows.length === 0 ? (
                <article className="panel all-list-panel">
                    <div className="property-empty compact">
                        <Icon name="users" size={22} />
                        <p>{isArabic ? "مفيش عملاء في الفترة دي." : "No customers in this period."}</p>
                    </div>
                </article>
            ) : (
                <article className="panel all-list-panel">
                    {rows.map((item, index) => (
                        <AllClientRow
                            key={item.row.client_id}
                            row={item.row}
                            index={index}
                            isArabic={isArabic}
                            onOpenClient={onOpenClient}
                        />
                    ))}
                </article>
            )}
        </section>
    );
}


/* ============================================================
   خطة اليوم: بنحسب من الداتا اللي عندنا إيه اللي محتاج يتعمل
   النهاردة. اليوم بيبدأ ٤ الفجر، والخطة بتتثبت أول ما تفتح
   وبتتحسب حالتها لايف — البند بيخلص لوحده لما سببه يروح.
   ============================================================ */
const DAILY_PLAN_KEY = "aqarly_daily_plan";
const DAILY_PLAN_SEEN_KEY = "aqarly_daily_plan_seen";
const DAILY_PLAN_RESET_HOUR = 4;
const DAY_MS = 86400000;

// مفتاح اليوم: أي وقت قبل ٤ الفجر بيتحسب على اليوم اللي فات
function dailyPlanDayKey(date = new Date()) {
    const shifted = new Date(date.getTime());
    if (shifted.getHours() < DAILY_PLAN_RESET_HOUR) shifted.setDate(shifted.getDate() - 1);
    const year = shifted.getFullYear();
    const month = String(shifted.getMonth() + 1).padStart(2, "0");
    const day = String(shifted.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function readDailyPlanStore() {
    try {
        const raw = localStorage.getItem(DAILY_PLAN_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.items)) return null;
        return parsed;
    } catch (error) {
        return null;
    }
}

function writeDailyPlanStore(store) {
    try {
        localStorage.setItem(DAILY_PLAN_KEY, JSON.stringify(store));
    } catch (error) {
        console.warn("Could not save the daily plan:", error);
    }
}

// بنود الخطة بتتحسب من الداتا اللي عندنا، والعدد بيطلع لوحده: اللي محتاج شغل بس
function buildDailyPlanData({ properties = [], clients = [], interactions = [], campaigns = [], interestRows = [], posts = [] }) {
    const now = Date.now();

    // آخر تفاعل وعدد تفاعلات كل عميل
    const lastInteractionByClient = new Map();
    const interactionCountByClient = new Map();
    interactions.forEach((row) => {
        if (!row || !row.client_id) return;
        const key = String(row.client_id);
        interactionCountByClient.set(key, (interactionCountByClient.get(key) || 0) + 1);
        const stamp = new Date(row.happened_at || 0).getTime();
        if (Number.isFinite(stamp) && stamp > (lastInteractionByClient.get(key) || 0)) lastInteractionByClient.set(key, stamp);
    });

    // عميل مستني رد: آخره تفاعل عدّى عليه أكتر من يوم ولسه في آخر أسبوعين
    const waitingClients = clients.filter((client) => {
        if (!client || !client.id) return false;
        const stamp = lastInteractionByClient.get(String(client.id)) || 0;
        if (!stamp) return false;
        if (now - stamp < DAY_MS) return false;
        if (now - stamp > 14 * DAY_MS) return false;
        return true;
    });

    // عميل اهتمامه عالي ولسه محدش كلّمه: الاهتمام عالي وتفاعله لسه تعليقه الأول
    const highInterestClients = (interestRows || []).filter((row) => {
        if (!row || !row.client_id) return false;
        const high = row.band ? row.band === "hot" : (Number(row.score) || 0) >= 70;
        if (!high) return false;
        return (interactionCountByClient.get(String(row.client_id)) || 0) <= 1;
    });

    // بوست منشور من أسبوع ومشاهداته ضعيفة مقارنة بباقي بوستاته
    const livePostRows = (posts || []).filter((post) => post && !post.removed_at && (post.permalink || post.instagram_permalink));
    const postImpressions = (post) => Number(post.impressions) || 0;
    const postAge = (post) => {
        const stamp = new Date(post.posted_at || post.published_at || post.created_at || 0).getTime();
        return Number.isFinite(stamp) && stamp > 0 ? now - stamp : 0;
    };
    const comparedImpressions = livePostRows.map(postImpressions).filter((value) => value > 0).sort((a, b) => a - b);
    const medianImpressions = comparedImpressions.length ? comparedImpressions[Math.floor(comparedImpressions.length / 2)] : 0;
    // لو عنده بوستات كفاية بنقارن بنص مشاهداتهم، ولو لسه جديد بنستخدم رقم بسيط
    const weakThreshold = comparedImpressions.length >= 3 ? Math.max(20, medianImpressions * 0.4) : 100;
    const weakPosts = livePostRows.filter((post) => postAge(post) >= 7 * DAY_MS && postImpressions(post) < weakThreshold);

    // عميل جديد لسه محدش كلّمه: اتضاف خلال ٣ أيام وتفاعله مرة واحدة
    const freshClients = clients.filter((client) => {
        if (!client || !client.created_at) return false;
        const createdAt = new Date(client.created_at).getTime();
        if (!Number.isFinite(createdAt)) return false;
        if (now - createdAt > 3 * DAY_MS) return false;
        return (interactionCountByClient.get(String(client.id)) || 0) <= 1;
    });

    const publishedAtByProperty = new Map();
    campaigns.forEach((campaign) => {
        if (!campaign) return;
        // بنقبل شكل الصف من السيرفر وشكل الكامبين بعد التحويل
        const propertyId = campaign.propertyId || campaign.property_id;
        const rawStamp = campaign.publishedAt || campaign.published_at;
        if (!propertyId || !rawStamp) return;
        const stamp = typeof rawStamp === "number" ? rawStamp : new Date(rawStamp).getTime();
        if (!Number.isFinite(stamp) || stamp <= 0) return;
        const key = String(propertyId);
        if (!publishedAtByProperty.has(key) || stamp > publishedAtByProperty.get(key)) publishedAtByProperty.set(key, stamp);
    });

    // عقار متاح بقاله أسبوع مش منشور
    const unpublished = [];
    properties.forEach((property) => {
        if (!property) return;
        if ((property.status || "available") !== "available") return;
        const created = property.createdAt ? new Date(property.createdAt).getTime() : 0;
        if (Number.isFinite(created) && created > 0 && now - created < 2 * DAY_MS) return;
        const lastPublished = publishedAtByProperty.get(String(property.id)) || 0;
        if (lastPublished && now - lastPublished < 7 * DAY_MS) return;
        unpublished.push({ key: `publish-${property.id}`, kind: "publish", propertyId: property.id, title: property.title || "" });
    });

    // عقارات متاحة من أكتر من شهر
    const staleCount = properties.filter((property) => {
        if (!property || (property.status || "available") !== "available") return false;
        const created = property.createdAt ? new Date(property.createdAt).getTime() : 0;
        return Number.isFinite(created) && created > 0 && now - created > 30 * DAY_MS;
    }).length;

    // الترتيب بالأهم: اللي بيخسره لو سابه الأول. عميل مستني رد قبل عميل جديد،
    // والاتنين قبل عقار واقف مش منشور، والعقار القديم آخر حاجة
    const candidates = [];
    if (waitingClients.length) candidates.push({ key: "waiting-clients", kind: "waiting", count: waitingClients.length });
    if (highInterestClients.length) candidates.push({ key: "high-interest", kind: "interest", count: highInterestClients.length });
    unpublished.forEach((item) => candidates.push(item));
    if (staleCount) candidates.push({ key: "stale-available", kind: "stale", count: staleCount });
    if (weakPosts.length) candidates.push({ key: "weak-posts", kind: "weak", count: weakPosts.length });

    return {
        candidates,
        freshClientCount: freshClients.length,
        waitingClientCount: waitingClients.length,
        highInterestCount: highInterestClients.length,
        weakPostCount: weakPosts.length,
        publishedAtByProperty,
    };
}

// البند خلص ولا لأ: من الداتا، أو بزرار «تم» للحالات اللي مش بنشوفها
function isDailyPlanItemDone(item, doneMap, planData) {
    if (!item) return false;
    if (doneMap && doneMap[item.key]) return true;
    if (item.kind === "waiting") return (planData.waitingClientCount || 0) === 0;
    if (item.kind === "interest") return (planData.highInterestCount || 0) === 0;
    if (item.kind === "clients") return planData.freshClientCount === 0;
    if (item.kind === "publish") {
        const lastPublished = planData.publishedAtByProperty.get(String(item.propertyId)) || 0;
        return lastPublished > 0 && lastPublished >= (item.firstSeen || 0);
    }
    return false;
}

function Dashboard({ lang, setActive, openProperties, properties = [], clients = [], interactions = [], alerts = [], socialPosts = [], campaigns = [], onOpenProperty = null, interestRows = null, loading = false, onOpenClient = null, onOpenAllInteractions = null, onOpenAllClients = null, onOpenMarketing = null, ownerId = "" }) {
    const isArabic = lang === "ar";
    const [period, setPeriod] = useState("30");
    // عدد التفاعلات في الفترة: بنعدّه من السيرفر عشان الرقم يبقى دقيق مهما كان عددهم
    const [periodCount, setPeriodCount] = useState(null);
    // مراجع الكارتين اللي كروت الإحصائيات بتنزل عندهم
    const interactionsCardRef = useRef(null);
    const clientsCardRef = useRef(null);

    const periodDays = Number(period);
    // eslint-disable-next-line react-hooks/purity -- rolling window is meant to be recomputed on every render
    const since = Date.now() - periodDays * 24 * 60 * 60 * 1000;

    useEffect(() => {
        if (!ownerId || !SUPABASE_READY || !supabase) return undefined;

        let alive = true;
        const sinceIso = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000).toISOString();

        supabase
            .from("interactions")
            .select("id", { count: "exact", head: true })
            .eq("owner_id", ownerId)
            .gte("happened_at", sinceIso)
            .then((result) => {
                if (!alive) return;
                setPeriodCount(result && !result.error && typeof result.count === "number" ? result.count : null);
            });

        return () => { alive = false; };
    }, [ownerId, periodDays]);
    const isNew = (value) => {
        const time = new Date(value || 0).getTime();
        return Number.isFinite(time) && time >= since;
    };

    const propertyById = new Map(properties.map((property) => [property.id, property]));

    // منصة كل عميل: من تفاعلاته (فيسبوك / إنستجرام)
    const knownSource = (value) => value === "facebook" || value === "instagram";
    const clientSources = new Map();
    interactions.forEach((interaction) => {
        if (!interaction.client_id || !knownSource(interaction.source)) return;
        const key = String(interaction.client_id);
        if (!clientSources.has(key)) clientSources.set(key, []);
        if (!clientSources.get(key).includes(interaction.source)) clientSources.get(key).push(interaction.source);
    });

    const availableProperties = properties.filter((property) => (property.status || "available") === "available").length;
    const periodInteractions = interactions.filter((interaction) => isNew(interaction.happened_at)).length;
    const newClients = clients.filter((client) => isNew(client.created_at)).length;

    // أداء البوستات: الأرقام جاية من فيسبوك ومحفوظة في social_posts
    const postDateText = (value) => {
        const time = new Date(value || 0).getTime();
        if (!Number.isFinite(time) || time <= 0) return isArabic ? "—" : "—";
        return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", { day: "numeric", month: "short", year: "numeric" }).format(time);
    };
    const postClockText = (value) => {
        const time = new Date(value || 0).getTime();
        if (!Number.isFinite(time) || time <= 0) return "";
        return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", { hour: "numeric", minute: "2-digit" }).format(time);
    };

    // صف البوست فيه المنصتين: بنعلم كل منصة على حدة، وأرقام إنستجرام بتظهر لوحدها
    const platformText = (platform) => (platform === "instagram" ? (isArabic ? "إنستجرام" : "Instagram") : (isArabic ? "فيسبوك" : "Facebook"));
    const postPlatforms = (post) => {
        const list = [];
        if (post.permalink && !post.removed_at) list.push("facebook");
        if ((post.instagram_permalink || post.instagram_media_id) && !post.instagram_removed_at) list.push("instagram");
        if (!list.length && knownSource(post.source)) list.push(post.source);
        return list;
    };
    const postIsLive = (post) => !post.removed_at
        || (Boolean(post.instagram_media_id || post.instagram_permalink) && !post.instagram_removed_at);

    const allPosts = socialPosts.filter(postIsLive).map((post) => {
        const property = post.property_id ? propertyById.get(String(post.property_id)) : null;
        const impressions = Number(post.impressions) || 0;
        const reactions = Number(post.reactions_count) || 0;
        const comments = Number(post.comments_count) || 0;
        const platforms = postPlatforms(post);
        const facebookLive = Boolean(post.permalink) && !post.removed_at;
        return {
            id: post.id,
            title: property ? property.title : (isArabic ? "بوست من غير عقار" : "Post without a property"),
            area: property ? (property.area || "") : "",
            permalink: post.permalink || "",
            platforms,
            instagramLive: platforms.includes("instagram") && !post.instagram_removed_at,
            instagramLikes: Number(post.ig_like_count) || 0,
            instagramComments: Number(post.ig_comments_count) || 0,
            openLink: facebookLive ? post.permalink : (post.instagram_permalink || post.permalink || ""),
            propertyId: post.property_id || "",
            dateLabel: postDateText(post.posted_at || post.published_at || post.created_at),
            syncedLabel: postClockText(post.stats_synced_at),
            impressions,
            reach: Number(post.reach) || 0,
            interactions: reactions + comments,
            comments,
        };
    }).sort((a, b) => String(b.dateLabel).localeCompare(String(a.dateLabel)));

    const postRows = allPosts.slice(0, 3);
    const postTotals = allPosts.reduce((totals, post) => ({
        posts: totals.posts + 1,
        impressions: totals.impressions + post.impressions,
        interactions: totals.interactions + post.interactions,
        comments: totals.comments + post.comments,
    }), { posts: 0, impressions: 0, interactions: 0, comments: 0 });

    const countText = (value) => Number(value || 0).toLocaleString(isArabic ? "ar-EG" : "en-US");
    const numberText = (value) => (loading ? "…" : countText(value));

    const compactPrice = (value) => {
        const number = Number(value);
        if (!Number.isFinite(number) || number <= 0) return "—";
        if (number >= 1000000) {
            return `${(number / 1000000).toLocaleString(isArabic ? "ar-EG" : "en-US", { maximumFractionDigits: 1 })} ${isArabic ? "مليون" : "M"}`;
        }
        if (number >= 1000) {
            return `${Math.round(number / 1000).toLocaleString(isArabic ? "ar-EG" : "en-US")} ${isArabic ? "ألف" : "K"}`;
        }
        return number.toLocaleString(isArabic ? "ar-EG" : "en-US");
    };

    const statusLabels = isArabic
        ? { available: "متاح", reserved: "محجوز", sold: "تم البيع", rented: "مؤجر" }
        : { available: "Available", reserved: "Reserved", sold: "Sold", rented: "Rented" };

    // كل كارت إحصائي بيعمل حاجة: تنقّل أو نزول لكارت في نفس الصفحة
    const handleStatClick = (id) => {
        if (id === "properties") {
            if (openProperties) openProperties("list");
            else setActive("properties");
            return;
        }
        if (id === "interactions") {
            scrollToNode(interactionsCardRef.current);
            return;
        }
        if (id === "customers") {
            scrollToNode(clientsCardRef.current);
            return;
        }
        if (id === "posts" && onOpenMarketing) onOpenMarketing();
    };

    const stats = [
        {
            title: isArabic ? "عقاراتي" : "My properties",
            value: numberText(properties.length),
            change: isArabic ? `${countText(availableProperties)} متاح للتسويق` : `${countText(availableProperties)} ready to market`,
            icon: "building",
            tone: "emerald",
            caption: isArabic ? "إجمالي العقارات المسجلة على حسابك" : "All properties on your account",
            id: "properties",
        },
        {
            title: isArabic ? "التفاعلات" : "Interactions",
            value: numberText(periodCount === null ? periodInteractions : periodCount),
            change: isArabic ? `خلال آخر ${countText(periodDays)} يوم` : `Last ${countText(periodDays)} days`,
            icon: "message-circle",
            tone: "blue",
            caption: isArabic ? "تفاعلات وتفاعلات عملائك خلال الفترة" : "Customer interactions within the period",
            id: "interactions",
        },
        {
            title: isArabic ? "العملاء" : "Customers",
            value: numberText(clients.length),
            change: isArabic ? `${countText(newClients)} جديد خلال الفترة` : `${countText(newClients)} new in period`,
            icon: "users",
            tone: "violet",
            caption: isArabic ? "العملاء المسجلين على حسابك" : "Customers on your account",
            id: "customers",
        },
        {
            title: isArabic ? "البوستات المنشورة" : "Published posts",
            value: numberText(allPosts.length),
            change: isArabic ? `${numberText(postTotals.impressions)} مشاهدة` : `${numberText(postTotals.impressions)} views`,
            icon: "megaphone",
            tone: "amber",
            caption: isArabic ? "البوستات الحية على صفحاتك ومجموع مشاهداتها" : "Live posts on your pages and their total views",
            id: "posts",
        },
    ];

    const topProperties = properties.slice(0, 3);

    const alertRows = alerts.slice(0, 3).map((alert) => ({
        id: alert.id,
        text: alert.text || "",
        isRead: Boolean(alert.is_read),
        time: formatDateTime(alert.created_at, isArabic),
    }));

    // ===== خطة اليوم =====
    const planData = useMemo(
        () => buildDailyPlanData({ properties, clients, interactions, campaigns, interestRows, posts: socialPosts }),
        [properties, clients, interactions, campaigns, interestRows, socialPosts],
    );

    const [planOpen, setPlanOpen] = useState(false);

    // الخطة بتتثبت أول ما تفتح في اليوم، وبتفضل زي ما هي لحد بكرة
    const [planStore, setPlanStore] = useState(() => {
        const today = dailyPlanDayKey();
        const stored = readDailyPlanStore();
        if (stored && stored.day === today) return stored;
        const previousDone = (stored && stored.done) || {};
        const carried = ((stored && stored.items) || [])
            .filter((item) => item && item.key && !previousDone[item.key])
            .map((item) => ({ ...item, carried: true }));
        const merged = [];
        const seen = new Set();
        [...carried, ...planData.candidates].forEach((item) => {
            if (!item || !item.key || seen.has(item.key)) return;
            seen.add(item.key);
            merged.push({ ...item, firstSeen: item.firstSeen || Date.now() });
        });
        const next = { day: today, items: merged, done: {} };
        writeDailyPlanStore(next);
        return next;
    });

    const planDoneMap = planStore.done || {};
    const planItems = planStore.items || [];
    const planTotal = planItems.length;
    const planDoneCount = planItems.filter((item) => isDailyPlanItemDone(item, planDoneMap, planData)).length;
    const planTone = planDoneCount >= planTotal ? "green" : planDoneCount > 0 ? "yellow" : "red";

    // تاريخ اليوم اللي فوق العنوان في البوب أب
    const planDateLabel = new Date().toLocaleDateString(isArabic ? "ar-EG" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
    });

    // البوب أب بيفتح لوحده أول مرة يفتح التطبيق في اليوم (بعد ٤ الفجر)، ومرة واحدة بس
    useEffect(() => {
        if (!planTotal) return;
        let seen = "";
        try {
            seen = localStorage.getItem(DAILY_PLAN_SEEN_KEY) || "";
        } catch (error) {
            seen = "";
        }
        if (seen === planStore.day) return;
        setPlanOpen(true);
        try {
            localStorage.setItem(DAILY_PLAN_SEEN_KEY, planStore.day);
        } catch (error) {
            // المتصفح مانع التخزين: البوب أب هيفتح كل مرة، مش مشكلة
        }
    }, [planStore.day, planTotal]);

    // Esc يقفل البوب أب
    useEffect(() => {
        if (!planOpen) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") setPlanOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [planOpen]);


    const markPlanItemDone = (key) => {
        setPlanStore((current) => {
            const next = { ...current, done: { ...(current.done || {}), [key]: true } };
            writeDailyPlanStore(next);
            return next;
        });
    };

    return (
        <div className="dashboard-page">
            {/* الشريط ظاهر دايماً، ولو مفيش شغل بيقول مفيش حاجة متأخرة */}
            <div className="plan-strip-row">
                <button
                    type="button"
                    className={`plan-chip plan-chip-${planTone}${planTotal === 0 ? " is-empty" : ""}`}
                    onClick={() => setPlanOpen((value) => !value)}
                    aria-expanded={planOpen}
                >
                    <span className="plan-chip-dot" />
                    <span className="plan-chip-text">
                        {planTotal === 0
                            ? (isArabic ? "مفيش حاجة متأخرة النهاردة" : "Nothing overdue today")
                            : planDoneCount >= planTotal
                                ? (isArabic ? "أنهيت المطلوب منك النهاردة" : "You finished everything for today")
                                : (isArabic
                                    ? `خطة اليوم ${formatCount(planDoneCount, true)} من ${formatCount(planTotal, true)}`
                                    : `Today's plan ${planDoneCount} of ${planTotal}`)}
                    </span>
                    {planTotal > 0 && <span className="plan-chip-shine" />}
                </button>
            </div>

            {planOpen && (
                <div className="plan-scrim" role="presentation" onClick={() => setPlanOpen(false)}>
                    <div
                        className="plan-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="plan-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="plan-modal-head">
                            <div className="plan-modal-headcopy">
                                <span className="plan-modal-eyebrow"><i />{planDateLabel}</span>
                                <h2 className="plan-modal-title" id="plan-modal-title">{isArabic ? "خطة النهاردة" : "Today's plan"}</h2>
                                <p className="plan-modal-sub">{planTotal === 0
                                    ? (isArabic ? "كل حاجة تحت السيطرة. مفيش مهام مستنياك النهاردة." : "Everything is under control. Nothing is waiting for you today.")
                                    : (isArabic ? "دي مهام النهاردة اللي محتاجة تخلص. كل واحدة بتتقفل لوحدها أول ما تخلصها." : "These are today's tasks. Each one closes itself the moment it is done.")}</p>
                            </div>
                            <button type="button" className="plan-modal-close" onClick={() => setPlanOpen(false)} aria-label={isArabic ? "اقفل الخطة" : "Close the plan"}>
                                <Icon name="x" size={15} />
                            </button>

                        </div>
                        {planTotal > 0 && (
                            <div className="plan-progress">
                                <span className="plan-progress-count">{formatCount(planDoneCount, true)} {isArabic ? "من" : "of"} {formatCount(planTotal, true)}</span>
                                <div className="plan-progress-bar"><span style={{ width: `${Math.round((planDoneCount / planTotal) * 100)}%` }} /></div>
                            </div>
                        )}
                        <div className="plan-modal-list">
                            {planTotal === 0 ? (
                                <div className="property-empty compact">
                                    <strong>{isArabic ? "مفيش حاجة متأخرة النهاردة" : "Nothing overdue today"}</strong>
                                    <p>{isArabic ? "يومك فاضي. أول ما يبقى في حاجة محتاجة منك، هتلاقيها هنا." : "Your day is clear. As soon as something needs you, it will be here."}</p>
                                </div>
                            ) : planItems.map((item) => {
                                const done = isDailyPlanItemDone(item, planDoneMap, planData);
                                const label = item.kind === "waiting"
                                    ? (isArabic ? `${formatCount(item.count, true)} عميل مستني رد من أكتر من يوم` : `${item.count} customers have been waiting more than a day`)
                                    : item.kind === "interest"
                                        ? (isArabic ? `${formatCount(item.count, true)} عميل اهتمامه عالي ولسه محدش كلّمه` : `${item.count} high-interest customers nobody has contacted yet`)
                                        : item.kind === "clients"
                                            ? (isArabic ? `${formatCount(item.count, true)} عملاء جداد علّقوا ولسه محدش كلّمهم` : `${item.count} new customers commented and nobody replied yet`)
                                            : item.kind === "publish"
                                                ? (isArabic ? `${item.title || "عقار"} بقاله أكتر من ٧ أيام مش منشور` : `${item.title || "A property"} has not been posted for over 7 days`)
                                                : item.kind === "weak"
                                                    ? (isArabic ? `${formatCount(item.count, true)} بوست منشور من أسبوع ومشاهداته ضعيفة` : `${item.count} week-old posts with weak views`)
                                                    : (isArabic ? `${formatCount(item.count, true)} عقارات متاحة من أكتر من شهر` : `${item.count} properties have been available for over a month`);
                                const note = done
                                    ? (isArabic ? "تم" : "Done")
                                    : item.carried
                                        ? (isArabic ? "من امبارح" : "From yesterday")
                                        : (isArabic ? "النهاردة" : "Today");
                                return (
                                    <div key={item.key} className={`plan-item${done ? " is-done" : ""}`}>
                                        <span className="plan-check">{done ? <Icon name="check" size={11} /> : null}</span>
                                        <div className="plan-item-copy">
                                            <span className="plan-item-text">{label}</span>
                                            <span className={`plan-item-note${!done && item.carried ? " is-carried" : ""}`}>{note}</span>
                                        </div>
                                        <div className="plan-item-actions">
                                            {(item.kind === "waiting" || item.kind === "interest" || item.kind === "clients") && onOpenAllClients && (
                                                <button type="button" className="plan-item-go" onClick={() => onOpenAllClients()}>{isArabic ? "شوفهم" : "View"}</button>
                                            )}
                                            {item.kind === "publish" && onOpenProperty && (
                                                <button type="button" className="plan-item-go" onClick={() => onOpenProperty(item.propertyId)}>{isArabic ? "افتح" : "Open"}</button>
                                            )}
                                            {item.kind === "weak" && onOpenMarketing && (
                                                <button type="button" className="plan-item-go" onClick={() => onOpenMarketing()}>{isArabic ? "الإعلانات" : "Ads"}</button>
                                            )}
                                            {item.kind === "stale" && (
                                                <button type="button" className="plan-item-go" onClick={() => (openProperties ? openProperties("list") : setActive("properties"))}>{isArabic ? "العقارات" : "Properties"}</button>
                                            )}
                                            {!done && (
                                                <button type="button" className="plan-item-done" onClick={() => markPlanItemDone(item.key)}>{isArabic ? "تم" : "Done"}</button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="plan-modal-foot"><i />{isArabic ? "بتفتح لوحدها أول مرة تفتح التطبيق كل يوم بعد ٤ الفجر. لو قفلتها، شريط الخطة فوق بيفضل يوريك الباقي." : "It opens by itself the first time you open the app each day after 4 AM. Close it and the plan strip up top keeps showing the rest."}</div>
                    </div>
                </div>
            )}

            <section className="welcome-section">
                <div className="welcome-copy">
                    <div className="welcome-eyebrow"><span /> AQARY <span className="eyebrow-divider">/</span> {isArabic ? "مركز المتابعة" : "WORKSPACE OVERVIEW"}</div>
                    <h1>{isArabic ? "أهلاً بيك في مساحتك العقارية" : "Welcome to your workspace"}<span className="welcome-period">.</span></h1>
                    <p>{isArabic ? "كل ما يحدث في عقاراتك وإعلاناتك وعملائك، في نظرة واحدة." : "Everything happening across your properties, ads and customers — in one view."}</p>
                </div>
                <div className="dashboard-toolbar">
                    <label className="period-select-wrap">
                        <span>{isArabic ? "الفترة" : "Period"}</span>
                        <select className="dashboard-period-select" value={period} onChange={(event) => setPeriod(event.target.value)}>
                            <option value="7">{isArabic ? "آخر 7 أيام" : "Last 7 days"}</option>
                            <option value="30">{isArabic ? "آخر 30 يوم" : "Last 30 days"}</option>
                            <option value="90">{isArabic ? "آخر 90 يوم" : "Last 90 days"}</option>
                        </select>
                    </label>
                    <button className="welcome-action" onClick={() => (openProperties ? openProperties("add") : setActive("properties"))}>
                        <span className="action-icon"><Icon name="plus" size={16} /></span>
                        <span>{isArabic ? "إضافة عقار" : "Add property"}</span>
                        <Icon name="arrow" size={16} />
                    </button>
                </div>
            </section>

            {!loading && properties.length === 0 && (
                <section className="panel dashboard-empty-panel">
                    <div className="property-empty">
                        <Icon name="building" size={28} />
                        <p>{isArabic
                            ? "لسه مضفتش أول عقار. ابدأ بإضافة عقار، وأرقامه هتظهر هنا وفي قايمة عقاراتك."
                            : "You have not added your first property yet. Add one and its numbers will show up here and in your properties list."}</p>
                        <button type="button" className="property-match-button" style={{ width: "fit-content", margin: "0 auto" }} onClick={() => (openProperties ? openProperties("add") : setActive("properties"))}>
                            {isArabic ? "إضافة أول عقار" : "Add your first property"}
                            <Icon name="arrow" size={15} />
                        </button>
                    </div>
                </section>
            )}

            <section className="stats-grid dashboard-stats-grid">
                {stats.map((stat, index) => (
                    <button
                        type="button"
                        className="stat-card"
                        key={stat.title}
                        style={{ animationDelay: `${index * 70}ms` }}
                        onClick={() => handleStatClick(stat.id)}
                    >
                        <div className={`stat-icon stat-${stat.tone}`}><Icon name={stat.icon} size={20} /></div>
                        <div className="stat-info">
                            <span className="stat-title">{stat.title}</span>
                            <div className="stat-value-line">
                                <strong className="stat-value">{stat.value}</strong>
                                <span className="stat-change"><Icon name="trend" size={13} /> {stat.change}</span>
                            </div>
                            <small className="stat-caption">{stat.caption}</small>
                        </div>
                        <div className={`stat-glow glow-${stat.tone}`} />
                    </button>
                ))}
            </section>

            <section className="dashboard-insights-grid">
                <article className="panel post-stats-panel">
                    <div className="panel-heading">
                        <div>
                            <div className="panel-kicker">{isArabic ? "أداء المحتوى" : "CONTENT PERFORMANCE"}</div>
                            <h2>{isArabic ? "أداء البوستات" : "Post performance"}</h2>
                            <p>{isArabic ? "مشاهدات وتفاعلات كل بوست نشرته من عقاري" : "Views and interactions for every post you published"}</p>
                        </div>
                        <span className="panel-heading-icon"><Icon name="trend" size={18} /></span>
                    </div>
                    {postRows.length === 0 ? (
                        <div className="property-empty compact">
                            <Icon name="megaphone" size={22} />
                            <p>{isArabic
                                ? "لسه مفيش بوستات منشورة من عقاري. أول بوست تنشره على صفحتك، مشاهداته وتفاعلاته هتظهر هنا لوحدها."
                                : "No posts published from AQARY yet. Publish your first post and its views and interactions will show up here."}</p>
                        </div>
                    ) : (
                        <>
                            <div className="post-stats-summary">
                                <div className="post-stats-total">
                                    <span>{isArabic ? "المشاهدات" : "Views"}</span>
                                    <strong>{numberText(postTotals.impressions)}</strong>
                                    <small>{isArabic ? `من ${countText(postTotals.posts)} بوست` : `From ${countText(postTotals.posts)} posts`}</small>
                                </div>
                                <div className="post-stats-total">
                                    <span>{isArabic ? "التفاعلات" : "Interactions"}</span>
                                    <strong>{numberText(postTotals.interactions)}</strong>
                                    <small>{isArabic ? "ريأكت وتعليق" : "Reactions and comments"}</small>
                                </div>
                                <div className="post-stats-total">
                                    <span>{isArabic ? "التعليقات" : "Comments"}</span>
                                    <strong>{numberText(postTotals.comments)}</strong>
                                    <small>{isArabic ? "من العملاء" : "From customers"}</small>
                                </div>
                            </div>
                            <div className="post-stats-list">
                                {postRows.map((post) => (
                                    <div
                                        className={`post-stat-row ${post.propertyId && onOpenProperty ? "is-clickable" : ""}`}
                                        key={post.id}
                                        role={post.propertyId && onOpenProperty ? "button" : undefined}
                                        tabIndex={0}
                                        onClick={post.propertyId && onOpenProperty ? () => onOpenProperty(post.propertyId) : undefined}
                                        onKeyDown={post.propertyId && onOpenProperty ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenProperty(post.propertyId); } } : undefined}
                                    >
                                        <span className="post-stat-icon"><Icon name="building" size={17} /></span>
                                        <div className="post-stat-copy">
                                            <strong>{post.title}</strong>
                                            <small>{post.dateLabel}{post.area ? ` · ${post.area}` : ""}</small>
                                            {post.platforms.length > 0 && (
                                                <span className="post-stat-platforms">
                                                    {post.platforms.map((platform) => <span className={`platform-chip is-${platform}`} key={`${post.id}-${platform}`}>{platformText(platform)}</span>)}
                                                </span>
                                            )}
                                            {post.instagramLive && (post.instagramLikes || post.instagramComments) ? (
                                                <span className="post-stat-ig">
                                                    {isArabic
                                                        ? `إنستجرام: ${countText(post.instagramLikes)} لايك · ${countText(post.instagramComments)} تعليق`
                                                        : `Instagram: ${countText(post.instagramLikes)} likes · ${countText(post.instagramComments)} comments`}
                                                </span>
                                            ) : null}
                                            <span className="post-stat-detail">
                                                {isArabic ? "وصول" : "Reach"} {countText(post.reach)}{post.syncedLabel ? ` · ${isArabic ? "آخر تحديث" : "Updated"} ${post.syncedLabel}` : ""}
                                            </span>
                                        </div>
                                        <div className="post-stat-numbers">
                                            <div className="post-stat-number"><b>{countText(post.impressions)}</b><span>{isArabic ? "مشاهدة" : "views"}</span></div>
                                            <div className="post-stat-number"><b>{countText(post.interactions)}</b><span>{isArabic ? "تفاعل" : "interactions"}</span></div>
                                            <div className="post-stat-number"><b>{countText(post.comments)}</b><span>{isArabic ? "تعليق" : "comments"}</span></div>
                                        </div>
                                        {post.propertyId ? (
                                            <span className="post-stat-open" aria-hidden="true"><Icon name="arrow" size={14} /></span>
                                        ) : post.openLink ? (
                                            <a className="post-stat-open" href={post.openLink} target="_blank" rel="noreferrer" aria-label={isArabic ? "افتح البوست" : "Open the post"}>
                                                <Icon name="arrow" size={14} />
                                            </a>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </article>

                <article className="panel top-properties-panel">
                    <div className="panel-heading">
                        <div>
                            <div className="panel-kicker">{isArabic ? "أحدث ما أضفت" : "NEWEST"}</div>
                            <h2>{isArabic ? "أحدث عقاراتك" : "Your newest properties"}</h2>
                            <p>{isArabic ? "آخر العقارات اللي ضفتها" : "The latest properties you added"}</p>
                        </div>
                        <button className="view-all-button" onClick={() => (openProperties ? openProperties("list") : setActive("properties"))}>
                            {isArabic ? "كل العقارات" : "All properties"} <Icon name="arrow" size={14} />
                        </button>
                    </div>
                    {topProperties.length === 0 ? (
                        <div className="property-empty compact">
                            <Icon name="building" size={22} />
                            <p>{isArabic ? "لسه مفيش عقارات. أول عقار تضيفه هيظهر هنا." : "No properties yet. Your first one will show up here."}</p>
                        </div>
                    ) : (
                        <div className="top-property-list">
                            {topProperties.map((property, index) => (
                                <div
                                    className={`top-property-row${onOpenProperty ? " is-clickable" : ""}`}
                                    key={property.id}
                                    role={onOpenProperty ? "button" : undefined}
                                    tabIndex={onOpenProperty ? 0 : undefined}
                                    onClick={() => { if (onOpenProperty) onOpenProperty(property.id); }}
                                    onKeyDown={(event) => {
                                        if (!onOpenProperty) return;
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            onOpenProperty(property.id);
                                        }
                                    }}
                                >
                                    <span className={`property-rank rank-${["emerald", "blue", "violet"][index % 3]}`}>0{index + 1}</span>
                                    <div className="top-property-copy">
                                        <strong>{property.title}</strong>
                                        <small>{property.area || "—"} · {statusLabels[property.status] || statusLabels.available}</small>
                                    </div>
                                    <div className="top-property-count">
                                        <strong>{compactPrice(property.priceValue)}{property.transactionType === "rent" ? (isArabic ? "/شهر" : "/mo") : ""}</strong>
                                        <small>{isArabic ? "السعر" : "price"}</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </article>
            </section>

            <section className="dashboard-activity-grid">
                <InteractionsCard
                    lang={lang}
                    items={interactions}
                    clients={clients}
                    properties={properties}
                    onOpenClient={onOpenClient}
                    onOpenAll={onOpenAllInteractions}
                    cardRef={interactionsCardRef}
                />

                <ClientsCard
                    lang={lang}
                    rows={interestRows}
                    sourcesByClient={clientSources}
                    onOpenClient={onOpenClient}
                    onOpenAll={onOpenAllClients}
                    cardRef={clientsCardRef}
                />
            </section>

            <section className="panel dashboard-alerts-panel">
                <div className="panel-heading">
                    <div>
                        <div className="panel-kicker">{isArabic ? "مركز المتابعة" : "WORKSPACE ACTIVITY"}</div>
                        <h2>{isArabic ? "التنبيهات وآخر النشاط" : "Alerts & recent activity"}</h2>
                        <p>{isArabic ? "أحداث تحتاج انتباهك أو توضح ما تم على حسابك" : "Important events and updates across your workspace"}</p>
                    </div>
                </div>
                {alertRows.length === 0 ? (
                    <div className="property-empty compact">
                        <Icon name="bell" size={22} />
                        <p>{isArabic ? "لسه مفيش تنبيهات. أي حاجة محتاجة انتباهك هتظهر هنا." : "No alerts yet. Anything that needs your attention will show up here."}</p>
                    </div>
                ) : (
                    <div className="dashboard-alert-list">
                        {alertRows.map((alert) => (
                            <div className="dashboard-alert-row" key={alert.id}>
                                <span className={`dashboard-alert-icon alert-${alert.isRead ? "info" : "success"}`}><Icon name="bell" size={17} /></span>
                                <div className="dashboard-alert-copy">
                                    <strong>{alert.text}</strong>
                                </div>
                                <time>{alert.time}</time>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

function ClientDetailDialog({ lang, detail, onClose }) {
    const ar = lang === "ar";
    const [openReply, setOpenReply] = useState("");
    const [replyDraft, setReplyDraft] = useState("");
    const [replyCopied, setReplyCopied] = useState("");
    const row = (detail && detail.row) || {};
    const comments = (detail && detail.comments) || [];
    const interactions = (detail && detail.interactions) || [];
    const loading = Boolean(detail && detail.loading);
    const error = (detail && detail.error) || "";
    const score = Math.max(0, Math.min(100, Number(row.score) || 0));
    const band = row.band || "cool";
    const numberText = (value) => Number(value || 0).toLocaleString(ar ? "ar-EG" : "en-US");

    // بنحط اسم العميل مكان {الاسم} في الرسالة الجاهزة
    const firstNameOf = (value) => String(value || "").trim().split(/\s+/)[0] || "";
    const fillReply = (template, comment) => {
        const name = firstNameOf(row.name) || firstNameOf(comment && comment.authorName);
        return String(template || "").replace(/\{الاسم\}|\{name\}/g, name);
    };
    const toggleReply = (comment) => {
        if (openReply === comment.id) {
            setOpenReply("");
            return;
        }
        setReplyCopied("");
        setReplyDraft(fillReply(comment.replyMessage, comment));
        setOpenReply(comment.id);
    };
    const copyReply = async () => {
        try {
            await navigator.clipboard.writeText(replyDraft);
            setReplyCopied("done");
        } catch (copyError) {
            console.error("Could not copy the message:", copyError);
            setReplyCopied("failed");
        }
    };

    const copy = ar ? {
        customer: "عميل",
        noPhone: "مفيش رقم متسجل",
        close: "إغلاق",
        hot: "مهتم جدًا", warm: "مهتم", cool: "اهتمام مبدئي",
        summary: (count, last) => `${count} تفاعل · آخر تفاعل ${last}`,
        never: "لسه",
        loading: "بنجهّز بيانات العميل...",
        comments: "التعليقات اللي كتبها",
        noComments: "مفيش تعليق محفوظ للعميل ده لسه. أول ما المزامنة تشتغل، كل تعليق بيظهر هنا بنصه.",
        noProperty: "بدون عقار محدد",
        openCommentFacebook: "افتح التعليق على فيسبوك",
        openCommentInstagram: "افتح التعليق على إنستجرام",
        facebook: "فيسبوك",
        instagram: "إنستجرام",
        noLink: "لينك التعليق هيتسجل أول مزامنة جاية.",
        readyReply: "الرسالة الجاهزة",
        readyReplyTitle: "رسالتك الجاهزة",
        copyReply: "انسخ الرسالة",
        editHint: "تقدر تعدل الرسالة قبل ما تنسخها.",
        copied: "اتنسخت ✓",
        copyFailed: "مقدرناش ننسخ، امسك النص وانسخه بإيدك.",
        noReply: "العقار ده ملهوش رسالة جاهزة لسه. تكتبها من فورم العقار.",
        interactions: "آخر التفاعلات",
        kindLabel: (kind) => (kind === "comment" ? "تعليق" : kind === "inquiry" ? "استفسار" : "تفاعل"),
        note: "الرد بيتم من فيسبوك نفسه. عقاري بيعرض لك التعليق ولينكه، ومش بيبعت رسايل لحد بدلاً منك.",
    } : {
        customer: "Customer",
        noPhone: "No phone saved",
        close: "Close",
        hot: "Hot", warm: "Warm", cool: "Early interest",
        summary: (count, last) => `${count} interactions · last one ${last}`,
        never: "not yet",
        loading: "Loading this customer...",
        comments: "What they wrote",
        noComments: "No comment saved for this customer yet. Once the sync runs, each comment shows up here with its text.",
        noProperty: "No property",
        openCommentFacebook: "Open the comment on Facebook",
        openCommentInstagram: "Open the comment on Instagram",
        facebook: "Facebook",
        instagram: "Instagram",
        noLink: "The comment link is saved on the next sync.",
        readyReply: "Ready message",
        readyReplyTitle: "Your ready message",
        copyReply: "Copy the message",
        editHint: "You can edit the message before copying.",
        copied: "Copied ✓",
        copyFailed: "Could not copy. Select the text and copy it yourself.",
        noReply: "This property has no ready message yet. Add one in the property form.",
        interactions: "Recent interactions",
        kindLabel: (kind) => (kind === "comment" ? "Comment" : kind === "inquiry" ? "Inquiry" : "Interaction"),
        note: "You reply from Facebook itself. Aqari shows you the comment and its link; it never messages anyone for you.",
    };

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    return (
        <div className="account-link-scrim" role="presentation" onClick={onClose}>
            <div
                className="account-link-dialog client-detail-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="client-detail-title"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="client-detail-head">
                    <div className="lead-avatar avatar-1">{getInitials(row.name || "", "؟")}</div>
                    <div className="client-detail-identity">
                        <h2 id="client-detail-title">{row.name || copy.customer}</h2>
                        <small>{row.phone || copy.noPhone}</small>
                    </div>
                    <button type="button" className="client-detail-close" onClick={onClose} aria-label={copy.close}>×</button>
                </div>

                <div className="client-detail-score">
                    <div className="client-detail-score-top">
                        <span className={`lead-status status-${band}`}>
                            {band === "hot" ? copy.hot : band === "warm" ? copy.warm : copy.cool}
                        </span>
                        <strong>{numberText(score)}</strong>
                    </div>
                    <div className="score-track"><span style={{ width: `${Math.max(4, score)}%` }} /></div>
                    <small>{copy.summary(numberText(row.interactions_count), row.last_seen ? formatDateTime(row.last_seen, ar) : copy.never)}</small>
                </div>

                {loading ? (
                    <p className="client-detail-empty">{copy.loading}</p>
                ) : (
                    <>
                        <div className="client-detail-section">
                            <h3>{copy.comments}</h3>
                            {comments.length === 0 ? (
                                <p className="client-detail-empty">{error || copy.noComments}</p>
                            ) : (
                                comments.map((comment) => (
                                    <article className="client-detail-comment" key={comment.id}>
                                        {comment.body && <p>“{comment.body}”</p>}
                                        <div className="client-detail-comment-meta">
                                            <span>{comment.propertyTitle || copy.noProperty}</span>
                                            {comment.platform === "instagram" || comment.platform === "facebook" ? <span className={`platform-chip is-${comment.platform}`}>{comment.platform === "instagram" ? copy.instagram : copy.facebook}</span> : null}
                                            <time>{formatDateTime(comment.time, ar)}</time>
                                        </div>
                                        {comment.permalink ? (
                                            <a className="client-detail-link" href={comment.permalink} target="_blank" rel="noopener noreferrer">
                                                <Icon name="link" size={14} /> {comment.platform === "instagram" ? copy.openCommentInstagram : copy.openCommentFacebook}
                                            </a>
                                        ) : (
                                            <small className="client-detail-link is-disabled">{copy.noLink}</small>
                                        )}

                                        <button
                                            type="button"
                                            className={`client-reply-toggle${openReply === comment.id ? " is-open" : ""}`}
                                            onClick={() => toggleReply(comment)}
                                        >
                                            {copy.readyReply}
                                            <Icon name="chevron" size={13} />
                                        </button>

                                        {openReply === comment.id && (
                                            <div className="client-reply-panel">
                                                <div className="client-reply-head">
                                                    <span>{copy.readyReplyTitle}</span>
                                                    <small>{comment.propertyTitle || copy.noProperty}</small>
                                                </div>
                                                <textarea
                                                    className="client-reply-text"
                                                    value={replyDraft}
                                                    onChange={(event) => { setReplyDraft(event.target.value); setReplyCopied(""); }}
                                                    rows={5}
                                                />
                                                <div className="client-reply-actions">
                                                    <button type="button" className="client-reply-copy" onClick={copyReply}>
                                                        {copy.copyReply}
                                                    </button>
                                                    <small className="client-reply-hint">{copy.editHint}</small>
                                                </div>
                                                {replyCopied === "done" && <small className="client-reply-done">{copy.copied}</small>}
                                                {replyCopied === "failed" && <small className="client-reply-error">{copy.copyFailed}</small>}
                                            </div>
                                        )}
                                    </article>
                                ))
                            )}
                        </div>

                        {interactions.length > 0 && (
                            <div className="client-detail-section">
                                <h3>{copy.interactions}</h3>
                                <div className="client-detail-timeline">
                                    {interactions.slice(0, 5).map((item) => (
                                        <div className="client-detail-timeline-row" key={item.id}>
                                            <span>{item.propertyTitle || copy.noProperty}</span>
                                            <small>{item.note || copy.kindLabel(item.kind)}</small>
                                            <time>{formatDateTime(item.time, ar)}</time>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}

                <p className="client-detail-note"><Icon name="info" size={14} /> {copy.note}</p>

                <div className="account-link-dialog-actions">
                    <button type="button" className="account-link-dialog-ghost" onClick={onClose}>{copy.close}</button>
                </div>
            </div>
        </div>
    );
}

function createSuggestedAdCopy(property, ar) {
    if (!property) return "";

    const propertyTypes = {
        apartment: ar ? "شقة" : "Apartment",
        villa: ar ? "فيلا" : "Villa",
        duplex: ar ? "دوبلكس" : "Duplex",
        chalet: ar ? "شاليه" : "Chalet",
        commercial: ar ? "عقار تجاري" : "Commercial property",
    };
    const propertyType = propertyTypes[property.propertyType] || property.propertyType;
    const location = property.area || (ar ? "موقع مميز" : "a prime location");
    const price = property.priceLabel || property.price || "";
    const size = property.areaSizeValue || property.areaSize;
    const details = [
        property.project,
        size ? `${size} ${ar ? "متر مربع" : "sqm"}` : "",
        property.bedrooms ? `${property.bedrooms} ${ar ? "غرف نوم" : "bedrooms"}` : "",
        property.bathrooms ? `${property.bathrooms} ${ar ? "حمامات" : "bathrooms"}` : "",
    ].filter(Boolean).join(" · ");

    return ar
        ? `فرصة مميزة ${property.transactionType === "rent" ? "للإيجار" : "للبيع"}!\n\n${propertyType} في ${location}${property.project ? ` داخل ${property.project}` : ""}.\n${details ? `${details}.\n` : ""}${price ? `السعر: ${price}.\n` : ""}${property.description ? `${property.description}\n\n` : "\n"}للتفاصيل أو حجز موعد للمعاينة، ابعتلنا رسالة.`
        : `A great ${property.transactionType === "rent" ? "rental" : "for-sale"} opportunity!\n\n${propertyType} in ${location}${property.project ? ` at ${property.project}` : ""}.\n${details ? `${details}.\n` : ""}${price ? `Price: ${price}.\n` : ""}${property.description ? `${property.description}\n\n` : "\n"}Message us for more details or to schedule a viewing.`;
}

const MARKETING_PLATFORMS = [
    { id: "facebook", label: "Facebook" },
    { id: "instagram", label: "Instagram" },
    { id: "tiktok", label: "TikTok" },
    { id: "x", label: "X" },
];

// شاشة التسويق فيها فيسبوك وإنستجرام بس — تيك توك وإكس مالهمش وجود هنا خالص
const AD_PLATFORMS = MARKETING_PLATFORMS.filter((platform) => platform.id === "facebook" || platform.id === "instagram");

function PlatformLogo({ platform, size = 19 }) {
    // كل نسخة من اللوجو بتاخد id مختلف للتدرّج، وإلا المتصفح بيربط أول واحد بس
    const gradientId = `ig-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const common = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true, focusable: "false" };

    if (platform === "facebook") {
        return <svg {...common}><path fill="currentColor" d="M13.45 21v-8.18h2.75l.41-3.2h-3.16V7.58c0-.93.26-1.56 1.59-1.56h1.69V3.16c-.29-.04-1.29-.12-2.46-.12-2.44 0-4.11 1.49-4.11 4.23v2.35H7.4v3.2h2.76V21h3.29Z" /></svg>;
    }

    if (platform === "instagram") {
        return <svg {...common} viewBox="0 0 24 24"><defs><linearGradient id={gradientId} x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse"><stop stopColor="#FFB347" /><stop offset=".48" stopColor="#E1306C" /><stop offset="1" stopColor="#833AB4" /></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.2" /><circle cx="12" cy="12" r="4.1" fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.2" /><circle cx="17.55" cy="6.65" r="1.25" fill="#E1306C" /></svg>;
    }

    if (platform === "tiktok") {
        return <svg {...common} viewBox="0 0 24 24"><path fill="#25F4EE" d="M14.1 3h3.05c.18 1.55 1.05 2.9 2.85 3.62v3.1a8.4 8.4 0 0 1-3.08-1.15v6.2a6.1 6.1 0 1 1-6.1-6.1c.39 0 .76.04 1.13.11v3.2a2.96 2.96 0 1 0 1.02 2.23V3Z" transform="translate(-1 0)" /><path fill="#FE2C55" d="M14.1 3h3.05c.18 1.55 1.05 2.9 2.85 3.62v3.1a8.4 8.4 0 0 1-3.08-1.15v6.2a6.1 6.1 0 1 1-6.1-6.1c.39 0 .76.04 1.13.11v3.2a2.96 2.96 0 1 0 1.02 2.23V3Z" transform="translate(0.7 0)" /><path fill="#fff" d="M14.1 3h3.05c.18 1.55 1.05 2.9 2.85 3.62v3.1a8.4 8.4 0 0 1-3.08-1.15v6.2a6.1 6.1 0 1 1-6.1-6.1c.39 0 .76.04 1.13.11v3.2a2.96 2.96 0 1 0 1.02 2.23V3Z" /></svg>;
    }

    return <svg {...common}><path fill="currentColor" d="M18.9 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.22-6.83-5.98 6.83H2.28l7.73-8.83L1.87 2.25h6.83l4.72 6.24 5.48-6.24Zm-1.16 17.52h1.83L7.48 4.12H5.52l12.22 15.65Z" /></svg>;
}

// مسودة الإعلان بتتحفظ عشان الريفريش ميمسحش النص والموافقة
const MARKETING_DRAFT_KEY = "aqarly_marketing_draft";
const readMarketingDraft = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(MARKETING_DRAFT_KEY) || "{}");
        return saved && typeof saved === "object" ? saved : {};
    } catch (error) {
        console.error("Could not load the marketing draft:", error);
        return {};
    }
};

function MarketingAds({ lang, properties, campaigns, onSaveCampaign, onUpdateCampaign, onDeleteCampaign, onGoToProperties, facebookPage = null, instagramAccount = null, accountsLoaded = false, onPublishPost = null, onUpdatePost = null, onDeletePost = null, openSection = "", onSectionConsumed = null, ownerId = "", onGoToAccount = null }) {
    const ar = lang === "ar";
    const [draftSnapshot] = useState(() => readMarketingDraft());
    const [selectedPropertyId, setSelectedPropertyId] = useState(() => String(draftSnapshot.propertyId || properties[0]?.id || ""));
    // v1 بوست عضوي بس: الإعلان الممول مكانه ظاهر ومقفول بـ«قريبًا»
    const [postType] = useState("organic");
    // مفيش اختيار افتراضي: المنصات بتتحدد من الربط الحقيقي بعد ما بيانات الحسابات توصل
    const [platforms, setPlatforms] = useState(() => Array.isArray(draftSnapshot.platforms) ? draftSnapshot.platforms : []);
    const [caption, setCaption] = useState(() => typeof draftSnapshot.caption === "string" ? draftSnapshot.caption : createSuggestedAdCopy(properties[0] || null, lang === "ar"));
    const [approved, setApproved] = useState(() => Boolean(draftSnapshot.approved));
    const [generated, setGenerated] = useState(() => typeof draftSnapshot.generated === "boolean" ? draftSnapshot.generated : Boolean(properties[0]));
    const [notice, setNotice] = useState("");
    const [mobileTab, setMobileTab] = useState(() => (openSection ? openSection : (draftSnapshot.mobileTab || "builder")));
    // لما نيجي من كارت «البوستات المنشورة»: ننزل على سكشن الإعلانات نفسه
    const campaignsRef = useRef(null);
    useEffect(() => {
        if (openSection !== "campaigns") return undefined;
        const timer = window.setTimeout(() => {
            scrollToNode(campaignsRef.current);
            if (onSectionConsumed) onSectionConsumed();
        }, 80);
        return () => window.clearTimeout(timer);
    }, [openSection, onSectionConsumed]);
    const [editingCampaignId, setEditingCampaignId] = useState(() => draftSnapshot.editingCampaignId ?? null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    // لكل إعلان: التعديل والحذف بيتطبقوا على فيسبوك ولا إنستجرام ولا الاتنين
    const [platformTargets, setPlatformTargets] = useState({});
    const [publishing, setPublishing] = useState(false);
    const [showAccounts, setShowAccounts] = useState(false);
    const [selectedPages, setSelectedPages] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("aqarly_marketing_selected_pages") || "{}");
        } catch {
            return {};
        }
    });
    const [publishMode, setPublishMode] = useState(() => draftSnapshot.publishMode || "now");
    const [previewMediaItems, setPreviewMediaItems] = useState([]);
    const [previewMediaIndex, setPreviewMediaIndex] = useState(0);
    const [scheduleAt, setScheduleAt] = useState(() => {
        if (typeof draftSnapshot.scheduleAt === "string" && draftSnapshot.scheduleAt) return draftSnapshot.scheduleAt;
        const nextHour = new Date(Date.now() + 60 * 60 * 1000);
        return new Date(nextHour.getTime() - nextHour.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    });

    // نحفظ المسودة كل ما حاجة تتغير، عشان الريفريش ميلغيش اللي هو كاتبه
    useEffect(() => {
        try {
            localStorage.setItem(MARKETING_DRAFT_KEY, JSON.stringify({
                propertyId: selectedPropertyId,
                platforms,
                caption,
                approved,
                generated,
                mobileTab,
                editingCampaignId,
                publishMode,
                scheduleAt,
            }));
        } catch (error) {
            console.error("Could not save the marketing draft:", error);
        }
    }, [selectedPropertyId, platforms, caption, approved, generated, mobileTab, editingCampaignId, publishMode, scheduleAt]);

    useEffect(() => {
        try { localStorage.setItem("aqarly_marketing_selected_pages", JSON.stringify(selectedPages)); } catch (error) { console.error("Could not save the selected pages:", error); }
    }, [selectedPages]);

    const selectedProperty = properties.find((property) => String(property.id) === selectedPropertyId) || properties[0] || null;

    useEffect(() => {
        let cancelled = false;
        const temporaryUrls = [];

        const loadPreviewMedia = async () => {
            const items = getPropertyMediaItems(selectedProperty);
            const resolved = await Promise.all(items.map(async (item) => {
                let previewUrl = item.dataUrl || item.url || item.previewUrl || "";
                if (!previewUrl && item.storagePath) {
                    previewUrl = await signedMediaUrl(item.storagePath);
                }
                if (!previewUrl && item.id) {
                    try {
                        const blob = await getAqarlyMediaBlob(item.id);
                        if (blob) {
                            previewUrl = URL.createObjectURL(blob);
                            temporaryUrls.push(previewUrl);
                        }
                    } catch (error) {
                        console.error("Could not load media for ad preview:", error);
                    }
                }
                return { ...item, previewUrl };
            }));

            if (!cancelled) {
                setPreviewMediaItems(resolved);
                setPreviewMediaIndex(0);
            } else {
                temporaryUrls.forEach((url) => URL.revokeObjectURL(url));
            }
        };

        loadPreviewMedia();
        return () => {
            cancelled = true;
            temporaryUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [selectedProperty]);

    const getPropertyPhotoSrc = (property, index = 0) => {
        const media = getPropertyMediaItems(property).filter((item) => !isVideoMedia(item));
        const photo = media[index];
        return photo ? photo.previewUrl || photo.dataUrl || photo.url || "" : "";
    };
    const getCampaignPhotoSrc = (campaign) => {
        if (String(selectedProperty?.id) === String(campaign.propertyId)) {
            const selectedPhoto = previewMediaItems.find((item) => !isVideoMedia(item) && item.previewUrl);
            if (selectedPhoto) return selectedPhoto.previewUrl;
        }
        return getPropertyPhotoSrc(
            properties.find((property) => String(property.id) === String(campaign.propertyId))
        );
    };
    const text = ar ? {
        eyebrow: "إدارة التسويق والإعلانات", title: "حوّل عقاراتك إلى إعلانات جاهزة للنشر",
        subtitle: "جهّز محتوى الإعلان، راجعه، وحدد طريقة النشر على صفحاتك المرتبطة.",
        create: "إنشاء إعلان جديد", property: "العقار المراد تسويقه", choose: "اختر عقارًا من عقاراتك",
        platforms: "منصات النشر", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", x: "X (تويتر)",
        type: "نوع النشر", organic: "بوست عادي", sponsored: "إعلان ممول",
        organicHint: "نشر مجاني على الصفحة المرتبطة", sponsoredHint: "حملة مدفوعة بميزانية ومدة تحددهما",
        sponsoredSoon: "الإعلان الممول جاي بعد كده: محتاج حساب إعلانات وطريقة دفع على ميتا، ومراجعة لكل إعلان.",
        copy: "نص الإعلان", generate: "تجهيز مسودة الإعلان", regenerate: "إعادة تجهيز المسودة",
        copyHint: "تقدر تعدّل النص قبل اعتماده.", autoGenerated: "دي مسودة أولية مبنية على بيانات العقار كنموذج واجهة؛ خدمة توليد المحتوى بالذكاء الاصطناعي هتتربط بالباك إند.", approval: "راجعت المحتوى وأوافق على تجهيزه للنشر.",
        save: "اعتماد وتجهيز للنشر", needApproval: "راجع النص وحدد موافقتك قبل تجهيز الإعلان.",
        needPlatform: "اختار منصة واحدة على الأقل.", needMedia: "أضف صورة أو فيديو واحدًا على الأقل للعقار قبل اعتماد الإعلان.", noProperties: "لازم تضيف عقار الأول قبل ما تجهز إعلان.",
        addProperty: "إضافة عقار", preview: "معاينة الإعلان", previewTag: "معاينة فقط — لم يتم النشر",
        campaigns: "الإعلانات المجهزة", campaignsSub: "مسوداتك المعتمدة والجاهزة للربط والنشر.",
        noCampaigns: "لسه مفيش إعلانات مجهزة. ابدأ بإنشاء أول إعلان لعقار عندك.",
        organicLabel: "بوست عادي", sponsoredLabel: "ممـول",
        monitoring: "بعد النشر الفعلي، AQARY هتبدأ تتابع التعليقات والتفاعلات تلقائيًا في الخلفية.",
        saved: "تم حفظ الإعلان كمسودة جاهزة. النشر الفعلي يبدأ بعد ربط الحسابات والـBackend.",
        generated: "تم تجهيز نص مقترح قابل للتعديل. هذا نموذج واجهة لحين ربط خدمة الذكاء الاصطناعي.",
        noText: "اكتب نص الإعلان أو جهّز مسودة تلقائية أولًا.",
        date: "تاريخ التجهيز",
        selectPlatform: "حدد المنصات التي تريد النشر عليها",
        mobileSetup: "الإعداد",
        mobilePreview: "المعاينة",
        mobileAutomation: "الأتمتة",
        mobileCampaigns: "إعلاناتي",
        accountsHint: "دي الحسابات المربوطة فعلاً بحسابك. الربط والفصل بيتموا من صفحة الحساب.",
        manageAccounts: "إدارة الحسابات والصفحات",
        notConnected: "غير مربوط",
        timing: "موعد النشر",
        publishNow: "بعد الموافقة وربط الحساب",
        schedule: "جدولة النشر",
        scheduleDate: "تاريخ ووقت النشر",
        invalidSchedule: "اختار موعدًا في المستقبل لجدولة الإعلان.",
        saveDraft: "حفظ كمسودة",
        publishBlocked: "النشر مش متاح لسه: اربط صفحة فيسبوك أو حساب إنستجرام بـ AQARY الأول.",
        publishNotConfigured: "الإعلان اتحفظ جاهز. مفيش نشر، لأن مفيش حساب مربوط.",
        readyToPublish: (targets) => `هيتنشر على ${targets} لما تدوس نشر.`,
        publishing: "بننشر على المنصات المختارة...",
        publishedOn: (page) => `اتنشر على صفحة ${page}.`,
        publishedOnInstagram: (name) => `اتنشر على إنستجرام${name ? ` (${name})` : ""}.`,
        publishFailed: "مش قادرين ننشر دلوقتي. جرّب تاني.",
        instagramFailed: "إنستجرام مكتبش النشر.",
        instagramNeedsImage: "إنستجرام محتاج صورة واحدة على الأقل.",
        instagramNoAccount: "الحساب مش مربوط بإنستجرام.",
        instagramEditNote: "تعديل كابشن إنستجرام لازم يتم من تطبيق إنستجرام نفسه.",
        savingEdit: "بنحفظ التعديل على فيسبوك...",
        editFailed: "مش قادرين نعدّل البوست على فيسبوك. جرّب تاني.",
        platformLocked: "اربط الحساب الأول عشان تقدر تنشر عليه.",
        platformLockedNotice: "لسه مفيش حساب مربوط على المنصة دي. اربطه الأول من صفحة الحساب.",
        instagramNeedsPage: "الصفحة المربوطة مفيش عليها حساب إنستجرام مهني. اضغط «ربط» على كارت إنستجرام في صفحة الحساب، أو حوّل حسابك لـ Business واربِطه بالصفحة الأول.",
        instagramNeedsFacebook: "اربط صفحة فيسبوك الأول من صفحة الحساب، وبعدها اربط حساب إنستجرام المهني عليها.",
        platformNameFacebook: "فيسبوك",
        platformNameInstagram: "إنستجرام",
        statusLive: "تم النشر",
        statusRemovedFacebook: "اتشال من فيسبوك",
        statusRemovedInstagram: "اتشال من إنستجرام",
        statusWaitingPlatform: "لسه مش منشور",
        statusScheduledPlatform: "هيتنشر في الميعاد",
        statusFailedPlatform: "فشل النشر",
        applyTo: "طبّق على",
        targetBoth: "الاتنين",
        openInstagramPost: "فتح على إنستجرام",
        deleteFromLabel: (list) => `هيتشال من ${list}`,
        removedLabel: "اتشال",
        openPost: "فتح البوست",
        soon: "قريبًا",
        draft: "مسودة",
        scheduled: "مجدول",
        published: "تم النشر",
        failed: "فشل النشر",
        readyStatus: "جاهز بعد ربط الحساب",
        scheduledFor: "موعد النشر",
        monitoringWaiting: "مراقبة التفاعلات ستبدأ بعد تأكيد النشر الفعلي.",
        monitoringActive: "مراقبة التفاعلات نشطة لهذا المنشور.",
        monitoringFailed: "لم يبدأ رصد التفاعلات لأن النشر لم يكتمل.",
        editCampaign: "تعديل الإعلان", deleteCampaign: "حذف الإعلان",
        confirmDelete: "متأكد إنك عايز تحذف الإعلان ده؟", confirmDeleteAction: "تأكيد الحذف", cancelDelete: "إلغاء",
        updateCampaign: "حفظ التعديلات", editingCampaign: "تعديل إعلان موجود", cancelEdit: "إلغاء التعديل",
        adsCount: "إعلان",
        editSaved: "تم حفظ تعديلات الإعلان بنجاح.", deleted: "تم حذف الإعلان من قائمتك.",
        deletedWithPost: "تم حذف الإعلان من قائمتك، والبوست اتشال من فيسبوك.",
        deletedWithInstagram: "تم حذف الإعلان من قائمتك، والبوست اتشال من إنستجرام.",
        deletedWithBoth: "تم حذف الإعلان من قائمتك، والبوست اتشال من فيسبوك وإنستجرام.",
        deletingNow: "بنحذف...",
        deletingFrom: (list) => `بنحذف من ${list}...`,
        deletePostFailed: "مش قادرين نحذف البوست من فيسبوك. الإعلان لسه في قائمتك.",
        deleteInstagramFailed: "مش قادرين نحذف البوست من إنستجرام. الإعلان لسه في قائمتك.",
    } : {
        eyebrow: "MARKETING WORKSPACE", title: "Turn your properties into publish-ready ads",
        subtitle: "Prepare the ad content, review it and choose where it should be published.",
        create: "Create a new ad", property: "Property to promote", choose: "Choose one of your properties",
        platforms: "Publishing platforms", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", x: "X (Twitter)",
        type: "Publishing type", organic: "Organic post", sponsored: "Sponsored ad",
        organicHint: "A regular post on your connected page", sponsoredHint: "A paid campaign with a budget and duration",
        sponsoredSoon: "Sponsored ads come later: they need an ad account and a payment method on Meta, plus a review for every ad.",
        copy: "Ad copy", generate: "Prepare ad draft", regenerate: "Regenerate draft",
        copyHint: "You can edit the copy before approving it.", autoGenerated: "This is a frontend draft based on property details. The actual AI content-generation service will be connected through the backend.", approval: "I reviewed the content and approve preparing it for publishing.",
        save: "Approve and prepare for publishing", needApproval: "Review the copy and approve it before preparing the ad.",
        needPlatform: "Choose at least one platform.", needMedia: "Add at least one property photo or video before approving the ad.", noProperties: "Add a property before creating an ad.",
        addProperty: "Add property", preview: "Ad preview", previewTag: "Preview only — not published",
        campaigns: "Prepared ads", campaignsSub: "Approved drafts waiting for platform connection and publishing.",
        noCampaigns: "No ads prepared yet. Create the first ad for one of your properties.",
        organicLabel: "Organic post", sponsoredLabel: "Sponsored",
        monitoring: "After actual publishing, AQARY will monitor comments and interactions automatically in the background.",
        saved: "The ad was saved as a ready draft. Actual publishing starts after account and backend connection.",
        generated: "An editable suggested caption was prepared. This is a frontend preview until the AI service is connected.",
        noText: "Write the ad copy or prepare a draft first.",
        date: "Prepared on",
        selectPlatform: "Choose where you want to publish",
        mobileSetup: "Setup",
        mobilePreview: "Preview",
        mobileAutomation: "Automation",
        mobileCampaigns: "My ads",
        accountsHint: "These are the accounts actually linked to your account. Linking and unlinking happen on the account page.",
        manageAccounts: "Manage accounts & pages",
        notConnected: "Not connected",
        timing: "Publishing time",
        publishNow: "After approval & account connection",
        schedule: "Schedule publishing",
        scheduleDate: "Publishing date and time",
        invalidSchedule: "Choose a future date and time to schedule this ad.",
        saveDraft: "Save as draft",
        publishBlocked: "Publishing is not available yet: connect your Facebook Page or Instagram account to AQARY first.",
        publishNotConfigured: "The ad was saved as ready. Nothing was published because no account is connected.",
        readyToPublish: (targets) => `Will publish to ${targets} when you hit publish.`,
        publishing: "Publishing to the selected platforms...",
        publishedOn: (page) => `Published to ${page}.`,
        publishedOnInstagram: (name) => `Published to Instagram${name ? ` (${name})` : ""}.`,
        publishFailed: "We could not publish right now. Try again.",
        instagramFailed: "Instagram did not publish the post.",
        instagramNeedsImage: "Instagram needs at least one image.",
        instagramNoAccount: "No Instagram account is linked to this account.",
        instagramEditNote: "An Instagram caption has to be edited from the Instagram app itself.",
        savingEdit: "Saving the change to Facebook...",
        editFailed: "We could not update the Facebook post. Try again.",
        platformLocked: "Connect the account first to publish here.",
        platformLockedNotice: "No account is linked on this platform yet. Link it from your account page first.",
        instagramNeedsPage: "The linked Page has no professional Instagram account. Press Connect on the Instagram card in the account page, or switch your account to Business and link it to the Page first.",
        instagramNeedsFacebook: "Connect a Facebook Page first from the account page, then connect the professional Instagram account on it.",
        platformNameFacebook: "Facebook",
        platformNameInstagram: "Instagram",
        statusLive: "Published",
        statusRemovedFacebook: "Removed on Facebook",
        statusRemovedInstagram: "Removed on Instagram",
        statusWaitingPlatform: "Not published yet",
        statusScheduledPlatform: "Scheduled",
        statusFailedPlatform: "Publishing failed",
        applyTo: "Apply to",
        targetBoth: "Both",
        openInstagramPost: "Open on Instagram",
        deleteFromLabel: (list) => `Deleting from ${list}`,
        removedLabel: "Removed",
        openPost: "Open post",
        soon: "Soon",
        draft: "Draft",
        scheduled: "Scheduled",
        published: "Published",
        failed: "Publishing failed",
        readyStatus: "Ready after account connection",
        scheduledFor: "Scheduled for",
        monitoringWaiting: "Interaction monitoring starts after publishing is confirmed.",
        monitoringActive: "Interaction monitoring is active for this post.",
        monitoringFailed: "Monitoring has not started because publishing did not complete.",
        editCampaign: "Edit ad", deleteCampaign: "Delete ad",
        confirmDelete: "Are you sure you want to delete this ad?", confirmDeleteAction: "Confirm delete", cancelDelete: "Cancel",
        updateCampaign: "Save changes", editingCampaign: "Edit existing ad", cancelEdit: "Cancel editing",
        adsCount: "ads",
        editSaved: "Ad changes saved successfully.", deleted: "The ad was removed from your list.",
        deletedWithPost: "The ad was removed, and the post was deleted from Facebook.",
        deletedWithInstagram: "The ad was removed, and the post was deleted from Instagram.",
        deletedWithBoth: "The ad was removed, and the post was deleted from Facebook and Instagram.",
        deletingNow: "Deleting...",
        deletingFrom: (list) => `Deleting from ${list}...`,
        deletePostFailed: "We could not delete the Facebook post. The ad is still in your list.",
        deleteInstagramFailed: "We could not delete the Instagram post. The ad is still in your list.",
    };

    const typeLabels = {
        apartment: ar ? "شقة" : "Apartment", villa: ar ? "فيلا" : "Villa",
        duplex: ar ? "دوبلكس" : "Duplex", chalet: ar ? "شاليه" : "Chalet",
        commercial: ar ? "عقار تجاري" : "Commercial property"
    };

    const platformPageSummary = (campaign) => (campaign.platforms || []).map((platform) => {
        // بوست اتنشر فعلاً: اسم الصفحة جاي من السيرفر
        if (platform === "facebook" && campaign.pageName) return `${platformLabel(platform)}: ${campaign.pageName}`;
        return null;
    }).filter(Boolean);

    const makeSuggestedCopy = () => {
        if (!selectedProperty) return;
        setCaption(createSuggestedAdCopy(selectedProperty, ar));
        setGenerated(true);
        setApproved(false);
        setNotice(text.generated);
    };

    // المنصة تتفتح بس لو حسابها مربوط فعلاً (فيسبوك: الصفحة، إنستجرام: حساب البيزنس المربوط بالصفحة)
    const connectedPlatforms = { facebook: Boolean(facebookPage), instagram: Boolean(instagramAccount) };

    // اختيار المنصات بيتبع الربط: المنصة غير المربوطة مابتتحددش، وأول ما بيانات
    // الحسابات توصل بنختار المربوط تلقائيًا (مرة واحدة بس، عشان مايرجعش يتحدد
    // لو المستخدم شال العلامة بنفسه).
    const platformsInitRef = useRef(false);
    useEffect(() => {
        if (platformsInitRef.current || !accountsLoaded) return;
        platformsInitRef.current = true;
        const connected = { facebook: Boolean(facebookPage), instagram: Boolean(instagramAccount) };
        setPlatforms((current) => {
            const linked = current.filter((id) => connected[id]);
            return linked.length > 0 ? linked : AD_PLATFORMS.map((platform) => platform.id).filter((id) => connected[id]);
        });
    }, [accountsLoaded, facebookPage, instagramAccount]);

    // المنصات الفعلية: المختارة واللي حسابها مربوط بس
    const activePlatforms = platforms.filter((id) => connectedPlatforms[id]);

    // اسم الحساب اللي هننشر عليه، عشان الرسائل تقول الحقيقة مش اسم ثابت
    const accountLabel = (platform) => platform === "instagram"
        ? ((instagramAccount && (instagramAccount.handle || instagramAccount.name)) || "Instagram")
        : ((facebookPage && (facebookPage.name || facebookPage.external_id)) || "Facebook");

    const instagramErrorText = (instagramResult) => {
        const code = instagramResult && instagramResult.error;
        if (code === "instagram_needs_image") return text.instagramNeedsImage;
        if (code === "no_instagram") return text.instagramNoAccount;
        return (instagramResult && instagramResult.message) || text.instagramFailed;
    };

    // حالة كل منصة لوحدها: البوست بيفضل منشور طالما منصة واحدة شغالة
    const platformState = (campaign) => {
        const listed = Array.isArray(campaign.platforms) ? campaign.platforms : [];
        const facebookRemoved = Boolean(campaign.facebookRemovedAt) || campaign.status === "removed";
        const instagramRemoved = Boolean(campaign.instagramRemovedAt);
        return {
            facebook: { listed: listed.includes("facebook") || Boolean(campaign.postId), removed: facebookRemoved, live: Boolean(campaign.postId) && !facebookRemoved },
            instagram: { listed: listed.includes("instagram") || Boolean(campaign.instagramMediaId), removed: instagramRemoved, live: Boolean(campaign.instagramMediaId) && !instagramRemoved },
        };
    };

    const platformTargetOf = (campaign) => platformTargets[campaign.id] || "both";

    // الإعلان كله: منشور، ولا اتشال، ولا لسه في حالته (مسودة / مجدول / جاهز)
    const campaignOverallStatus = (campaign) => {
        const state = platformState(campaign);
        const publishedOn = ["facebook", "instagram"].filter((platform) => (platform === "facebook" ? Boolean(campaign.postId) : Boolean(campaign.instagramMediaId)));
        if (!publishedOn.length) return campaign.status || "ready";
        return publishedOn.some((platform) => state[platform].live) ? "published" : "removed";
    };

    const platformStatusRows = (campaign) => {
        const state = platformState(campaign);
        return ["facebook", "instagram"].map((platform) => {
            const entry = state[platform];
            const hasPost = platform === "facebook" ? Boolean(campaign.postId) : Boolean(campaign.instagramMediaId);
            let status = "waiting";
            if (entry.live) status = "live";
            else if (entry.removed && hasPost) status = "removed";
            else if (campaign.status === "scheduled") status = "scheduled";
            else if (campaign.status === "failed") status = "failed";
            return { platform, status, listed: entry.listed || hasPost };
        }).filter((entry) => entry.listed);
    };

    const platformStatusText = (platform, status) => {
        if (status === "live") return text.statusLive;
        if (status === "removed") return platform === "instagram" ? text.statusRemovedInstagram : text.statusRemovedFacebook;
        if (status === "scheduled") return text.statusScheduledPlatform;
        if (status === "failed") return text.statusFailedPlatform;
        return text.statusWaitingPlatform;
    };

    const platformNameText = (platform) => platform === "instagram" ? text.platformNameInstagram : text.platformNameFacebook;

    // كل منصة مقفولة ليها سببها: إنستجرام ملوش ربط لوحده، بييجي من صفحة فيسبوك
    const lockedNoticeFor = (platformId) => {
        if (platformId !== "instagram") return text.platformLockedNotice;
        return connectedPlatforms.facebook ? text.instagramNeedsPage : text.instagramNeedsFacebook;
    };

    const togglePlatform = (platform) => {
        if (!connectedPlatforms[platform]) {
            setNotice(lockedNoticeFor(platform));
            return;
        }
        setPlatforms((current) => current.includes(platform)
            ? current.filter((item) => item !== platform)
            : [...current, platform]);
        setApproved(false);
    };

    const toDateTimeLocal = (timestamp) => {
        if (!timestamp) return "";
        const date = new Date(timestamp);
        return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    };

    const handleEditCampaign = (campaign) => {
        const state = platformState(campaign);
        const published = Boolean(campaign.postId) || Boolean(campaign.instagramMediaId);
        // التعديل على فيسبوك بس: كابشن إنستجرام مش بيتعدل من الـ API
        if (published && (platformTargetOf(campaign) === "instagram" || !state.facebook.live)) {
            setNotice(text.instagramEditNote);
            setConfirmDeleteId(null);
            return;
        }
        setEditingCampaignId(campaign.id);
        setSelectedPropertyId(String(campaign.propertyId || properties.find((property) => property.title === campaign.propertyTitle)?.id || properties[0]?.id || ""));
        setPlatforms(Array.isArray(campaign.platforms) && campaign.platforms.length
            ? [...campaign.platforms]
            : AD_PLATFORMS.map((platform) => platform.id).filter((id) => connectedPlatforms[id]));
        setCaption(campaign.caption || "");
        setGenerated(false);
        setApproved(false);
        setSelectedPages(campaign.selectedPages || {});
        const isScheduled = campaign.status === "scheduled" || campaign.publishMode === "scheduled";
        setPublishMode(isScheduled ? "scheduled" : "now");
        if (campaign.scheduleAt) setScheduleAt(toDateTimeLocal(campaign.scheduleAt));
        setConfirmDeleteId(null);
        setNotice("");
        setMobileTab("builder");
    };

    const validateCampaign = (status) => {
        if (!selectedProperty || !caption.trim()) {
            setNotice(text.noText);
            return false;
        }
        if (activePlatforms.length === 0) {
            setNotice(text.needPlatform);
            return false;
        }
        const propertyMedia = getPropertyMediaItems(selectedProperty);
        // بوست فيسبوك نصّي مش محتاج صورة: فيسبوك بيقبل بوست نصّي،
        // وصور العقارات بتفضل في المتصفح لحد ما نرفعها للتخزين،
        // يعني العقار بعد التحديث بيوصل من السيرفر من غير صور.
        const facebookTextPost = postType === "organic" && activePlatforms.includes("facebook") && !activePlatforms.includes("instagram");
        if (status !== "draft" && propertyMedia.length === 0 && !facebookTextPost) {
            setNotice(text.needMedia);
            setMobileTab("builder");
            return false;
        }
        if (status !== "draft" && !approved) {
            setNotice(text.needApproval);
            return false;
        }
        if (status === "scheduled") {
            const scheduledTimestamp = new Date(scheduleAt).getTime();
            // eslint-disable-next-line react-hooks/purity -- clock is read inside the validate handler, not during render
            if (!scheduleAt || Number.isNaN(scheduledTimestamp) || scheduledTimestamp <= Date.now()) {
                setNotice(text.invalidSchedule);
                return false;
            }
        }
        return true;
    };

    const commitCampaign = (status, extra = {}) => {
        const propertyMedia = getPropertyMediaItems(selectedProperty);
        const selectedPageMap = activePlatforms.reduce((result, platform) => {
            if (selectedPages[platform]) result[platform] = selectedPages[platform];
            return result;
        }, {});
        const existingCampaign = campaigns.find((campaign) => String(campaign.id) === String(editingCampaignId));
        const savedCampaign = {
            ...(existingCampaign || {}),
            // eslint-disable-next-line react-hooks/purity -- stamp is taken inside the save handler, not during render
            id: editingCampaignId ?? Date.now(),
            propertyId: selectedProperty.id,
            propertyTitle: selectedProperty.title,
            propertyArea: selectedProperty.area,
            propertyMediaCount: propertyMedia.length,
            propertyPhotoCount: propertyMedia.filter((item) => !isVideoMedia(item)).length,
            propertyVideoCount: propertyMedia.filter((item) => isVideoMedia(item)).length,
            platforms: [...activePlatforms],
            selectedPages: selectedPageMap,
            postType,
            publishMode: status === "scheduled" ? "scheduled" : "now",
            scheduleAt: status === "scheduled" ? new Date(scheduleAt).getTime() : null,
            budget: null,
            duration: null,
            caption: caption.trim(),
            status,
            monitoringStatus: "waiting",
            // eslint-disable-next-line react-hooks/purity -- stamp is taken inside the save handler, not during render
            createdAt: existingCampaign?.createdAt || Date.now(),
            // eslint-disable-next-line react-hooks/purity -- stamp is taken inside the save handler, not during render
            updatedAt: Date.now(),
            ...extra
        };

        if (editingCampaignId !== null && onUpdateCampaign) {
            onUpdateCampaign(savedCampaign);
        } else {
            onSaveCampaign(savedCampaign);
        }

        setEditingCampaignId(null);
        setCaption("");
        setGenerated(false);
        setApproved(false);
        try { localStorage.removeItem(MARKETING_DRAFT_KEY); } catch (error) { console.error("Could not clear the marketing draft:", error); }
        setNotice(
            extra.notice ||
            (editingCampaignId !== null
                ? text.editSaved
                : status === "draft"
                    ? text.draft
                    : status === "scheduled"
                        ? text.scheduled
                        : text.saved)
        );
        setMobileTab("campaigns");
    };

    const saveCampaign = (status) => {
        if (!validateCampaign(status)) return;
        commitCampaign(status);
    };

    const handleSave = async (event) => {
        event.preventDefault();

        if (publishing) return;

        const status = publishMode === "scheduled" ? "scheduled" : "ready";

        if (!validateCampaign(status)) return;

        const existingCampaign = campaigns.find((campaign) => String(campaign.id) === String(editingCampaignId));
        const isEditing = editingCampaignId !== null;
        const publishedPostId = existingCampaign?.postId || null;

        // تعديل حملة منشورة: بنعدّل نفس البوست على فيسبوك، مش بنعمل بوست جديد
        if (isEditing && publishedPostId && status === "ready" && postType === "organic" && activePlatforms.includes("facebook")) {
            if (!onUpdatePost) { commitCampaign(status, { notice: text.editSaved }); return; }
            const instagramAlsoLive = Boolean(existingCampaign && existingCampaign.instagramMediaId && !existingCampaign.instagramRemovedAt);
            setPublishing(true);
            setNotice(text.savingEdit);
            try {
                await onUpdatePost({ postId: publishedPostId, caption: caption.trim(), platforms: ["facebook"] });
                commitCampaign("published", { notice: instagramAlsoLive ? `${text.editSaved} ${text.instagramEditNote}` : text.editSaved });
            } catch (error) {
                console.error("Could not update the Facebook post:", error);
                setNotice((error && error.message) || text.editFailed);
            } finally {
                setPublishing(false);
            }
            return;
        }

        // النشر الحقيقي بيحصل بس لما تكون بتعمل حملة جديدة
        const wantsRealPublish = !isEditing && status === "ready" && postType === "organic" && activePlatforms.length > 0;

        if (!wantsRealPublish) {
            commitCampaign(status);
            return;
        }

        if (!onPublishPost) {
            commitCampaign("ready", { notice: text.publishNotConfigured });
            return;
        }

        setPublishing(true);
        setNotice(text.publishing);

        try {
            const platformsToPublish = [...activePlatforms];
            const result = await onPublishPost({ property: selectedProperty, caption: caption.trim(), platforms: platformsToPublish });
            const instagramResult = (result && result.instagram) || null;
            const instagramOk = Boolean(instagramResult && instagramResult.ok);
            const publishedFacebook = platformsToPublish.includes("facebook") && Boolean(result && result.postId);
            const published = [];
            if (publishedFacebook) published.push(text.publishedOn((result && result.page) || accountLabel("facebook")));
            if (instagramOk) published.push(text.publishedOnInstagram(accountLabel("instagram")));
            if (platformsToPublish.includes("instagram") && !instagramOk) published.push(instagramErrorText(instagramResult));
            commitCampaign(publishedFacebook || instagramOk ? "published" : "ready", {
                postId: (result && result.postId) || null,
                permalink: (result && result.permalink) || null,
                instagramMediaId: instagramOk ? (instagramResult.mediaId || null) : null,
                instagramPermalink: instagramOk ? (instagramResult.permalink || null) : null,
                // eslint-disable-next-line react-hooks/purity -- stamp is taken when the post is actually published, not during render
                publishedAt: Date.now(),
                pageName: (result && result.page) || (facebookPage && facebookPage.name) || "",
                notice: published.join(" ") || text.publishFailed,
            });
        } catch (error) {
            console.error("Could not publish the post:", error);
            setNotice((error && error.message) || text.publishFailed);
        } finally {
            setPublishing(false);
        }
    };

    // حذف الإعلان: بنمسح البوست من المنصات المختارة الأول، وبعدها من عقاري
    const [deletingId, setDeletingId] = useState(null);

    const handleDeleteCampaign = async (campaign) => {
        if (deletingId) return;
        const state = platformState(campaign);
        const target = platformTargetOf(campaign);
        // بنحذف بس من المنصات اللي البوست لسه شغال عليها فعلاً
        const targets = (target === "both" ? ["facebook", "instagram"] : [target])
            .filter((platform) => state[platform].live);
        const postId = targets.includes("facebook") ? campaign.postId || null : null;
        const mediaId = targets.includes("instagram") ? campaign.instagramMediaId || null : null;
        const removedNow = [];
        let failure = "";

        if (targets.length && onDeletePost) {
            setDeletingId(campaign.id);
            setNotice(text.deletingFrom(targets.map((platform) => platformNameText(platform)).join(" + ")));
            try {
                const result = await onDeletePost({ postId, mediaId, platforms: targets });
                targets.forEach((platform) => {
                    const platformResult = result && result[platform];
                    if (platformResult && platformResult.ok === false) {
                        failure = platform === "instagram" ? text.deleteInstagramFailed : text.deletePostFailed;
                        return;
                    }
                    removedNow.push(platform);
                });
            } catch (error) {
                console.error("Could not delete the published post:", error);
                setNotice((error && error.message) || (targets.includes("instagram") ? text.deleteInstagramFailed : text.deletePostFailed));
                setDeletingId(null);
                return;
            }
            setDeletingId(null);
        }

        const facebookGone = removedNow.includes("facebook");
        const instagramGone = removedNow.includes("instagram");
        const stillFacebook = Boolean(campaign.postId) && !facebookGone && !state.facebook.removed;
        const stillInstagram = Boolean(campaign.instagramMediaId) && !instagramGone && !state.instagram.removed;
        // eslint-disable-next-line react-hooks/purity -- stamp is taken inside the delete handler, not during render
        const stamp = new Date().toISOString();

        if (!stillFacebook && !stillInstagram) {
            onDeleteCampaign(campaign.id);
        } else if (onUpdateCampaign) {
            // منصة واحدة اتشالت والتانية لسه شغالة: الصف بيفضل، وعالمة الإزالة على المنصة اللي اتشالت
            onUpdateCampaign({
                ...campaign,
                facebookRemovedAt: facebookGone ? stamp : (campaign.facebookRemovedAt || null),
                instagramRemovedAt: instagramGone ? stamp : (campaign.instagramRemovedAt || null),
            });
        }

        setConfirmDeleteId(null);
        if (String(editingCampaignId) === String(campaign.id)) setEditingCampaignId(null);
        setNotice(failure || (facebookGone && instagramGone
            ? text.deletedWithBoth
            : instagramGone
                ? text.deletedWithInstagram
                : facebookGone
                    ? text.deletedWithPost
                    : text.deleted));
    };

    const handleSaveDraft = () => saveCampaign("draft");
    const formatDate = (value) => new Date(value).toLocaleDateString(ar ? "ar-EG" : "en-US", { day: "numeric", month: "short", year: "numeric" });
    const platformNames = {
        facebook: "Facebook",
        instagram: "Instagram",
    };
    const platformLabel = (platform) => platformNames[platform] || platform;
    const campaignStatusLabel = (status) => ({
        draft: text.draft,
        scheduled: text.scheduled,
        published: text.published,
        failed: text.failed,
        removed: text.removedLabel,
        ready: text.readyStatus,
    }[status] || text.readyStatus);
    const campaignMonitoringText = (campaign) => campaign.status === "published"
        ? text.monitoringActive
        : campaign.status === "failed"
            ? text.monitoringFailed
            : text.monitoringWaiting;
    const connectedAccountsCount = AD_PLATFORMS.filter((platform) => Boolean(connectedPlatforms[platform.id])).length;
    const minScheduleDateTime = (() => {
        const now = new Date();
        return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    })();
    const currentPreviewMedia = previewMediaItems[previewMediaIndex] || previewMediaItems[0] || null;
    const previewPhotoCount = previewMediaItems.filter((item) => !isVideoMedia(item)).length;
    const previewVideoCount = previewMediaItems.filter((item) => isVideoMedia(item)).length;
    // الإعلان المتشال بيظهر مرة واحدة بس: بنخفي اللي اتشاف في زيارة سابقة
    const [seenRemovedIds] = useState(() => new Set(readSeenRemovedAds(ownerId)));
    const latestCampaignsRef = useRef([]);
    useEffect(() => {
        latestCampaignsRef.current = campaigns;
    }, [campaigns]);
    // أول ما يخرج من الشاشة، بنسجّل المتشالين اللي شافهم عشان ميرجعوش تاني
    useEffect(() => {
        if (!ownerId) return undefined;
        return () => {
            const removedIds = (latestCampaignsRef.current || []).filter(isRemovedCampaign).map((campaign) => String(campaign.id));
            if (!removedIds.length) return;
            writeSeenRemovedAds(ownerId, [...readSeenRemovedAds(ownerId), ...removedIds]);
        };
    }, [ownerId]);

    const listedCampaigns = campaigns.filter((campaign) => !(isRemovedCampaign(campaign) && seenRemovedIds.has(String(campaign.id))));

    const campaignGroups = listedCampaigns.reduce((groups, campaign) => {
        const groupKey = String(campaign.propertyId || campaign.propertyTitle || "unassigned");
        let group = groups.find((item) => item.key === groupKey);
        if (!group) {
            group = { key: groupKey, propertyTitle: campaign.propertyTitle || (ar ? "عقار بدون اسم" : "Untitled property"), propertyArea: campaign.propertyArea || "", items: [] };
            groups.push(group);
        }
        group.items.push(campaign);
        return groups;
    }, []);

    if (!properties.length) {
        return (
            <section className="marketing-screen">
                <div className="marketing-heading">
                    <div><div className="panel-kicker">AQARY / {text.eyebrow}</div><h1>{text.title}</h1><p>{text.subtitle}</p></div>
                </div>
                <div className="marketing-empty-state">
                    <div className="marketing-empty-icon"><Icon name="megaphone" size={28} /></div>
                    <h2>{text.noProperties}</h2>
                    <p>{ar ? "أضف بيانات العقار وصوره أولًا، وبعدها جهّز الإعلان من هنا." : "Add the property details and photos first, then prepare its ad here."}</p>
                    <button type="button" className="marketing-primary-button" onClick={onGoToProperties}><Icon name="plus" size={16} /> {text.addProperty}</button>
                </div>
            </section>
        );
    }

    return (
        <section className="marketing-screen marketing-has-tabs">
            <div className="marketing-sticky-header">
                <div className="marketing-heading">
                    <div><div className="panel-kicker">AQARY / {text.eyebrow}</div><h1>{text.title}</h1><p>{text.subtitle}</p></div>
                    <div className="marketing-heading-mark"><Icon name="megaphone" size={24} /><span>{ar ? "تسويق أذكى" : "SMART MARKETING"}</span></div>
                </div>

                <nav className="marketing-mobile-tabs" aria-label={ar ? "أقسام التسويق" : "Marketing sections"}>
                    <button type="button" className={mobileTab === "builder" ? "active" : ""} aria-pressed={mobileTab === "builder"} onClick={() => setMobileTab("builder")}>
                        <Icon name="file" size={16} /><span>{text.mobileSetup}</span>
                    </button>
                    <button type="button" className={mobileTab === "preview" ? "active" : ""} aria-pressed={mobileTab === "preview"} onClick={() => setMobileTab("preview")}>
                        <Icon name="eye" size={16} /><span>{text.mobilePreview}</span>
                    </button>
                    <button type="button" className={mobileTab === "automation" ? "active" : ""} aria-pressed={mobileTab === "automation"} onClick={() => setMobileTab("automation")}>
                        <Icon name="target" size={16} /><span>{text.mobileAutomation}</span>
                    </button>
                    <button type="button" className={mobileTab === "campaigns" ? "active" : ""} aria-pressed={mobileTab === "campaigns"} onClick={() => setMobileTab("campaigns")}>
                        <Icon name="send" size={16} /><span>{text.mobileCampaigns}</span><small>{listedCampaigns.length}</small>
                    </button>
                </nav>
            </div>

            <div className="marketing-scroll-area">
                <div className={`marketing-layout marketing-tab-${mobileTab}`}>
                    <form className={`marketing-builder panel marketing-mobile-pane ${mobileTab === "builder" ? "is-mobile-active" : ""}`} onSubmit={handleSave}>
                        <div className="marketing-section-heading"><div><span className="panel-kicker">01 / SETUP</span><h2>{editingCampaignId !== null ? text.editingCampaign : text.create}</h2></div><span className="marketing-step-chip">{ar ? "خطوة 1 من 3" : "STEP 1 OF 3"}</span></div>

                        <label className="marketing-field"><span>{text.property}</span>
                            <select value={selectedProperty?.id || ""} onChange={(event) => {
                                const nextProperty = properties.find((property) => String(property.id) === event.target.value) || null;
                                setSelectedPropertyId(event.target.value);
                                setCaption(createSuggestedAdCopy(nextProperty, ar));
                                setGenerated(Boolean(nextProperty));
                                setApproved(false);
                                setNotice("");
                            }}>
                                <option value="">{text.choose}</option>
                                {properties.map((property) => <option key={property.id} value={property.id}>{property.title} — {property.area}</option>)}
                            </select>
                        </label>

                        <div className="marketing-field"><span>{text.platforms}</span><small>{text.selectPlatform}</small>
                            <div className="marketing-platform-grid">
                                {AD_PLATFORMS.map((platform) => {
                                    const isConnected = Boolean(connectedPlatforms[platform.id]);
                                    // الاختيار والعلامة بيتبعوا الربط مش مجرد وجود المنصة في القايمة
                                    const isSelected = isConnected && platforms.includes(platform.id);
                                    return (
                                        <label
                                            className={`marketing-platform-option ${isSelected ? "selected" : ""} ${isConnected ? "" : "is-not-ready"}`}
                                            key={platform.id}
                                            title={isConnected ? undefined : text.platformLocked}
                                            onClick={(event) => {
                                                if (isConnected) return;
                                                event.preventDefault();
                                                setNotice(lockedNoticeFor(platform.id));
                                            }}
                                        >
                                            <input type="checkbox" checked={isSelected} onChange={() => togglePlatform(platform.id)} />
                                            <span className={`marketing-platform-mark ${platform.id}`}><PlatformLogo platform={platform.id} size={20} /></span>
                                            <strong>{text[platform.id]}</strong>
                                            <span className="marketing-platform-check">{isSelected ? "✓" : (isConnected ? "+" : <Icon name="lock" size={12} />)}</span>
                                        </label>
                                    );
                                })}
                            </div>
                            <button type="button" className="marketing-accounts-toggle" aria-expanded={showAccounts} onClick={() => setShowAccounts((value) => !value)}>
                                <span><Icon name="link" size={16} /> {text.manageAccounts}</span>
                                <span className="marketing-accounts-toggle-meta">{connectedAccountsCount}/{AD_PLATFORMS.length}</span>
                                <Icon name={showAccounts ? "chevron-down" : "chevron"} size={16} />
                            </button>
                            {showAccounts && <div className="marketing-accounts-panel">
                                <p className="marketing-accounts-hint">{text.accountsHint}</p>
                                <div className="marketing-account-grid">
                                    {AD_PLATFORMS.map((platform) => {
                                        const isConnected = Boolean(connectedPlatforms[platform.id]);
                                        const accountName = platform.id === "facebook"
                                            ? ((facebookPage && facebookPage.name) || "")
                                            : (instagramAccount ? (instagramAccount.handle || instagramAccount.name) : "");
                                        const cardBody = (
                                            <>
                                                <div className="marketing-account-card-head">
                                                    <span className={`marketing-platform-mark ${platform.id}`}><PlatformLogo platform={platform.id} size={19} /></span>
                                                    <strong>{text[platform.id]}</strong>
                                                    <span className={`marketing-account-status ${isConnected ? "preview-on" : "preview-off"}`}><i />{isConnected ? (ar ? "متصل" : "Connected") : text.notConnected}</span>
                                                </div>
                                                <div className="marketing-account-page">
                                                    <span>{platform.id === "facebook" ? (ar ? "صفحة النشر" : "Publishing page") : (ar ? "حساب النشر" : "Publishing account")}</span>
                                                    <strong dir="auto">{isConnected && accountName ? accountName : (ar ? "مفيش حساب مربوط" : "No account linked")}</strong>
                                                </div>
                                            </>
                                        );
                                        return (
                                            <button
                                                type="button"
                                                className={`marketing-account-card ${isConnected ? "is-connected" : "is-disconnected"}`}
                                                key={platform.id}
                                                onClick={() => {
                                                    if (isConnected) {
                                                        if (onGoToAccount) onGoToAccount();
                                                        return;
                                                    }
                                                    setNotice(lockedNoticeFor(platform.id));
                                                }}
                                            >
                                                {cardBody}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    type="button"
                                    className="marketing-connect-button marketing-accounts-manage"
                                    onClick={() => { if (onGoToAccount) onGoToAccount(); }}
                                >
                                    <Icon name="link" size={15} /> {ar ? "إدارة الحسابات في صفحة الحساب" : "Manage accounts on the account page"}
                                </button>
                            </div>}
                        </div>

                        <div className="marketing-field"><span>{text.type}</span>
                            <div className="marketing-type-options">
                                <button type="button" className="active"><strong>{text.organic}</strong><small>{text.organicHint}</small></button>
                                <button type="button" className="is-not-ready" disabled aria-disabled="true"><strong>{text.sponsored}</strong><small>{text.sponsoredSoon}</small><em className="marketing-type-soon">{text.soon}</em></button>
                            </div>
                        </div>

                        <div className="marketing-field marketing-timing-field"><span>{text.timing}</span>
                            <div className="marketing-timing-options">
                                <button type="button" className={publishMode === "now" ? "active" : ""} onClick={() => setPublishMode("now")}><Icon name="send" size={15} />{text.publishNow}</button>
                                <button type="button" className={publishMode === "scheduled" ? "active" : ""} onClick={() => setPublishMode("scheduled")}><Icon name="calendar" size={15} />{text.schedule}</button>
                            </div>
                        </div>
                        {publishMode === "scheduled" && <label className="marketing-field marketing-schedule-field"><span>{text.scheduleDate}</span><input type="datetime-local" min={minScheduleDateTime} value={scheduleAt} onChange={(event) => setScheduleAt(event.target.value)} /></label>}

                        <div className="marketing-section-heading marketing-copy-heading"><div><span className="panel-kicker">02 / CONTENT</span><h2>{text.copy}</h2></div>
                            <button type="button" className="marketing-generate-button" onClick={makeSuggestedCopy} disabled={!selectedProperty}>{generated ? text.regenerate : text.generate}</button>
                        </div>
                        <label className="marketing-field"><textarea rows={7} value={caption} onChange={(event) => { setCaption(event.target.value); setGenerated(false); setApproved(false); }} placeholder={ar ? "جهّز نص الإعلان أو اكتب المحتوى بنفسك..." : "Prepare the suggested copy or write your own ad..."} /></label>
                        <small className="marketing-copy-hint">{generated ? text.autoGenerated : text.copyHint}</small>

                        <label className="marketing-approval"><input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} /><span>{text.approval}</span></label>
                        <div className={`marketing-publish-state ${activePlatforms.length ? "is-ready" : "is-blocked"}`}>
                            <Icon name={activePlatforms.length ? "check" : "info"} size={15} />
                            <span>{activePlatforms.length ? text.readyToPublish(activePlatforms.map((platform) => accountLabel(platform)).join(" + ")) : text.publishBlocked}</span>
                        </div>
                        {notice && <div className="marketing-notice"><Icon name="info" size={16} /> {notice}</div>}
                        <div className="marketing-form-actions">
                            <button className="marketing-primary-button marketing-submit" type="submit" disabled={publishing}><Icon name="check" size={17} /> {publishing ? text.publishing : editingCampaignId !== null ? text.updateCampaign : publishMode === "scheduled" ? text.schedule : text.save}</button>
                            <button className="marketing-save-draft" type="button" onClick={handleSaveDraft}><Icon name="file" size={16} /> {text.saveDraft}</button>
                            {editingCampaignId !== null && <button className="marketing-cancel-edit" type="button" onClick={() => { setEditingCampaignId(null); setNotice(""); setMobileTab("campaigns"); }}>{text.cancelEdit}</button>}
                        </div>
                    </form>

                    <aside className="marketing-side-column">
                        <article className={`panel marketing-preview-panel marketing-mobile-pane ${mobileTab === "preview" ? "is-mobile-active" : ""}`}>
                            <div className="marketing-section-heading"><div><span className="panel-kicker">03 / PREVIEW</span><h2>{text.preview}</h2></div><span className="marketing-preview-label">{text.previewTag}</span></div>
                            <div className="marketing-preview-card">
                                <div className="marketing-preview-brand"><div className="marketing-preview-avatar">A</div><div><strong>AQARY Broker</strong><small className="marketing-preview-platforms">{platforms.map((platform) => <span className={`marketing-preview-platform-item ${platform}`} key={platform}><PlatformLogo platform={platform} size={14} />{platformLabel(platform)}</span>)}</small></div><span>•••</span></div>
                                {selectedProperty && <div className="marketing-preview-property"><span>{typeLabels[selectedProperty.propertyType] || selectedProperty.propertyType} · {selectedProperty.area}</span><strong>{selectedProperty.title}</strong><small>{selectedProperty.priceLabel || selectedProperty.price || ""}</small></div>}
                                {previewMediaItems.length > 0 ? (
                                    <div className="marketing-preview-media-wrap" aria-label={ar ? "وسائط العقار في معاينة الإعلان" : "Property media in ad preview"}>
                                        <div className="marketing-preview-media-stage">
                                            {currentPreviewMedia?.previewUrl && isVideoMedia(currentPreviewMedia)
                                                ? <video key={currentPreviewMedia.id} src={currentPreviewMedia.previewUrl} controls playsInline preload="metadata" />
                                                : currentPreviewMedia?.previewUrl
                                                    ? <img key={currentPreviewMedia.id} src={currentPreviewMedia.previewUrl} alt={currentPreviewMedia.name || selectedProperty?.title || "Property media"} />
                                                    : <div className="marketing-preview-media-missing"><Icon name="image" size={26} /><span>{ar ? "تعذر تحميل الملف للمعاينة" : "Media preview unavailable"}</span></div>}
                                            <span className="marketing-preview-media-counter">{previewMediaIndex + 1} / {previewMediaItems.length}</span>
                                        </div>
                                        {previewMediaItems.length > 1 && <div className="marketing-preview-media-thumbs">
                                            {previewMediaItems.map((media, index) => (
                                                <button type="button" key={media.id || index} className={index === previewMediaIndex ? "active" : ""} onClick={() => setPreviewMediaIndex(index)} aria-label={`${ar ? "عرض الوسيط" : "Show media"} ${index + 1}`}>
                                                    {media.previewUrl && isVideoMedia(media)
                                                        ? <video src={media.previewUrl} muted playsInline preload="metadata" />
                                                        : media.previewUrl
                                                            ? <img src={media.previewUrl} alt="" />
                                                            : <Icon name="image" size={17} />}
                                                    {isVideoMedia(media) && <span className="marketing-media-video-mark"><Icon name="play" size={11} /></span>}
                                                </button>
                                            ))}
                                        </div>}
                                        <small className="marketing-preview-media-summary">{previewPhotoCount} {ar ? "صور" : "photos"} · {previewVideoCount} {ar ? "فيديوهات" : "videos"}</small>
                                    </div>
                                ) : (
                                    <div className="marketing-preview-no-media"><Icon name="image" size={28} /><strong>{ar ? "صور وفيديوهات العقار هتظهر هنا" : "Property photos and videos will appear here"}</strong><span>{ar ? "أضف الوسائط من صفحة إضافة العقار لمعاينة شكل البوست كاملًا." : "Add media in Property Management to preview the complete post."}</span></div>
                                )}
                                <p className="marketing-preview-copy">{caption || (ar ? "سيظهر هنا نص الإعلان بعد تجهيزه..." : "Your ad copy will appear here...")}</p>
                                <div className="marketing-preview-footer"><span>♡ {ar ? "إعجاب" : "Like"}</span><span>▢ {ar ? "تعليق" : "Comment"}</span><span>↗ {ar ? "مشاركة" : "Share"}</span></div>
                            </div>
                            <div className="marketing-preview-footnote"><Icon name="info" size={15} /> {ar ? "هذه معاينة شكلية وليست منشورًا حقيقيًا على المنصة." : "This is a visual preview, not a live post on the platform."}</div>
                        </article>

                        <article className={`panel marketing-automation-panel marketing-mobile-pane ${mobileTab === "automation" ? "is-mobile-active" : ""}`}>
                            <div className="marketing-automation-icon"><Icon name="target" size={20} /></div>
                            <div><span className="panel-kicker">BACKGROUND AUTOMATION</span><h3>{ar ? "اكتشاف العملاء يعمل في الخلفية" : "Customer discovery runs in the background"}</h3><p>{text.monitoring}</p></div>
                            <div className={`marketing-automation-state ${campaigns.some((campaign) => campaign.status === "published") ? "is-monitoring" : ""}`}><span /> {campaigns.some((campaign) => campaign.status === "published") ? text.monitoringActive : text.monitoringWaiting}</div>
                        </article>
                    </aside>
                </div>

                <section className={`panel marketing-campaigns-panel marketing-mobile-pane scroll-target ${mobileTab === "campaigns" ? "is-mobile-active" : ""}`} ref={campaignsRef} tabIndex={-1}>
                    <div className="marketing-section-heading">
                        <div><span className="panel-kicker">YOUR CAMPAIGNS</span><h2>{text.campaigns}</h2><p>{text.campaignsSub}</p></div>
                        <span className="marketing-campaign-count">{listedCampaigns.length}</span>
                    </div>
                    {notice && <div className="marketing-notice"><Icon name="info" size={16} /> {notice}</div>}
                    {listedCampaigns.length === 0 ? (
                        <div className="marketing-campaign-empty"><Icon name="megaphone" size={24} /><p>{text.noCampaigns}</p></div>
                    ) : (
                        <div className="marketing-campaign-groups">
                            {campaignGroups.map((group) => (
                                <section className="marketing-property-campaign-group" key={group.key}>
                                    <div className="marketing-property-group-heading">
                                        <div><strong>{group.propertyTitle}</strong>{group.propertyArea && <small>{group.propertyArea}</small>}</div>
                                        <span>{group.items.length} {text.adsCount}</span>
                                    </div>
                                    <div className="marketing-campaign-list">
                                        {group.items.map((campaign) => {
                                            const overall = campaignOverallStatus(campaign);
                                            const state = platformState(campaign);
                                            const target = platformTargetOf(campaign);
                                            const statusRows = platformStatusRows(campaign);
                                            const bothLive = state.facebook.live && state.instagram.live;
                                            // نفس اختيار الحذف اللي بيتم فعلاً، عشان نص التأكيد يقول الحقيقة
                                            const deleteTargets = (target === "both" ? ["facebook", "instagram"] : [target])
                                                .filter((platform) => state[platform].live);
                                            const effectiveLabel = deleteTargets.map((platform) => platformNameText(platform)).join(" + ");
                                            return (
                                                <article className="marketing-campaign-row" key={campaign.id}>
                                                    <div className="marketing-campaign-symbol">
                                                        {getCampaignPhotoSrc(campaign)
                                                            ? <img src={getCampaignPhotoSrc(campaign)} alt={campaign.propertyTitle || "Property"} />
                                                            : <Icon name="megaphone" size={19} />}
                                                    </div>
                                                    <div className="marketing-campaign-main">
                                                        <strong>{campaign.propertyTitle}</strong>
                                                        <small>{campaign.propertyArea} · {(campaign.platforms || []).map(platformLabel).join(" + ")}</small>
                                                        <div className="marketing-campaign-platforms">{(campaign.platforms || []).map((platform) => <span className={platform} key={`${campaign.id}-${platform}`}><PlatformLogo platform={platform} size={14} /></span>)}</div>
                                                        <div className="marketing-campaign-pages">{platformPageSummary(campaign).map((page, index) => <small key={`${campaign.id}-page-${index}`}>{page}</small>)}</div>
                                                        <p>{campaign.caption}</p>
                                                    </div>
                                                    <div className="marketing-campaign-meta">
                                                        <span className={`marketing-ready-status status-${overall}`}>{campaignStatusLabel(overall)}</span>
                                                        <small>{campaign.postType === "sponsored" ? `${text.sponsoredLabel} · ${campaign.budget} ${ar ? "ج.م/يوم" : "EGP/day"}` : text.organicLabel}</small>
                                                        <div className="marketing-platform-status">
                                                            {statusRows.map((entry) => (
                                                                <span className={`marketing-platform-status-row is-${entry.status}`} key={`${campaign.id}-status-${entry.platform}`}>
                                                                    <span className={`platform-chip is-${entry.platform}`}>{platformNameText(entry.platform)}</span>
                                                                    <span>{platformStatusText(entry.platform, entry.status)}</span>
                                                                </span>
                                                            ))}
                                                        </div>
                                                        <small>{text.date}: {formatDate(campaign.createdAt)}</small>
                                                        {campaign.scheduleAt && <small>{text.scheduledFor}: {new Date(campaign.scheduleAt).toLocaleString(ar ? "ar-EG" : "en-US", { dateStyle: "medium", timeStyle: "short" })}</small>}
                                                        {overall !== "removed" && bothLive && (
                                                            <div className="marketing-platform-target" role="group" aria-label={text.applyTo}>
                                                                {[["facebook", text.platformNameFacebook], ["instagram", text.platformNameInstagram], ["both", text.targetBoth]].map(([key, label]) => (
                                                                    <button type="button" key={key} className={target === key ? "active" : ""} aria-pressed={target === key} onClick={() => setPlatformTargets((current) => ({ ...current, [campaign.id]: key }))}>{label}</button>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {overall !== "removed" && (
                                                            <div className="marketing-campaign-actions">
                                                                {campaign.permalink && state.facebook.live && <a className="marketing-campaign-action view" href={campaign.permalink} target="_blank" rel="noreferrer"><Icon name="link" size={14} />{text.openPost}</a>}
                                                                {campaign.instagramPermalink && state.instagram.live && <a className="marketing-campaign-action view" href={campaign.instagramPermalink} target="_blank" rel="noreferrer"><Icon name="link" size={14} />{text.openInstagramPost}</a>}
                                                                <button type="button" className="marketing-campaign-action edit" onClick={() => handleEditCampaign(campaign)}><Icon name="edit" size={14} />{text.editCampaign}</button>
                                                                <button type="button" className="marketing-campaign-action delete" onClick={() => setConfirmDeleteId(campaign.id)}><Icon name="trash" size={14} />{text.deleteCampaign}</button>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {overall !== "removed" && (
                                                        <div className="marketing-campaign-monitor">{campaignMonitoringText(campaign)}</div>
                                                    )}
                                                    {confirmDeleteId === campaign.id && (
                                                        <div className="marketing-delete-confirm" role="group" aria-label={text.deleteCampaign}>
                                                            <span>{text.confirmDelete}{effectiveLabel ? ` ${text.deleteFromLabel(effectiveLabel)}` : ""}</span>
                                                            <div>
                                                                <button type="button" className="confirm" disabled={deletingId === campaign.id} onClick={() => handleDeleteCampaign(campaign)}>{deletingId === campaign.id ? text.deletingNow : text.confirmDeleteAction}</button>
                                                                <button type="button" className="cancel" onClick={() => setConfirmDeleteId(null)}>{text.cancelDelete}</button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </article>
                                            );
                                        })}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </section>
    );
}

const entryCopy = {
    ar: {
        eyebrow: "إدارة أذكى لعملائك العقاريين",
        title: "خلّي كل فرصة عقارية تبدأ من مكان واحد.",
        description: "AQARY يساعدك تكتشف العملاء المهتمين، تفهم احتياجاتهم، وتتابعهم بسهولة، سواء بتشتغل لوحدك أو مع فريق.",
        feature1: "اكتشف العملاء المهتمين فعلاً",
        feature2: "افهم احتياج كل عميل بسهولة",
        feature3: "تابع رحلة العميل من مكان واحد",
        welcomeTitle: "أهلاً بيك في AQARY",
        welcomeDescription: "منصتك الذكية لتنظيم العملاء العقاريين وتسهيل الوصول إليهم.",
        start: "إنشاء حساب",
        login: "تسجيل الدخول",
        haveAccount: "عندك حساب بالفعل؟",
        noAccount: "لسه معندكش حساب؟",
        createAccount: "إنشاء حساب جديد",
        loginTitle: "أهلاً بعودتك!",
        loginDescription: "سجّل دخولك وكمّل متابعة عملائك.",
        sessionExpired: "جلسة الحساب التاني انتهت. الإيميل متسجل تحت، اكتب كلمة المرور وادخل تاني.",
        registerTitle: "ابدأ رحلتك مع AQARY",
        registerDescription: "أنشئ حسابك في خطوات بسيطة.",
        name: "الاسم بالكامل",
        namePlaceholder: "اكتب اسمك",
        email: "البريد الإلكتروني",
        emailPlaceholder: "example@email.com",
        phone: "رقم الموبايل",
        phonePlaceholder: "01xxxxxxxxx",
        password: "كلمة المرور",
        passwordPlaceholder: "اكتب كلمة المرور",
        showPassword: "إظهار",
        hidePassword: "إخفاء",
        accountType: "هتستخدم AQARY بصفتك:",
        solo: "وسيط عقاري مستقل",
        soloDesc: "بشتغل لوحدي",
        company: "شركة أو مكتب عقاري",
        companyDesc: "عندي فريق عمل",
        submitLogin: "دخول إلى حسابي",
        submitRegister: "إنشاء الحساب والمتابعة",
        or: "أو",
        back: "رجوع",
        step: "الخطوة",
        next: "التالي",
        previous: "السابق",
        finish: "ابدأ استخدام AQARY",
        skip: "العودة لتسجيل الدخول",
        steps: [
            {
                icon: "search",
                title: "اكتشف العملاء المهتمين",
                description: "ساعدك AQARY في الوصول إلى الأشخاص الذين أبدوا اهتماماً حقيقياً بشراء أو استئجار عقار."
            },
            {
                icon: "file",
                title: "افهم احتياج كل عميل",
                description: "استقبل تفاصيل طلب العميل، واعرف المنطقة والميزانية ونوع العقار الذي يبحث عنه."
            },
            {
                icon: "shield",
                title: "تابع العملاء بسهولة",
                description: "تعرّف على العملاء الذين تم تأهيلهم والتحقق منهم، وتابع انتقالهم إلى فريق المبيعات."
            }
        ],
        demo: "تسجيل الدخول بقى حقيقي مع Supabase، وبيشتغل بعد ما تحط SUPABASE_URL و SUPABASE_ANON_KEY في أول ملف AQARLY.jsx.",
        footer: "AQARY · فرص أفضل، ومتابعة أسهل."
    },
    en: {
        eyebrow: "Smarter real estate lead management",
        title: "Every real estate opportunity starts in one place.",
        description: "AQARY helps you discover interested customers, understand their needs and follow up easily, whether you work independently or with a team.",
        feature1: "Discover genuinely interested customers",
        feature2: "Understand every customer's needs",
        feature3: "Follow the customer journey in one place",
        welcomeTitle: "Welcome to AQARY",
        welcomeDescription: "Your smart platform for managing real estate leads and making follow-up easier.",
        start: "Create account",
        login: "Sign In",
        haveAccount: "Already have an account?",
        noAccount: "Don't have an account?",
        createAccount: "Create an account",
        loginTitle: "Welcome back!",
        loginDescription: "Sign in and continue managing your leads.",
        sessionExpired: "That account's session expired. Your email is filled in below, enter the password and sign in again.",
        registerTitle: "Start your journey with AQARY",
        registerDescription: "Create your account in a few simple steps.",
        name: "Full name",
        namePlaceholder: "Enter your name",
        email: "Email address",
        emailPlaceholder: "example@email.com",
        phone: "Mobile number",
        phonePlaceholder: "01xxxxxxxxx",
        password: "Password",
        passwordPlaceholder: "Enter your password",
        showPassword: "Show",
        hidePassword: "Hide",
        accountType: "How will you use AQARY?",
        solo: "Independent broker",
        soloDesc: "I work independently",
        company: "Real estate company",
        companyDesc: "I work with a team",
        submitLogin: "Sign in to my account",
        submitRegister: "Create account and continue",
        or: "OR",
        back: "Back",
        step: "Step",
        next: "Next",
        previous: "Previous",
        finish: "Start using AQARY",
        skip: "Back to sign in",
        steps: [
            {
                icon: "search",
                title: "Discover interested customers",
                description: "Find people who have shown genuine interest in buying or renting a property."
            },
            {
                icon: "file",
                title: "Understand customer needs",
                description: "Receive customer requirements, including location, budget and property type."
            },
            {
                icon: "shield",
                title: "Follow up with ease",
                description: "Review qualified and verified leads and follow their progress to sales."
            }
        ],
        demo: "Sign-in is real now (Supabase). It turns on once you paste SUPABASE_URL and SUPABASE_ANON_KEY at the top of AQARLY.jsx.",
        footer: "AQARY · Better opportunities, easier follow-up."
    }
};

// ستايل صغير جوه الملف: بيخلي الهوفر على شاشة الدخول رخيص (transform/opacity بس، من غير blur أو ظلال كبيرة)
// ===== صورة الحساب =====
const AVATAR_BUCKET = "avatars";
const AVATAR_CROP_SIZE = 260;
const AVATAR_OUTPUT_SIZE = 512;

function loadAvatarImage(src) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
    });
}

// بنستخدمها لو جالنا ملف من غير شاشة القص
async function prepareAvatarBlob(file) {
    if (!file) return null;
    const objectUrl = URL.createObjectURL(file);
    try {
        const image = await loadAvatarImage(objectUrl);
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_OUTPUT_SIZE;
        canvas.height = AVATAR_OUTPUT_SIZE;
        const context = canvas.getContext("2d");
        if (!context) return null;
        context.fillStyle = "#0b1620";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
        return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    } catch (error) {
        console.error("Could not prepare the avatar:", error);
        return null;
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

// بنرسم نفس اللي المستخدم شايفه في شاشة القص بالظبط على كانفس 512
async function renderAvatarCrop(image, view) {
    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_OUTPUT_SIZE;
    canvas.height = AVATAR_OUTPUT_SIZE;
    const context = canvas.getContext("2d");
    if (!context) return null;
    const k = AVATAR_OUTPUT_SIZE / view.size;
    const width = image.naturalWidth * view.base * view.zoom;
    const height = image.naturalHeight * view.base * view.zoom;
    const left = view.size / 2 + view.x - width / 2;
    const top = view.size / 2 + view.y - height / 2;
    context.fillStyle = "#0b1620";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, left * k, top * k, width * k, height * k);
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
}

// شاشة قص الصورة: تسحبها وتكبّرها وانت اللي تحدد اللي يبان
function AvatarCropper({ src, lang, busy = false, error = "", onCancel, onConfirm }) {
    const isArabic = lang === "ar";
    const [image, setImage] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [working, setWorking] = useState(false);
    const dragRef = useRef(null);

    // الحالة بتبدأ من الأول كل مرة بفضل key على الصورة، فمفيش setState جوه الـ effect
    useEffect(() => {
        let alive = true;
        loadAvatarImage(src)
            .then((loaded) => { if (alive) setImage(loaded); })
            .catch((loadError) => console.error("Could not open the photo:", loadError));
        return () => { alive = false; };
    }, [src]);

    const base = image ? AVATAR_CROP_SIZE / Math.min(image.naturalWidth, image.naturalHeight) : 1;

    const clampOffset = (next, nextZoom) => {
        if (!image) return { x: 0, y: 0 };
        const width = image.naturalWidth * base * nextZoom;
        const height = image.naturalHeight * base * nextZoom;
        const maxX = Math.max(0, (width - AVATAR_CROP_SIZE) / 2);
        const maxY = Math.max(0, (height - AVATAR_CROP_SIZE) / 2);
        return {
            x: Math.min(maxX, Math.max(-maxX, next.x)),
            y: Math.min(maxY, Math.max(-maxY, next.y)),
        };
    };

    const changeZoom = (nextZoom) => {
        const clampedZoom = Math.min(4, Math.max(1, nextZoom));
        setZoom(clampedZoom);
        setOffset((current) => clampOffset(current, clampedZoom));
    };

    const startDrag = (event) => {
        if (!image) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        dragRef.current = { pointerX: event.clientX, pointerY: event.clientY, originX: offset.x, originY: offset.y };
    };

    const moveDrag = (event) => {
        const drag = dragRef.current;
        if (!drag) return;
        setOffset(clampOffset({
            x: drag.originX + (event.clientX - drag.pointerX),
            y: drag.originY + (event.clientY - drag.pointerY),
        }, zoom));
    };

    const endDrag = () => { dragRef.current = null; };

    const isBusy = working || busy;

    const confirm = async () => {
        if (!image || isBusy) return;
        setWorking(true);
        const blob = await renderAvatarCrop(image, { size: AVATAR_CROP_SIZE, base, zoom, x: offset.x, y: offset.y });
        setWorking(false);
        if (blob) onConfirm(blob);
    };

    return (
        <div className="avatar-crop-backdrop" role="dialog" aria-modal="true">
            <div className="avatar-crop-card">
                <strong className="avatar-crop-title">{isArabic ? "ظبط صورتك" : "Adjust your photo"}</strong>
                <small className="avatar-crop-hint">
                    {isArabic
                        ? "اسحب الصورة تحتها، وكبّرها من الشريط لحد ما وشك يبان في النص."
                        : "Drag the photo and zoom until your face sits in the middle."}
                </small>

                <div
                    className={`avatar-crop-stage${image ? " is-ready" : ""}`}
                    style={{ width: AVATAR_CROP_SIZE, height: AVATAR_CROP_SIZE }}
                    onPointerDown={startDrag}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                >
                    {image && (
                        <img
                            src={src}
                            alt=""
                            draggable={false}
                            style={{
                                width: image.naturalWidth * base * zoom,
                                height: image.naturalHeight * base * zoom,
                                transform: `translate(${offset.x}px, ${offset.y}px)`,
                            }}
                        />
                    )}
                    <span className="avatar-crop-mask" aria-hidden="true" />
                </div>

                <div className="avatar-crop-zoom">
                    <button type="button" className="avatar-crop-step" onClick={() => changeZoom(zoom - 0.2)} disabled={!image || zoom <= 1} aria-label={isArabic ? "تصغير" : "Zoom out"}>−</button>
                    <input
                        className="avatar-crop-range"
                        type="range"
                        min="1"
                        max="4"
                        step="0.01"
                        value={zoom}
                        onChange={(event) => changeZoom(Number(event.target.value))}
                        disabled={!image}
                        aria-label={isArabic ? "تكبير" : "Zoom"}
                    />
                    <button type="button" className="avatar-crop-step" onClick={() => changeZoom(zoom + 0.2)} disabled={!image || zoom >= 4} aria-label={isArabic ? "تكبير" : "Zoom in"}>+</button>
                </div>

                {error && <small className="account-avatar-error">{error}</small>}

                <div className="avatar-crop-actions">
                    <button type="button" className="entry-secondary" onClick={onCancel} disabled={isBusy}>
                        {isArabic ? "إلغاء" : "Cancel"}
                    </button>
                    <button type="button" className="entry-primary" onClick={confirm} disabled={!image || isBusy}>
                        {isBusy
                            ? (isArabic ? "بنجهز..." : "Working...")
                            : (isArabic ? "تمام، استخدمها" : "Use this photo")}
                    </button>
                </div>
            </div>
        </div>
    );
}

// بنطلّع مسار الملف من اللينك عشان نمسح الصورة القديمة بعد ما نرفع الجديدة
function avatarPathFromUrl(url) {
    if (!url) return "";
    const marker = `/storage/v1/object/public/${AVATAR_BUCKET}/`;
    const index = String(url).indexOf(marker);
    if (index === -1) return "";
    return decodeURIComponent(String(url).slice(index + marker.length).split("?")[0]);
}

// كل رفعة بمسار جديد، فالمتصفح مايقدرش يعرض صورة قديمة من الكاش
async function uploadAvatar(userId, blob, previousUrl = "") {
    if (!supabase || !userId || !blob) return null;
    const path = `${userId}/avatar-${Date.now()}.jpg`;
    const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(path, blob, { upsert: true, contentType: "image/jpeg" });
    if (error) {
        console.error("Could not upload the avatar:", error);
        return null;
    }
    const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
    if (!data || !data.publicUrl) return null;

    const oldPath = avatarPathFromUrl(previousUrl);
    if (oldPath && oldPath !== path) {
        supabase.storage.from(AVATAR_BUCKET).remove([oldPath]).catch((removeError) => {
            console.error("Could not remove the old avatar:", removeError);
        });
    }

    return data.publicUrl;
}

function EntryFlow({ lang, setLang, theme, setTheme, onFinish, initialEmail = "", expiredNotice = false }) {
    // لو جاي من تبديل حساب جلسته بقت قديمة: بيفتح على شاشة الدخول والإيميل متسجل
    const [screen, setScreen] = useState(expiredNotice ? "login" : "welcome");
    const [step, setStep] = useState(0);
    const [showPassword, setShowPassword] = useState(false);

    // بيانات الفورم + حالة الإرسال (تسجيل الدخول بقى حقيقي مع Supabase)
    const [email, setEmail] = useState(initialEmail);
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [formError, setFormError] = useState("");
    const [formNotice, setFormNotice] = useState(expiredNotice ? entryCopy[lang].sessionExpired : "");
    const [submitting, setSubmitting] = useState(false);

    // خطوة صورة الحساب بعد التسجيل
    const [signupUserId, setSignupUserId] = useState(null);
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState("");
    const [avatarCropSrc, setAvatarCropSrc] = useState("");
    const [avatarBusy, setAvatarBusy] = useState(false);
    const [avatarError, setAvatarError] = useState("");

    const c = entryCopy[lang];
    const isArabic = lang === "ar";
    const currentStep = c.steps[step];

    const clearMessages = () => {
        setFormError("");
        setFormNotice("");
    };

    const handleAvatarPick = (event) => {
        const file = event.target.files && event.target.files[0];
        if (event.target) event.target.value = "";
        if (!file) return;
        setAvatarError("");
        setAvatarCropSrc(URL.createObjectURL(file));
    };

    const closeAvatarCrop = () => {
        setAvatarCropSrc((current) => {
            if (current) URL.revokeObjectURL(current);
            return "";
        });
    };

    const handleAvatarCropped = (blob) => {
        if (!blob) return;
        if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        setAvatarFile(blob);
        setAvatarPreview(URL.createObjectURL(blob));
        closeAvatarCrop();
    };

    const handleAvatarContinue = async () => {
        if (!avatarFile || !signupUserId) {
            setScreen("onboarding");
            return;
        }

        setAvatarBusy(true);
        setAvatarError("");

        const blob = avatarFile instanceof Blob ? avatarFile : await prepareAvatarBlob(avatarFile);
        const url = blob ? await uploadAvatar(signupUserId, blob) : null;

        if (!url) {
            setAvatarBusy(false);
            setAvatarError(isArabic ? "مش قادرين نرفع الصورة دلوقتي. جرّب تاني أو تخطى." : "We could not upload the photo. Try again or skip.");
            return;
        }

        const { error: profileError } = await supabase
            .from("profiles")
            .upsert({ id: signupUserId, avatar_url: url }, { onConflict: "id" });

        if (profileError) console.error("Could not save the avatar on the profile:", profileError);

        setAvatarBusy(false);
        setScreen("onboarding");
    };

    const handleForgotPassword = async () => {
        clearMessages();

        const cleanEmail = email.trim();
        if (!cleanEmail) {
            setFormError(isArabic ? "اكتب إيميلك فوق الأول، وبعدها دوس «نسيت كلمة المرور»." : "Type your email above first, then tap \"Forgot your password?\".");
            return;
        }

        if (!SUPABASE_READY || !supabase) {
            setFormError(isArabic ? "سوبابيز مش متظبط في الملف." : "Supabase is not configured in this file.");
            return;
        }

        setSubmitting(true);
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
                redirectTo: window.location.origin,
            });
            if (error) {
                setFormError(authErrorMessage(error, isArabic));
                return;
            }
            setFormNotice(isArabic
                ? "بعتنالك لينك على إيميلك. افتحه واختار كلمة مرور جديدة."
                : "We sent a reset link to your email. Open it and choose a new password.");
        } finally {
            setSubmitting(false);
        }
    };

    async function handleSubmit(event) {
        event.preventDefault();

        if (submitting) return;

        clearMessages();

        // لسه القيمتين مش متحطين في أول الملف
        if (!SUPABASE_READY || !supabase) {
            setFormError(
                isArabic
                    ? "لسه محتاج تحط SUPABASE_URL و SUPABASE_ANON_KEY في أول ملف AQARLY.jsx (من Supabase → Connect) عشان تسجيل الدخول يشتغل."
                    : "Add SUPABASE_URL and SUPABASE_ANON_KEY at the top of AQARLY.jsx (Supabase → Connect) to turn sign-in on."
            );
            return;
        }

        const cleanEmail = email.trim();

        setSubmitting(true);

        // الزرار بيفضل في حالة الانتظار لحد ما الجلسة تتسجل، عشان مفيش لحظة سكون
        let keepPending = false;

        try {
            if (screen === "login") {
                const { error } = await supabase.auth.signInWithPassword({
                    email: cleanEmail,
                    password,
                });

                if (error) {
                    setFormError(authErrorMessage(error, isArabic));
                    return;
                }

                setPassword("");
                keepPending = true;
                onFinish();
            } else {
                const { data, error } = await supabase.auth.signUp({
                    email: cleanEmail,
                    password,
                    options: { data: { full_name: name.trim(), phone: phone.trim() } },
                });

                if (error) {
                    setFormError(authErrorMessage(error, isArabic));
                    return;
                }

                // لو Supabase رجّع session يبقى الحساب اتسجل ودخل على طول، فبنكمل جولة البداية زي الأول
                if (data && data.session) {
                    // رقم الموبايل بيتحفظ على صف البروفايل، عشان صفحة الحساب تقراه
                    const { error: profileError } = await supabase
                        .from("profiles")
                        .upsert(
                            {
                                id: data.user.id,
                                full_name: name.trim() || null,
                                phone: phone.trim() || null,
                            },
                            { onConflict: "id" }
                        );

                    if (profileError) console.error("Could not save the phone on the profile:", profileError);

                    setPassword("");
                    setPhone("");
                    keepPending = true;
                    setSignupUserId(data.user.id);
                    setScreen("photo");
                    return;
                }

                setPassword("");
                setScreen("login");
                setFormNotice(
                    isArabic
                        ? "تم إنشاء الحساب. افتح بريدك وأكد الحساب، وبعد كده سجّل الدخول."
                        : "Account created. Confirm it from your inbox, then sign in."
                );
            }
        } catch (error) {
            console.error("Auth request failed:", error);
            setFormError(authErrorMessage(error, isArabic));
        } finally {
            if (!keepPending) setSubmitting(false);
        }
    }

    const errorBoxStyle = {
        marginTop: "14px",
        padding: "10px 12px",
        borderRadius: "12px",
        fontSize: "13px",
        lineHeight: 1.7,
        color: "var(--danger, #ef4444)",
        background: "rgba(239, 68, 68, 0.10)",
        border: "1px solid rgba(239, 68, 68, 0.35)",
    };

    const noticeBoxStyle = {
        marginTop: "14px",
        padding: "10px 12px",
        borderRadius: "12px",
        fontSize: "13px",
        lineHeight: 1.7,
        color: "var(--accent, #e6a950)",
        background: "rgba(230, 169, 80, 0.12)",
        border: "1px solid rgba(230, 169, 80, 0.35)",
    };

    return (
        <div className={`entry-shell theme-${theme}`} dir={lang === "ar" ? "rtl" : "ltr"}>
            <header className="entry-header">
                <div className="entry-brand">
                    <div className="entry-brand-icon" style={{ background: "transparent", boxShadow: "none", border: "none" }}><img src={aqaryLogo} alt="AQARY" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} /></div>
                    <div>
                        <strong>AQARY</strong>
                        <small>{c.footer}</small>
                    </div>
                </div>

                <div className="entry-header-actions">
                    <button
                        className="entry-control"
                        onClick={() => setLang(isArabic ? "en" : "ar")}
                    >
                        <Icon name="globe" size={17} />
                        {isArabic ? "English" : "العربية"}
                    </button>

                    <button
                        className="entry-control"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        aria-label={isArabic ? "تغيير المظهر" : "Change theme"}
                    >
                        <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
                    </button>
                </div>
            </header>

            <main className="entry-layout">

                <section className="eb-hero entry-animation">
                    <div className="eb-eyebrow">
                        <span className="eb-dot" />
                        {c.eyebrow}
                    </div>

                    <h1 className="eb-title">
                        {screen === "login" ? c.loginTitle : c.title}
                    </h1>
                    <p className="eb-lede">
                        {screen === "login" ? c.loginDescription : c.description}
                    </p>

                    {screen === "welcome" && (
                        <div className="eb-cta-row">
                            <button
                                className="entry-primary"
                                onClick={() => setScreen("register")}
                            >
                                {c.start}
                                <Icon name="arrow" size={17} />
                            </button>

                            <div className="entry-bottom-link">
                                {c.haveAccount}
                                <button onClick={() => setScreen("login")}>
                                    {c.login}
                                </button>
                            </div>
                        </div>
                    )}
                </section>

                {screen !== "welcome" && (
                    <section className={`entry-panel${screen === "login" ? " eb-login" : ""}`}>

                        {screen === "login" && (
                            <form className="entry-form entry-animation" onSubmit={handleSubmit}>
                                <button
                                    type="button"
                                    className="entry-back"
                                    onClick={() => setScreen("welcome")}
                                >
                                    <Icon name="arrow" size={15} />
                                    {c.back}
                                </button>

                                <label className="entry-label">{c.email}</label>
                                <input
                                    className="entry-input"
                                    type="email"
                                    placeholder={c.emailPlaceholder}
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) => { setEmail(event.target.value); clearMessages(); }}
                                    required
                                />

                                <label className="entry-label">{c.password}</label>
                                <div className="entry-password">
                                    <input
                                        className="entry-input"
                                        type={showPassword ? "text" : "password"}
                                        placeholder={c.passwordPlaceholder}
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(event) => { setPassword(event.target.value); clearMessages(); }}
                                        required
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? c.hidePassword : c.showPassword}
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    className="entry-forgot-link"
                                    onClick={handleForgotPassword}
                                    disabled={submitting}
                                >
                                    {isArabic ? "نسيت كلمة المرور؟" : "Forgot your password?"}
                                </button>

                                {formError && (
                                    <div style={errorBoxStyle} role="alert">{formError}</div>
                                )}

                                {formNotice && (
                                    <div style={noticeBoxStyle} role="status">{formNotice}</div>
                                )}

                                <button className="entry-primary" type="submit" disabled={submitting} aria-busy={submitting}>
                                    {submitting && <span className="entry-spinner" aria-hidden="true" />}
                                    {submitting
                                        ? (isArabic ? "جاري الدخول..." : "Signing in...")
                                        : c.submitLogin}
                                    {!submitting && <Icon name="arrow" size={17} />}
                                </button>

                                {!SUPABASE_READY && <div className="entry-demo-note">{c.demo}</div>}
                            </form>
                        )}

                        {screen === "register" && (
                            <form className="entry-form entry-animation" onSubmit={handleSubmit}>
                                <button
                                    type="button"
                                    className="entry-back"
                                    onClick={() => setScreen("welcome")}
                                >
                                    <Icon name="arrow" size={15} />
                                    {c.back}
                                </button>

                                <span className="entry-small-label">
                                    CREATE YOUR ACCOUNT
                                </span>

                                <h2>{c.registerTitle}</h2>
                                <p className="entry-form-description">{c.registerDescription}</p>

                                <label className="entry-label">{c.name}</label>
                                <input
                                    className="entry-input"
                                    type="text"
                                    placeholder={c.namePlaceholder}
                                    autoComplete="name"
                                    value={name}
                                    onChange={(event) => { setName(event.target.value); clearMessages(); }}
                                    required
                                />

                                <label className="entry-label">{c.email}</label>
                                <input
                                    className="entry-input"
                                    type="email"
                                    placeholder={c.emailPlaceholder}
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) => { setEmail(event.target.value); clearMessages(); }}
                                    required
                                />

                                <label className="entry-label">{c.phone}</label>
                                <input
                                    className="entry-input"
                                    type="tel"
                                    inputMode="tel"
                                    placeholder={c.phonePlaceholder}
                                    autoComplete="tel"
                                    value={phone}
                                    onChange={(event) => { setPhone(event.target.value); clearMessages(); }}
                                    required
                                />

                                <label className="entry-label">{c.password}</label>
                                <input
                                    className="entry-input"
                                    type="password"
                                    placeholder={c.passwordPlaceholder}
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(event) => { setPassword(event.target.value); clearMessages(); }}
                                    minLength={6}
                                    required
                                />

                                {formError && (
                                    <div style={errorBoxStyle} role="alert">{formError}</div>
                                )}

                                <button className="entry-primary" type="submit" disabled={submitting} aria-busy={submitting}>
                                    {submitting && <span className="entry-spinner" aria-hidden="true" />}
                                    {submitting
                                        ? (isArabic ? "جاري إنشاء الحساب..." : "Creating account...")
                                        : c.submitRegister}
                                    {!submitting && <Icon name="arrow" size={17} />}
                                </button>

                                <div className="entry-bottom-link">
                                    {c.haveAccount}
                                    <button type="button" onClick={() => { clearMessages(); setScreen("login"); }}>
                                        {c.login}
                                    </button>
                                </div>
                            </form>
                        )}

                        {screen === "photo" && (
                            <div className="entry-form entry-animation">
                                <h2>{isArabic ? "حابب تحط صورة لحسابك؟" : "Add a profile photo?"}</h2>
                                <p>{isArabic ? "هتظهر في حسابك وفي الشريط اللي فوق، وتقدر تغيّرها في أي وقت من صفحة الحساب." : "It shows on your account and in the top bar. You can change it any time from your account page."}</p>

                                <label className="entry-avatar-picker" aria-label={isArabic ? "اختار صورة" : "Choose a photo"}>
                                    <div className="entry-avatar-preview">
                                        {avatarPreview
                                            ? <img src={avatarPreview} alt="" />
                                            : <span>{getInitials(name || "", "A")}</span>}
                                    </div>
                                    <input className="entry-avatar-input" type="file" accept="image/*" onChange={handleAvatarPick} />
                                </label>

                                {avatarError && <div style={errorBoxStyle} role="alert">{avatarError}</div>}

                                {avatarCropSrc && (
                                    <AvatarCropper
                                        key={avatarCropSrc}
                                        src={avatarCropSrc}
                                        lang={lang}
                                        busy={avatarBusy}
                                        onCancel={closeAvatarCrop}
                                        onConfirm={handleAvatarCropped}
                                    />
                                )}

                                <div className="onboarding-actions">
                                    <button className="entry-secondary" type="button" onClick={() => setScreen("onboarding")} disabled={avatarBusy}>
                                        {isArabic ? "تخطي" : "Skip"}
                                    </button>
                                    <button className="entry-primary" type="button" onClick={handleAvatarContinue} disabled={avatarBusy}>
                                        {avatarBusy
                                            ? (isArabic ? "بنجهز..." : "Working...")
                                            : avatarFile
                                                ? (isArabic ? "احفظ وكمّل" : "Save and continue")
                                                : (isArabic ? "كمّل" : "Continue")}
                                    </button>
                                </div>
                            </div>
                        )}

                        {screen === "onboarding" && (
                            <div className="entry-onboarding entry-animation">
                                <span className="entry-small-label">GETTING STARTED</span>
                                <div className="onboarding-progress">
                                    {c.steps.map((item, index) => (
                                        <span
                                            key={index}
                                            className={index <= step ? "progress-active" : ""}
                                        />
                                    ))}
                                </div>

                                <div className="onboarding-count">
                                    {c.step} {step + 1} / 3
                                </div>

                                <div className="onboarding-icon">
                                    <Icon name={currentStep.icon} size={31} />
                                </div>

                                <h2>{currentStep.title}</h2>
                                <p>{currentStep.description}</p>

                                <div className="onboarding-actions">
                                    {step > 0 && (
                                        <button
                                            className="entry-secondary"
                                            onClick={() => setStep(step - 1)}
                                        >
                                            {c.previous}
                                        </button>
                                    )}

                                    {step < 2 ? (
                                        <button
                                            className="entry-primary"
                                            onClick={() => setStep(step + 1)}
                                        >
                                            {c.next}
                                            <Icon name="arrow" size={17} />
                                        </button>
                                    ) : (
                                        <button
                                            className="entry-primary"
                                            onClick={() => onFinish()}
                                        >
                                            {c.finish}
                                            <Icon name="arrow" size={17} />
                                        </button>
                                    )}
                                </div>

                                <button
                                    className="onboarding-skip"
                                    onClick={() => setScreen("login")}
                                >
                                    {c.skip}
                                </button>
                            </div>
                        )}
                    </section>
                )}

                {(screen === "welcome" || screen === "login") && (
                    <section className="eb-rail">
                        {c.steps.map((step, index) => (
                            <article className="eb-feature" key={index}>
                                <span className="eb-feature-icon"><Icon name={step.icon} size={18} /></span>
                                <strong>{step.title}</strong>
                                <p>{step.description}</p>
                            </article>
                        ))}
                    </section>
                )}

                {(screen === "welcome" || screen === "login") && (
                    <div className="eb-trust">
                        <span>{isArabic ? "عربي بالكامل" : "Fully Arabic"}</span>
                        <span>{isArabic ? "بياناتك في حسابك" : "Your data stays in your account"}</span>
                        <span>{isArabic ? "مصمم للوسيط المستقل" : "Built for solo brokers"}</span>
                    </div>
                )}
            </main>

            <footer className="entry-footer">
                <span>© 2026 AQARY</span>
                <span>{c.footer}</span>
            </footer>
        </div>
    );
}


/* ============================================================
   GUIDED TOUR - first-login walkthrough (frontend only)
   The tour opens short: one stop per core section. Every part can be
   expanded with "want to know more?" into its detailed steps, so the
   full walkthrough is still there for anyone who asks for it.
   ============================================================ */

const TOUR_STORAGE_KEY = "aqarly_tour_completed";

const tourUiText = {
    ar: {
        dialog: "الجولة التعريفية",
        partOf: (index, total) => `الجزء ${index} من ${total}`,
        stepOf: (index, total) => `${index} من ${total}`,
        back: "رجوع",
        skip: "تخطي",
        next: "التالي",
        finish: "تمام، يلا نبدأ",
        restart: "إعادة الجولة من الأول",
        progressLabel: "تقدم الجولة",
        expand: "تحب تعرف أكتر عن الجزء ده؟",
        expandSub: "نضيف خطوات تفصيلية عن الجزء ده",
        welcomeTitle: () => "أهلاً بيك، خلينا نتعرف على عقاري في دقيقة",
        welcomeBody: "جولة قصيرة على الأجزاء الأساسية. تقدر ترجع لأي خطوة، تعدّي أي جزء، أو تقفلها في أي وقت. ولو حبيت تفاصيل أكتر عن أي جزء، هتلاقي زرار في آخر كل جزء.",
        parts: {
            intro: "البداية",
            menu: "القائمة الجانبية",
            dashboard: "لوحة التحكم",
            properties: "العقارات",
            details: "تفاصيل العقار",
            marketing: "التسويق والإعلانات",
            account: "الحساب",
        },
    },
    en: {
        dialog: "Guided tour",
        partOf: (index, total) => `Part ${index} of ${total}`,
        stepOf: (index, total) => `${index} of ${total}`,
        back: "Back",
        skip: "Skip",
        next: "Next",
        finish: "Got it, let's start",
        restart: "Replay the tour",
        progressLabel: "Tour progress",
        expand: "Want to know more about this part?",
        expandSub: "Add the detailed steps for this part",
        welcomeTitle: () => "Welcome! Let's get to know AQARY in a minute",
        welcomeBody: "A short walkthrough of the core sections. You can go back, skip a part, or close it at any time. If you want more detail on a part, there is a button at the end of each one.",
        parts: {
            intro: "Start",
            menu: "Side menu",
            dashboard: "Dashboard",
            properties: "Properties",
            details: "Property details",
            marketing: "Marketing & Ads",
            account: "Account",
        },
    },
};

function buildTourSteps({ hasProperties, userName }) {
    const steps = [];
    const welcomeAr = tourUiText.ar.welcomeTitle(userName);
    const welcomeEn = tourUiText.en.welcomeTitle(userName);

    /* ---------- Welcome (no target: centred card) ---------- */
    steps.push({
        part: "intro",
        level: "main",
        target: null,
        ar: {
            title: welcomeAr,
            body: tourUiText.ar.welcomeBody,
        },
        en: {
            title: welcomeEn,
            body: tourUiText.en.welcomeBody,
        },
    });

    /* ---------- Part: side menu ---------- */
    steps.push({
        part: "menu",
        level: "main",
        target: ".sidebar",
        needsMenu: true,
        noScroll: true,
        ar: {
            title: "القائمة الجانبية",
            body: "من هنا بتوصل لكل حاجة في AQARY. على الكمبيوتر بتفضل ظاهرة، وعلى الموبايل بتفتح من زرار القائمة اللي فوق.",
        },
        en: {
            title: "Side menu",
            body: "Everything in AQARY is reachable from here. It stays open on a computer; on a phone you open it from the menu button at the top.",
        },
    });

    steps.push({
        part: "menu",
        level: "detail",
        target: ".workspace-switch",
        needsMenu: true,
        ar: {
            title: "مساحة العمل",
            body: "الكارت ده بيفتح صفحة حسابك: اسمك وبياناتك ومكتبك.",
        },
        en: {
            title: "Your workspace",
            body: "This card opens your account page: your name, your details and your office.",
        },
    });

    steps.push({
        part: "menu",
        level: "detail",
        target: ".navigation",
        needsMenu: true,
        ar: {
            title: "أقسام التطبيق",
            body: "تلات أقسام: لوحة التحكم، العقارات، والتسويق والإعلانات. القسم اللي انت فيه بيبان عليه علامة.",
        },
        en: {
            title: "App sections",
            body: "Three sections: Dashboard, Properties and Marketing & Ads. The section you are in is marked.",
        },
    });

    steps.push({
        part: "menu",
        level: "detail",
        target: ".sidebar-bottom",
        needsMenu: true,
        ar: {
            title: "الخطة وتسجيل الخروج",
            body: "تحت بتلاقي كارت المنصة، وزر تسجيل الخروج اللي بيرجعك لشاشة الدخول.",
        },
        en: {
            title: "Plan and log out",
            body: "At the bottom: the platform card, and the log out button that takes you back to the login screen.",
        },
    });

    /* ---------- Part: dashboard ---------- */
    steps.push({
        part: "dashboard",
        level: "main",
        target: ".welcome-section",
        nav: "dashboard",
        ar: {
            title: "لوحة التحكم",
            body: "أول شاشة بعد الدخول. من هنا تختار الفترة (7 أو 30 أو 90 يوم)، وزر إضافة عقار بينقلك على طول للعقارات.",
        },
        en: {
            title: "Dashboard",
            body: "The first screen after logging in. Pick the period (7, 30 or 90 days); Add property takes you straight to Properties.",
        },
    });

    steps.push({
        part: "dashboard",
        level: "main",
        target: ".dashboard-stats-grid",
        ar: {
            title: "المؤشرات الأربعة",
            body: "العقارات النشطة، الإعلانات المنشورة، التفاعلات الجديدة، والعملاء المهتمين. دوس على أي كارت يتكبّر ويعرض تفاصيله.",
        },
        en: {
            title: "The four numbers",
            body: "Active properties, published ads, new interactions and interested customers. Tap any card to expand it.",
        },
    });

    steps.push({
        part: "dashboard",
        level: "detail",
        target: ".post-stats-panel",
        ar: {
            title: "أداء البوستات",
            body: "مشاهدات وتفاعلات وتعليقات كل بوست نشرته. دوس على أي بوست يفتحلك تفاصيل العقار بتاعه.",
        },
        en: {
            title: "Post performance",
            body: "Views, interactions and comments for every post you published. Tap a post to open its property details.",
        },
    });

    steps.push({
        part: "dashboard",
        level: "detail",
        target: ".top-properties-panel",
        ar: {
            title: "العقارات الأكثر جذبًا",
            body: "ترتيب عقاراتك حسب التفاعل، وزر كل العقارات بينقلك لقسم العقارات.",
        },
        en: {
            title: "Top-performing properties",
            body: "Your properties ranked by interactions. All properties jumps to the Properties section.",
        },
    });

    steps.push({
        part: "dashboard",
        level: "detail",
        target: ".dashboard-activity-grid",
        ar: {
            title: "التفاعلات والعملاء",
            body: "أحدث التعليقات اللي وصلت على إعلاناتك، وجنبها العملاء الأكثر اهتمامًا مرتبين حسب التحليل.",
        },
        en: {
            title: "Interactions and customers",
            body: "The latest comments on your ads, next to the customers ranked by detected interest.",
        },
    });

    steps.push({
        part: "dashboard",
        level: "detail",
        target: ".dashboard-alerts-panel",
        ar: {
            title: "التنبيهات وآخر النشاط",
            body: "آخر الأحداث على حسابك: إعلان اتنشر، إعلان فشل، أو عميل جديد اهتمامه عالي.",
        },
        en: {
            title: "Alerts and recent activity",
            body: "What happened on your account: an ad published, an ad that failed, a high-interest customer.",
        },
    });

    /* ---------- Part: properties ---------- */
    steps.push({
        part: "properties",
        level: "main",
        target: ".properties-tabs",
        nav: "properties",
        ar: {
            title: "قسم العقارات",
            body: "فيه تابين: إضافة عقار، وعقاراتي. كل عقار بتضيفه بيبدأ من هنا.",
        },
        en: {
            title: "Properties",
            body: "Two tabs: Add property and My properties. Every property you add starts here.",
        },
    });

    steps.push({
        part: "properties",
        level: "main",
        target: ".property-form",
        prep: [{ click: ".properties-tabs button:nth-child(1)" }],
        ar: {
            title: "إضافة عقار",
            body: "الفورم مقسوم 4 أقسام: المعلومات الأساسية، المواصفات، السعر، والوصف والصور. لو حبيت، الجولة تشرحهم واحد واحد.",
        },
        en: {
            title: "Add a property",
            body: "The form has four sections: basic information, specifications, price, and description with media. The tour can walk through each one if you want.",
        },
    });

    steps.push({
        part: "properties",
        level: "detail",
        target: ".property-form .property-form-section:nth-of-type(1)",
        ar: {
            title: "المعلومات الأساسية",
            body: "اسم العقار، بيع ولا إيجار، نوع العقار، المنطقة، واسم المشروع لو موجود.",
        },
        en: {
            title: "Basic information",
            body: "Property title, sale or rent, property type, location, and the project name if there is one.",
        },
    });

    steps.push({
        part: "properties",
        level: "detail",
        target: ".property-form .property-form-section:nth-of-type(2)",
        ar: {
            title: "مواصفات العقار",
            body: "المساحة بالمتر، عدد غرف النوم والحمامات، ومستوى التشطيب.",
        },
        en: {
            title: "Property specifications",
            body: "Area in square meters, bedrooms, bathrooms and the finishing level.",
        },
    });

    steps.push({
        part: "properties",
        level: "detail",
        target: ".property-form .property-form-section:nth-of-type(3)",
        ar: {
            title: "السعر والتفاصيل المالية",
            body: "السعر المطلوب بالجنيه. تكتبه رقم واحد واضح، وهو اللي بيظهر على كارت العقار.",
        },
        en: {
            title: "Price and financial details",
            body: "The asking price in EGP. One clear number, and it is what shows on the property card.",
        },
    });

    steps.push({
        part: "properties",
        level: "detail",
        target: ".property-form .property-form-section:nth-of-type(4)",
        ar: {
            title: "الوصف والصور",
            body: "وصف إضافي للعقار، وصور وفيديوهات. الوسائط بتتحفظ في المتصفح لحد ما الباك إند يتربط.",
        },
        en: {
            title: "Description and media",
            body: "An extra description, plus photos and videos. Media is stored in the browser until the backend is connected.",
        },
    });

    steps.push({
        part: "properties",
        level: "detail",
        target: ".property-submit",
        ar: {
            title: "حفظ العقار",
            body: "لما تدوس حفظ، العقار بيتضاف لليستة والتطبيق بينقلك على التسويق تجهز إعلانه.",
        },
        en: {
            title: "Save the property",
            body: "Saving adds the property to your list and takes you to Marketing to prepare its ad.",
        },
    });

    steps.push({
        part: "properties",
        level: "detail",
        target: ".my-properties-section",
        prep: [{ click: ".properties-tabs button:nth-child(2)" }],
        ar: {
            title: "عقاراتي",
            body: "كل العقارات اللي ضفتها. دوس على أي كارت يفتح صفحة تفاصيل العقار.",
        },
        en: {
            title: "My properties",
            body: "Every property you added. Tap a card to open its details page.",
        },
    });

    /* ---------- Part: property details ---------- */
    if (hasProperties) {
        steps.push({
            part: "details",
            level: "main",
            target: ".property-overview-panel",
            nav: "properties",
            prep: [
                { click: ".properties-tabs button:nth-child(2)" },
                { click: ".my-property-card" },
            ],
            ar: {
                title: "تفاصيل العقار",
                body: "المعلومات والسعر والوصف. من هنا تغيّر حالة العقار (متاح، محجوز، تم البيع) أو تعدّل بياناته.",
            },
            en: {
                title: "Property details",
                body: "Facts, price and description. From here you change the status (available, reserved, sold) or edit the property.",
            },
        });

        steps.push({
            part: "details",
            level: "detail",
            target: ".property-details-bottom .property-numbers-panel",
            nav: "property-details",
            ar: {
                title: "التسويق والتفاعلات",
                body: "أداء التسويق والتفاعلات وسجل النشاط للعقار. مشاهدات وتفاعلات بوستاته وتعليقات العملاء بتظهر هنا أول ما ينشر.",
            },
            en: {
                title: "Marketing and interactions",
                body: "This property's marketing performance, interactions and activity log. Numbers stay empty until accounts and the backend are connected.",
            },
        });
    } else {
        steps.push({
            part: "details",
            level: "main",
            target: ".my-properties-section",
            prep: [{ click: ".properties-tabs button:nth-child(2)" }],
            ar: {
                title: "تفاصيل العقار",
                body: "لسه مفيش عقارات. أول ما تضيف عقار هيظهر هنا، ودوس عليه تفتح صفحة التفاصيل بالسعر والوصف وحالة العقار.",
            },
            en: {
                title: "Property details",
                body: "No properties yet. Once you add one it appears here; tap it to open its details with price, description and status.",
            },
        });
    }

    /* ---------- Part: marketing & ads ---------- */
    if (hasProperties) {
        steps.push({
            part: "marketing",
            level: "main",
            target: ".marketing-builder",
            nav: "marketing",
            prep: [{ click: ".marketing-mobile-tabs button:nth-child(1)" }],
            ar: {
                title: "تجهيز الإعلان",
                body: "اختار العقار، والمنصات (فيسبوك وإنستجرام)، وانشر دلوقتي ولا في وقت محدد.",
            },
            en: {
                title: "Set up the ad",
                body: "Pick the property, the platforms (Facebook and Instagram), and publish now or at a set time.",
            },
        });

        steps.push({
            part: "marketing",
            level: "detail",
            target: ".marketing-copy-heading",
            prep: [{ click: ".marketing-mobile-tabs button:nth-child(1)" }],
            ar: {
                title: "نص الإعلان",
                body: "التطبيق بيقترح كوبي جاهز من بيانات العقار، وتقدر تعدّله أو تكتب من الأول، وتوافق قبل النشر.",
            },
            en: {
                title: "Ad copy",
                body: "The app suggests copy from the property data. Edit it or write your own, and approve it before publishing.",
            },
        });

        steps.push({
            part: "marketing",
            level: "detail",
            target: ".marketing-preview-panel",
            prep: [{ click: ".marketing-mobile-tabs button:nth-child(2)" }],
            ar: {
                title: "معاينة البوست",
                body: "شكل الإعلان قبل النشر: الصور والنص زي ما هيظهر على المنصة.",
            },
            en: {
                title: "Post preview",
                body: "How the ad will look before publishing: the media and the copy, as it appears on the platform.",
            },
        });

        steps.push({
            part: "marketing",
            level: "detail",
            target: ".marketing-automation-panel",
            prep: [{ click: ".marketing-mobile-tabs button:nth-child(3)" }],
            ar: {
                title: "اكتشاف العملاء",
                body: "بعد النشر، التطبيق بيراقب التعليقات في الخلفية ويرصد اللي اهتمامه عالي.",
            },
            en: {
                title: "Customer discovery",
                body: "After publishing, the app watches comments in the background and flags the high-interest ones.",
            },
        });

        steps.push({
            part: "marketing",
            level: "detail",
            target: ".marketing-campaigns-panel",
            prep: [{ click: ".marketing-mobile-tabs button:nth-child(4)" }],
            ar: {
                title: "حملاتك",
                body: "كل الإعلانات المحفوظة، مقسومة حسب العقار، ومن هنا تعدّل أو تمسح أي حملة.",
            },
            en: {
                title: "Your campaigns",
                body: "Every saved ad, grouped by property. Edit or delete a campaign from here.",
            },
        });
    } else {
        steps.push({
            part: "marketing",
            level: "main",
            target: ".marketing-empty-state",
            nav: "marketing",
            ar: {
                title: "التسويق والإعلانات",
                body: "التسويق بيبدأ من العقارات. أضف عقار الأول، وبعدها تجهز إعلانه من هنا.",
            },
            en: {
                title: "Marketing & Ads",
                body: "Marketing starts from your properties. Add one first, then prepare its ad here.",
            },
        });
    }

    /* ---------- Part: account ---------- */
    steps.push({
        part: "account",
        level: "main",
        target: ".account-hero",
        nav: "account",
        ar: {
            title: "صفحة الحساب",
            body: "صورتك واسمك ومكتبك. بتوصلها من كارت مساحة العمل أو من اسمك فوق.",
        },
        en: {
            title: "Account page",
            body: "Your photo, name and office. Reach it from the workspace card or your name at the top.",
        },
    });

    steps.push({
        part: "account",
        level: "detail",
        target: ".account-main-card",
        ar: {
            title: "بياناتك",
            body: "الاسم، الموبايل، الإيميل، والمكتب. الحفظ في المتصفح دلوقتي لحد ما الباك إند يتربط.",
        },
        en: {
            title: "Your details",
            body: "Name, phone, email and office. Saved in the browser for now, until the backend is connected.",
        },
    });

    steps.push({
        part: "account",
        level: "detail",
        target: ".account-links-card",
        ar: {
            title: "ربط الحسابات",
            body: "من هنا تربط صفحة فيسبوك واحدة، والنشر بيتم عليها. حساب الإنستجرام بييجي معاها لو كان حساب مهني مربوط بالصفحة. تيك توك وإكس لسه مش متاحين.",
        },
        en: {
            title: "Connected accounts",
            body: "Connect one Facebook Page here and publish to it. The Instagram account comes with it when a professional Instagram account is linked to that Page. TikTok and X are not available yet.",
        },
    });

    steps.push({
        part: "account",
        level: "detail",
        target: ".account-side",
        ar: {
            title: "الأمان والخروج",
            body: "تغيير كلمة السر (لسه مش متاح)، وتسجيل الخروج. وزرار الحفظ في آخر الصفحة.",
        },
        en: {
            title: "Security and log out",
            body: "Change password (not available yet) and log out. The save button sits at the end of the page.",
        },
    });

    return steps;
}

const tourWait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function GuidedTour({ lang, active, setActive, hasProperties, userName, onClose }) {
    const ui = tourUiText[lang] || tourUiText.ar;
    const allSteps = useMemo(
        () => buildTourSteps({ hasProperties, userName }),
        [hasProperties, userName]
    );

    // Parts whose detailed steps the user asked to see.
    const [expandedParts, setExpandedParts] = useState([]);
    const visibleSteps = useMemo(
        () => allSteps.filter((item) => item.level === "main" || expandedParts.includes(item.part)),
        [allSteps, expandedParts]
    );
    const total = visibleSteps.length;

    const [index, setIndex] = useState(0);
    const safeIndex = Math.max(0, Math.min(index, total - 1));
    const step = visibleSteps[safeIndex] || visibleSteps[0];

    const [rect, setRect] = useState(null);
    const [cardHeight, setCardHeight] = useState(0);
    const cardRef = useRef(null);
    const preparedRef = useRef(-1);

    const partOrder = useMemo(() => {
        const order = [];
        allSteps.forEach((item) => {
            if (!order.includes(item.part)) order.push(item.part);
        });
        return order;
    }, [allSteps]);

    const partIndex = partOrder.indexOf(step.part) + 1;
    const copy = step[lang] || step.ar;

    const detailCount = (part) => allSteps.filter((item) => item.part === part && item.level === "detail").length;
    const followingStep = visibleSteps[safeIndex + 1];
    const isLastOfPart = !followingStep || followingStep.part !== step.part;
    const canExpand = step.level === "main"
        && isLastOfPart
        && detailCount(step.part) > 0
        && !expandedParts.includes(step.part);

    const expandPart = () => {
        if (!canExpand) return;
        setExpandedParts((current) => (current.includes(step.part) ? current : [...current, step.part]));
        setIndex(safeIndex + 1);
    };

    /* Navigate the app and switch tabs so the highlighted part is on screen. */
    useEffect(() => {
        let cancelled = false;
        if (preparedRef.current === safeIndex) return undefined;
        preparedRef.current = safeIndex;

        const clickWhenReady = async (selector) => {
            for (let attempt = 0; attempt < 14; attempt += 1) {
                if (cancelled) return;
                const element = document.querySelector(selector);
                if (element) {
                    element.click();
                    return;
                }
                await tourWait(70);
            }
        };

        const prepare = async () => {
            const menuButton = document.querySelector(".mobile-menu-button");
            const isMobile = menuButton && window.getComputedStyle(menuButton).display !== "none";

            if (step.needsMenu) {
                if (isMobile && !document.querySelector(".sidebar-open")) {
                    menuButton.click();
                    await tourWait(320);
                }
            } else {
                const scrim = document.querySelector(".mobile-scrim");
                if (scrim) {
                    scrim.click();
                    await tourWait(160);
                }
            }

            if (step.nav && active !== step.nav) {
                setActive(step.nav);
                await tourWait(180);
                const scroller = document.querySelector(".content-area");
                if (scroller) scroller.scrollTop = 0;
                await tourWait(60);
            }

            for (const action of step.prep || []) {
                if (action.click) {
                    await clickWhenReady(action.click);
                    await tourWait(150);
                }
            }
        };

        prepare();
        return () => {
            cancelled = true;
        };
    }, [safeIndex, step, active, setActive]);

    /* Follow the highlighted element: scroll it into view, then keep its box fresh. */
    useEffect(() => {
        let cancelled = false;
        const timers = [];
        const target = step.target;

        const readRect = () => {
            if (cancelled) return;
            const element = target ? document.querySelector(target) : null;
            if (!element) {
                setRect(null);
                return;
            }
            const box = element.getBoundingClientRect();
            setRect((previous) => {
                if (
                    previous &&
                    Math.abs(previous.top - box.top) < 0.5 &&
                    Math.abs(previous.left - box.left) < 0.5 &&
                    Math.abs(previous.width - box.width) < 0.5 &&
                    Math.abs(previous.height - box.height) < 0.5
                ) {
                    return previous;
                }
                return {
                    top: box.top,
                    left: box.left,
                    width: box.width,
                    height: box.height,
                    inSidebar: Boolean(element.closest(".sidebar")),
                };
            });
        };

        const scrollTarget = () => {
            if (step.noScroll || !target) return;
            const element = document.querySelector(target);
            if (!element) return;
            const box = element.getBoundingClientRect();
            const alreadyVisible = box.top >= 80 && box.bottom <= window.innerHeight - 80;
            if (alreadyVisible) return;
            const tooTall = box.height > window.innerHeight - 420;
            element.scrollIntoView({ block: tooTall ? "start" : "center", inline: "nearest", behavior: "smooth" });
        };

        timers.push(setTimeout(scrollTarget, 240));
        [0, 120, 300, 520, 760, 1050, 1400].forEach((delay) => {
            timers.push(setTimeout(readRect, delay));
        });

        const onViewportChange = () => readRect();
        window.addEventListener("resize", onViewportChange);
        const scroller = document.querySelector(".content-area");
        if (scroller) scroller.addEventListener("scroll", onViewportChange, { passive: true });

        return () => {
            cancelled = true;
            timers.forEach((timer) => clearTimeout(timer));
            window.removeEventListener("resize", onViewportChange);
            if (scroller) scroller.removeEventListener("scroll", onViewportChange);
        };
    }, [safeIndex, step, active]);

    useLayoutEffect(() => {
        if (cardRef.current) {
            const nextHeight = cardRef.current.offsetHeight;
            setCardHeight((previous) => (Math.abs(previous - nextHeight) > 1 ? nextHeight : previous));
        }
    }, [safeIndex, rect, lang, total, canExpand]);

    const goNext = () => {
        if (safeIndex >= total - 1) {
            onClose();
            return;
        }
        setIndex(safeIndex + 1);
    };

    const goBack = () => {
        setIndex(Math.max(0, safeIndex - 1));
    };

    const skipPart = () => {
        const nextPartIndex = visibleSteps.findIndex(
            (item, position) => position > safeIndex && item.part !== step.part
        );
        if (nextPartIndex === -1) {
            onClose();
            return;
        }
        setIndex(nextPartIndex);
    };

    const restart = () => {
        preparedRef.current = -1;
        setExpandedParts([]);
        setIndex(0);
    };

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose();
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                goNext();
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                goBack();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    });

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const pad = 8;
    const gap = 18;
    const cardWidth = Math.min(400, viewportWidth - 24);
    const estimatedHeight = cardHeight || 250;
    // Keep the spotlight short enough that the card still fits next to it.
    const maxSpotHeight = Math.max(140, viewportHeight - estimatedHeight - 160);
    const spotHeight = rect ? Math.min(rect.height, maxSpotHeight) : 0;

    let cardTop;
    let cardLeft;
    let placement = "center";
    let arrowOffset = 0;

    if (rect) {
        const spotTop = rect.top - pad;
        const spotBottom = rect.top + spotHeight + pad;
        const spotLeft = rect.left - pad;
        const spotRight = rect.left + rect.width + pad;
        const spaceBelow = viewportHeight - spotBottom - 14;
        const spaceAbove = spotTop - 14;
        const spaceLeft = spotLeft - 14;
        const spaceRight = viewportWidth - spotRight - 14;
        const centeredLeft = Math.min(
            Math.max(12, rect.left + rect.width / 2 - cardWidth / 2),
            viewportWidth - cardWidth - 12
        );
        const centeredTop = Math.min(
            Math.max(12, rect.top + spotHeight / 2 - estimatedHeight / 2),
            Math.max(12, viewportHeight - estimatedHeight - 14)
        );

        if (rect.inSidebar && (spaceLeft >= cardWidth + 12 || spaceRight >= cardWidth + 12)) {
            placement = spaceLeft >= spaceRight ? "left" : "right";
        } else if (spaceBelow >= estimatedHeight) placement = "below";
        else if (spaceAbove >= estimatedHeight) placement = "above";
        else if (spaceLeft >= cardWidth) placement = "left";
        else if (spaceRight >= cardWidth) placement = "right";
        else placement = spaceBelow >= spaceAbove ? "below" : "above";

        if (placement === "below" || placement === "above") {
            cardTop = placement === "below"
                ? Math.min(spotBottom + gap, Math.max(12, viewportHeight - estimatedHeight - 14))
                : Math.max(12, spotTop - gap - estimatedHeight);
            cardLeft = centeredLeft;
            arrowOffset = Math.min(Math.max(rect.left + rect.width / 2 - cardLeft, 26), cardWidth - 26);
        } else {
            cardLeft = placement === "left"
                ? Math.max(12, spotLeft - gap - cardWidth)
                : Math.min(spotRight + gap, viewportWidth - cardWidth - 12);
            cardTop = centeredTop;
            arrowOffset = Math.min(
                Math.max(rect.top + spotHeight / 2 - cardTop, 22),
                Math.max(22, estimatedHeight - 22)
            );
        }
    } else {
        cardLeft = Math.max(12, (viewportWidth - cardWidth) / 2);
        cardTop = Math.max(12, (viewportHeight - estimatedHeight) / 2);
    }

    const arrowSide = { below: "top", above: "bottom", left: "right", right: "left" }[placement];
    const arrowStyle = placement === "left" || placement === "right"
        ? { top: arrowOffset }
        : { left: arrowOffset };

    const panels = rect
        ? [
            { top: 0, left: 0, right: 0, height: Math.max(0, rect.top - pad) },
            { top: rect.top + spotHeight + pad, left: 0, right: 0, bottom: 0 },
            {
                top: rect.top - pad,
                height: spotHeight + pad * 2,
                left: 0,
                width: Math.max(0, rect.left - pad),
            },
            {
                top: rect.top - pad,
                height: spotHeight + pad * 2,
                left: rect.left + rect.width + pad,
                right: 0,
            },
        ]
        : [{ top: 0, left: 0, right: 0, bottom: 0 }];

    return (
        <div
            className="aq-tour-root"
            role="dialog"
            aria-modal="true"
            aria-label={ui.dialog}
            dir={lang === "ar" ? "rtl" : "ltr"}
        >
            {panels.map((style, panelIndex) => (
                <div className="aq-tour-panel" key={panelIndex} style={style} />
            ))}

            {rect && (
                <div
                    className="aq-tour-spot"
                    style={{
                        top: rect.top - pad,
                        left: rect.left - pad,
                        width: rect.width + pad * 2,
                        height: spotHeight + pad * 2,
                    }}
                />
            )}

            <div
                className="aq-tour-card"
                ref={cardRef}
                style={{ top: cardTop, left: cardLeft, width: cardWidth }}
            >
                {arrowSide && (
                    <span
                        className={`aq-tour-arrow aq-tour-arrow-${arrowSide}`}
                        style={arrowStyle}
                    />
                )}

                <div className="aq-tour-card-scroll">
                    <div className="aq-tour-head">
                        <span className="aq-tour-part">{ui.partOf(partIndex, partOrder.length)}</span>
                        <span className="aq-tour-part-name">{ui.parts[step.part]}</span>
                        <span className="aq-tour-count">{ui.stepOf(safeIndex + 1, total)}</span>
                    </div>

                    <h3 className="aq-tour-title">{copy.title}</h3>
                    <p className="aq-tour-body">{copy.body}</p>

                    <div className="aq-tour-dots" aria-hidden="true">
                        {partOrder.map((part, dotIndex) => (
                            <span
                                key={part}
                                className={`aq-tour-dot ${dotIndex === partIndex - 1 ? "is-active" : ""} ${dotIndex < partIndex - 1 ? "is-done" : ""} ${expandedParts.includes(part) ? "is-expanded" : ""}`}
                            />
                        ))}
                    </div>

                    <div
                        className="aq-tour-progress"
                        role="progressbar"
                        aria-label={ui.progressLabel}
                        aria-valuemin={1}
                        aria-valuemax={total}
                        aria-valuenow={safeIndex + 1}
                    >
                        <span style={{ width: `${((safeIndex + 1) / total) * 100}%` }} />
                    </div>

                    {canExpand && (
                        <button type="button" className="aq-tour-expand" onClick={expandPart}>
                            <span className="aq-tour-expand-icon" aria-hidden="true">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 5v14M5 12h14" />
                                </svg>
                            </span>
                            <span className="aq-tour-expand-copy">
                                <strong>{ui.expand}</strong>
                                <small>{ui.expandSub}</small>
                            </span>
                        </button>
                    )}

                    <div className="aq-tour-actions">
                        <button type="button" className="aq-tour-button aq-tour-skip" onClick={skipPart}>
                            {ui.skip}
                        </button>
                        <div className="aq-tour-nav-buttons">
                            <button
                                type="button"
                                className="aq-tour-button aq-tour-back"
                                onClick={goBack}
                                disabled={safeIndex === 0}
                            >
                                {ui.back}
                            </button>
                            <button type="button" className="aq-tour-button aq-tour-next" onClick={goNext}>
                                {safeIndex === total - 1 ? ui.finish : ui.next}
                            </button>
                        </div>
                    </div>

                    {safeIndex === total - 1 && (
                        <button type="button" className="aq-tour-restart" onClick={restart}>
                            {ui.restart}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

// ===== بوستات التسويق: تحويل بين صف Supabase وكائن الواجهة =====
// الإعلان اللي اتشال من كل المنصات اللي كان منشور عليها: مبيظهرش في ليستة الإعلانات المجهزة
const isRemovedCampaign = (campaign) => {
    if (!campaign) return false;
    const published = Boolean(campaign.postId) || Boolean(campaign.instagramMediaId);
    if (!published) return false;
    const facebookLive = Boolean(campaign.postId) && !campaign.facebookRemovedAt && campaign.status !== "removed";
    const instagramLive = Boolean(campaign.instagramMediaId) && !campaign.instagramRemovedAt;
    return !facebookLive && !instagramLive;
};

// علامة «اتشاف» للإعلانات اللي اتشالت من فيسبوك، محفوظة على المتصفح لكل حساب
const REMOVED_ADS_SEEN_STORAGE = "aqary_removed_ads_seen";

function readSeenRemovedAds(ownerId) {
    if (!ownerId) return [];
    try {
        const raw = localStorage.getItem(`${REMOVED_ADS_SEEN_STORAGE}_${ownerId}`);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.map((id) => String(id)) : [];
    } catch (error) {
        console.error("Could not read the seen removed ads:", error);
        return [];
    }
}

function writeSeenRemovedAds(ownerId, ids) {
    if (!ownerId) return;
    try {
        const unique = [...new Set((ids || []).map((id) => String(id)))];
        localStorage.setItem(`${REMOVED_ADS_SEEN_STORAGE}_${ownerId}`, JSON.stringify(unique));
    } catch (error) {
        console.error("Could not save the seen removed ads:", error);
    }
}

const postRowToCampaign = (row) => ({
    id: row.id,
    propertyId: row.property_id || null,
    propertyTitle: row.property_title || "",
    propertyArea: row.property_area || "",
    platforms: Array.isArray(row.platforms) ? row.platforms : [],
    selectedPages: row.selected_pages && typeof row.selected_pages === "object" ? row.selected_pages : {},
    postType: row.post_type || "organic",
    publishMode: row.publish_mode || "now",
    scheduleAt: row.scheduled_at ? new Date(row.scheduled_at).getTime() : null,
    caption: row.caption || "",
    status: row.status || "draft",
    monitoringStatus: row.monitoring_status || "waiting",
    permalink: row.permalink || null,
    postId: row.external_post_id || null,
    facebookRemovedAt: row.removed_at || null,
    instagramMediaId: row.instagram_media_id || null,
    instagramPermalink: row.instagram_permalink || null,
    instagramRemovedAt: row.instagram_removed_at || null,
    pageName: row.page_name || "",
    publishedAt: row.published_at ? new Date(row.published_at).getTime() : null,
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : Date.now(),
    budget: null,
    duration: null,
});

const campaignToPostRow = (campaign, ownerId) => ({
    owner_id: ownerId,
    property_id: campaign.propertyId || null,
    property_title: campaign.propertyTitle || null,
    property_area: campaign.propertyArea || null,
    caption: campaign.caption || null,
    platforms: Array.isArray(campaign.platforms) ? campaign.platforms : [],
    selected_pages: campaign.selectedPages || {},
    post_type: campaign.postType || "organic",
    publish_mode: campaign.publishMode || "now",
    status: campaign.status || "draft",
    scheduled_at: campaign.scheduleAt ? new Date(campaign.scheduleAt).toISOString() : null,
    published_at: campaign.publishedAt ? new Date(campaign.publishedAt).toISOString() : null,
    permalink: campaign.permalink || null,
    external_post_id: campaign.postId || null,
    removed_at: campaign.facebookRemovedAt || null,
    instagram_media_id: campaign.instagramMediaId || null,
    instagram_permalink: campaign.instagramPermalink || null,
    instagram_removed_at: campaign.instagramRemovedAt || null,
    page_name: campaign.pageName || null,
    monitoring_status: campaign.monitoringStatus || "waiting",
    updated_at: new Date().toISOString(),
});

// البوستات القديمة اللي كانت بتتحفظ في المتصفح id بتاعها رقم، والجديدة uuid من السيرفر
const isServerPostId = (id) => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(id);

// الصفحة اللي اتشالت من «ربط الحسابات»: بوستاتها وتعليقاتها ميتعرضوش.
// لو الحسابات المربوطة لسه ما وصلتش (null) منفلترش حاجة خالص.
function buildPageScope(accountRows) {
    if (!Array.isArray(accountRows)) {
        return { ready: false, accountLinked: () => true, pageLinked: () => true };
    }

    const ids = new Set();
    const names = new Set();

    accountRows.forEach((row) => {
        if (!row) return;
        if (row.id) ids.add(String(row.id));
        if (row.external_id) ids.add(String(row.external_id));
        const name = String(row.name || "").trim().toLowerCase();
        if (name) names.add(name);
    });

    return {
        ready: true,
        // صف مربوط بصفحة معينة (account_id) لازم تكون الصفحة لسه مربوطة
        accountLinked: (accountId) => (!accountId ? true : ids.has(String(accountId))),
        // بوست منشور على صفحة اسمها مش موجود في الحسابات المربوطة = الصفحة اتفصلت
        pageLinked: (pageName) => {
            const clean = String(pageName || "").trim().toLowerCase();
            if (!clean) return true;
            return names.has(clean);
        },
    };
}

function PasswordRecoveryScreen({ lang, onDone, onCancel = null, initialError = "" }) {
    const ar = lang === "ar";
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState(initialError);

    const handleSave = async () => {
        setFailure("");

        if (newPassword.length < 6) {
            setFailure(ar ? "كلمة المرور الجديدة لازم ٦ حروف على الأقل." : "The new password needs at least 6 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setFailure(ar ? "الكلمتين مش زي بعض." : "The two passwords do not match.");
            return;
        }

        setBusy(true);
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        setBusy(false);

        if (error) {
            console.error("Could not set the new password:", error);
            setFailure(ar ? "مش قادرين نحفظ كلمة المرور. جرّب تاني." : "We could not save the password. Try again.");
            return;
        }

        onDone();
    };

    return (
        <div className="account-link-scrim" style={{ position: "fixed", inset: 0 }} role="presentation">
            <div className="account-link-dialog is-recovery" role="dialog" aria-modal="true" aria-labelledby="recovery-title">
                <div className="account-link-dialog-head">
                    <span className="account-row-icon"><Icon name="shield" size={19} /></span>
                    <div>
                        <h2 id="recovery-title">{ar ? "اختار كلمة مرور جديدة" : "Choose a new password"}</h2>
                        <small>{ar ? "آخر خطوة وترجع لحسابك." : "One last step and you are back in."}</small>
                    </div>
                </div>

                <label className="account-field">
                    <span>{ar ? "كلمة المرور الجديدة" : "New password"}</span>
                    <div className="account-input">
                        <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" disabled={busy} />
                    </div>
                </label>
                <label className="account-field">
                    <span>{ar ? "أكد كلمة المرور الجديدة" : "Confirm new password"}</span>
                    <div className="account-input">
                        <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" disabled={busy} />
                    </div>
                </label>

                {failure && <p className="account-link-dialog-body account-link-dialog-error">{failure}</p>}

                <div className="account-link-dialog-actions">
                    {onCancel && (
                        <button type="button" className="account-link-dialog-ghost" disabled={busy} onClick={onCancel}>
                            {ar ? "مش دلوقتي" : "Not now"}
                        </button>
                    )}
                    <button type="button" className="account-link-dialog-primary" disabled={busy} onClick={handleSave}>
                        {busy ? (ar ? "بنجهز..." : "Working...") : (ar ? "احفظ وكمّل" : "Save and continue")}
                    </button>
                </div>
            </div>
        </div>
    );
}

// الوضع الليلي/النهاري بيتحفظ في المتصفح، عشان ميرجعش فاتح بعد أي ريفريش
const THEME_STORAGE_KEY = "aqarly_theme";

function readSavedTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
    } catch (error) {
        console.error("Could not load the theme:", error);
    }
    return "dark";
}

function App() {
    // 1. Basic application states
    const [theme, setTheme] = useState(readSavedTheme);
    const [lang, setLang] = useState("ar");
    // القسم المفتوح بيتفضل زي ما هو بعد الريفريش (مش يرجع للداشبورد كل مرة)
    const [active, setActive] = useState(() => {
        if (META_LINK_RESULT) return "account";
        try {
            const savedSection = localStorage.getItem("aqarly_active_section");
            const savedProperty = localStorage.getItem("aqarly_selected_property");
            if (savedSection === "property-details" && savedProperty) return "property-details";
            if (savedSection && ["dashboard", "properties", "marketing", "account", "all-interactions", "all-clients"].includes(savedSection)) return savedSection;
        } catch (error) {
            console.error("Could not load the active section:", error);
        }
        return "dashboard";
    });
    // قسم العقارات بيفتح على القائمة (عقاراته هو) إلا لو الطلب كان "إضافة عقار"
    const [propertiesTab, setPropertiesTab] = useState(() => {
        try {
            const savedTab = localStorage.getItem("aqarly_properties_tab");
            if (savedTab === "add" || savedTab === "list") return savedTab;
        } catch (error) {
            console.error("Could not load the properties tab:", error);
        }
        return "list";
    });
    const openProperties = (tab = "list") => {
        if (tab !== "add") setEditingPropertyId(null);
        setPropertiesTab(tab === "add" ? "add" : "list");
        setActive("properties");
    };

    // زرار «كل التفاعلات» / «عرض كل العملاء» بيفتح صفحة كاملة، والرجوع بيرجعك لنفس المكان
    const [allPageReturn, setAllPageReturn] = useState("dashboard");
    const openAllPage = (page) => {
        setAllPageReturn(active === "property-details" ? "property-details" : "dashboard");
        setActive(page);
    };

    // كارت «البوستات المنشورة» بيفتح التسويق على سكشن الإعلانات
    const [marketingSection, setMarketingSection] = useState("");
    const openMarketingCampaigns = () => {
        setMarketingSection("campaigns");
        setActive("marketing");
    };

    // Guided tour (first login only)
    const [tourOpen, setTourOpen] = useState(false);

    const [mobileOpen, setMobileOpen] = useState(false);

    // 2. Properties: from the Supabase table when the two constants at the
    // top of this file are filled in, otherwise from browser storage as before.
    const [properties, setProperties] = useState(() => {
        if (SUPABASE_READY) return [];

        try {
            const savedProperties = localStorage.getItem("aqarly_properties");

            if (!savedProperties) return [];

            const parsedProperties = JSON.parse(savedProperties);

            return Array.isArray(parsedProperties)
                ? parsedProperties
                : [];
        } catch (error) {
            console.error("Could not load saved properties:", error);
            return [];
        }
    });

    // حالة قائمة العقارات جاية من السيرفر
    const [propertiesLoading, setPropertiesLoading] = useState(SUPABASE_READY);

    // شاشة اللوجو بتفضل ظاهرة لحد ما بيانات الحساب تتحمل أول مرة، عشان الصفحة متظهرش فاضية وتترعش
    const [workspaceReady, setWorkspaceReady] = useState(!SUPABASE_READY);
    const [propertiesError, setPropertiesError] = useState(false);
    const [propertiesReloadKey, setPropertiesReloadKey] = useState(0);

    // بيانات الداشبورد: كلها من جداول Supabase (بتفضل صفر لو الحساب جديد)
    const [clients, setClients] = useState([]);

    // ترتيب العملاء بدرجة الاهتمام (view على السيرفر)
    const [interestRows, setInterestRows] = useState(null);

    // صفحة فيسبوك المربوطة فعلاً (صف في linked_accounts، مش بيانات تجريبية)
    const [facebookPage, setFacebookPage] = useState(null);
    // الصف اللي فيه حساب إنستجرام مربوط (بييجي مع صف الصفحة في linked_accounts)
    const [instagramAccountRow, setInstagramAccountRow] = useState(null);
    // كل الحسابات المربوطة (مش الصفحة بس): منها بنعرف الصفحات اللي لسه مربوطة
    const [linkedAccountRows, setLinkedAccountRows] = useState([]);
    const [linkedAccountsLoaded, setLinkedAccountsLoaded] = useState(false);

    // نعيد قراءة الصفحة المربوطة، عشان شاشة التسويق تتحدث فورًا بعد ربط أو فصل
    const refreshFacebookPage = async () => {
        if (!SUPABASE_READY || !supabase) {
            setFacebookPage(null);
            setInstagramAccountRow(null);
            return;
        }
        const { data: authData } = await supabase.auth.getSession();
        const ownerUserId = authData && authData.session && authData.session.user ? authData.session.user.id : "";
        if (!ownerUserId) {
            setFacebookPage(null);
            setInstagramAccountRow(null);
            return;
        }
        const { data, error } = await supabase
            .from("linked_accounts")
            .select("id, platform, external_id, name, handle, status, instagram_business_account_id, instagram_username")
            .eq("owner_id", ownerUserId)
            .order("created_at", { ascending: true });
        if (error) {
            console.warn("Could not refresh the linked page:", error);
            return;
        }
        const rows = Array.isArray(data) ? data : [];
        setLinkedAccountRows(rows);
        setLinkedAccountsLoaded(true);
        setFacebookPage(rows.find((row) => row.platform === "facebook") || null);
        setInstagramAccountRow(rows.find((row) => row.instagram_business_account_id) || null);
    };

    // حساب إنستجرام المربوط: بييجي مع صف الصفحة في linked_accounts
    const instagramAccount = useMemo(() => {
        if (!instagramAccountRow || !instagramAccountRow.instagram_business_account_id) return null;
        return {
            id: instagramAccountRow.instagram_business_account_id,
            name: instagramAccountRow.instagram_username || (lang === "ar" ? "إنستجرام" : "Instagram"),
            handle: instagramAccountRow.instagram_username ? `@${instagramAccountRow.instagram_username}` : "",
        };
    }, [instagramAccountRow, lang]);

    // كارت العميل: التعليق اللي كتبه ولينكه على فيسبوك
    const [clientDetail, setClientDetail] = useState(null);
    const [interactions, setInteractions] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [campaignRows, setCampaignRows] = useState([]);
    const [socialPostRows, setSocialPostRows] = useState([]);

    const [selectedPropertyId, setSelectedPropertyId] = useState(() => {
        try {
            return localStorage.getItem("aqarly_selected_property") || null;
        } catch (error) {
            console.error("Could not load the selected property:", error);
            return null;
        }
    });
    const [editingPropertyId, setEditingPropertyId] = useState(null);

    const [campaigns, setCampaigns] = useState(() => {
        try {
            const savedCampaigns = localStorage.getItem("aqarly_campaigns");
            const parsedCampaigns = savedCampaigns ? JSON.parse(savedCampaigns) : [];
            return Array.isArray(parsedCampaigns) ? parsedCampaigns : [];
        } catch (error) {
            console.error("Could not load saved campaigns:", error);
            return [];
        }
    });

    // الصفحات اللي لسه مربوطة: البوستات والتعليقات بتاعة غيرها متتعرضش
    const pageScope = useMemo(
        () => buildPageScope(linkedAccountsLoaded ? linkedAccountRows : null),
        [linkedAccountRows, linkedAccountsLoaded],
    );
    const visibleCampaigns = useMemo(
        () => campaigns.filter((campaign) => pageScope.pageLinked(campaign.pageName)),
        [campaigns, pageScope],
    );
    const visibleCampaignRows = useMemo(
        () => campaignRows.filter((campaign) => pageScope.pageLinked(campaign.page_name)),
        [campaignRows, pageScope],
    );
    const visibleSocialPostRows = useMemo(
        () => socialPostRows.filter((post) => pageScope.accountLinked(post.account_id)),
        [socialPostRows, pageScope],
    );
    const visibleInteractions = useMemo(
        () => interactions.filter((row) => pageScope.pageLinked(row.page_name) && pageScope.accountLinked(row.account_id)),
        [interactions, pageScope],
    );

    // 3. Remember the completed welcome/login flow
    const [entryCompleted, setEntryCompleted] = useState(() => {
        try {
            return localStorage.getItem("aqarly_entry_completed") === "true";
        } catch (error) {
            console.error("Could not load entry state:", error);
            return false;
        }
    });

    // 3.1 Supabase session: بنسترجع الجلسة أول ما الصفحة تفتح، ونفضل متزامنين معاها
    const [session, setSession] = useState(null);
    // الحسابات المحفوظة على المتصفح ده، عشان نبدّل بينهم من غير خروج ودخول
    const [savedAccounts, setSavedAccounts] = useState(readSavedAccounts);
    const [authReady, setAuthReady] = useState(() => !SUPABASE_READY);
    // بنفضل على شاشة الدخول (أو شاشة تحميل صغيرة) لحد ما الـ session تتسجل فعلاً
    const [authPending, setAuthPending] = useState(false);
    // جاي من لينك «نسيت كلمة المرور»؟ نعرضله شاشة كلمة مرور جديدة الأول
    const [passwordRecovery, setPasswordRecovery] = useState(STARTED_IN_PASSWORD_RECOVERY);
    // تبديل حساب جلسته انتهت: بنفتح شاشة الدخول بنفس الإيميل ورسالة واضحة
    const [switchPrefillEmail, setSwitchPrefillEmail] = useState("");
    const [switchExpired, setSwitchExpired] = useState(false);

    // ===== جرس التنبيهات =====
    // الجرس بيعدّ اللي لسه ما اتقريش، وأول ما القايمة تتقفل بيتعلّموا مقروءين
    const [bellOpen, setBellOpen] = useState(false);
    const unreadAlerts = alerts.filter((alert) => !alert.is_read);

    const markAlertsRead = async () => {
        if (unreadAlerts.length === 0) return;
        setAlerts((current) =>
            current.map((alert) => (alert.is_read ? alert : { ...alert, is_read: true })),
        );
        const owner = session && session.user ? session.user.id : "";
        if (!SUPABASE_READY || !supabase || !owner) return;
        const { error: readError } = await supabase
            .from("alerts")
            .update({ is_read: true })
            .eq("owner_id", owner)
            .not("is_read", "is", true);
        if (readError) console.warn("Could not mark alerts as read:", readError);
    };

    const closeBell = () => {
        setBellOpen(false);
        markAlertsRead();
    };

    const toggleBell = () => {
        if (bellOpen) {
            closeBell();
            return;
        }
        setBellOpen(true);
    };

    // بعد ما يحفظ كلمة المرور بنشيل التوكن من اللينك عشان الريفريش مايفتحهاش تاني
    const finishPasswordRecovery = () => {
        setPasswordRecovery(false);
        if (typeof window !== "undefined" && window.location.hash) {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
    };

    useEffect(() => {
        if (!SUPABASE_READY || !supabase) {
            // authReady already starts as true when SUPABASE_READY is false (see useState initialiser)
            return undefined;
        }

        let alive = true;

        supabase.auth
            .getSession()
            .then(({ data }) => {
                if (!alive) return;
                const restoredSession = data ? data.session : null;
                setSession(restoredSession || null);
                setEntryCompleted(Boolean(restoredSession));
                setAuthReady(true);
            })
            .catch((error) => {
                console.error("Could not restore the session:", error);
                if (!alive) return;
                setSession(null);
                setEntryCompleted(false);
                setAuthReady(true);
            });

        const { data: authListener } = supabase.auth.onAuthStateChange(
            (_event, nextSession) => {
                if (_event === "PASSWORD_RECOVERY") setPasswordRecovery(true);
                setSession(nextSession || null);
                // الخروج بس هو اللي بيرجعنا لشاشة الدخول؛ الدخول نفسه بيكمله onFinish
                if (!nextSession) setEntryCompleted(false);
            }
        );

        return () => {
            alive = false;
            if (authListener && authListener.subscription) {
                authListener.subscription.unsubscribe();
            }
        };
    }, []);

    // 3.2 مفيش لاندرج بتلمح في النص: بنستنى الـ session تتسجل وبعدين نفتح الداشبورد
    useEffect(() => {
        if (!authPending) return undefined;

        if (!SUPABASE_READY) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- entry flow must close itself when Supabase is not configured
            setAuthPending(false);
            setEntryCompleted(true);
            return undefined;
        }

        if (session) {
            setAuthPending(false);
            setEntryCompleted(true);
            return undefined;
        }

        // شبكة أمان: لو حدث الدخول اتأخر، منسيبش الشاشة معلقة
        const timer = setTimeout(() => {
            setAuthPending(false);
            setEntryCompleted(true);
        }, 6000);

        return () => clearTimeout(timer);
    }, [authPending, session]);

    // Broker profile: الاسم والإيميل من جدول profiles، والتليفون والمكتب من نفس الجدول
    const [profile, setProfile] = useState(loadProfile);

    // بنحفظ جلسة الحساب الحالي كل ما تتغير، عشان يفضل في الليستة (من غير setState جوه effect)
    useEffect(() => {
        if (!session || !session.user) return;
        const entry = accountEntryFromSession(session);
        if (entry) saveAccountEntry(entry);
    }, [session]);

    // وبنحدّث الاسم والصورة بتاعته في الليستة بعد ما بيانات الحساب تتحمل
    useEffect(() => {
        if (!session || !session.user) return;
        const name = profile.name || profile.email || "";
        const avatar = profile.avatarUrl || "";
        if (!name && !avatar) return;
        const entry = accountEntryFromSession(session, { name, avatar });
        if (entry) saveAccountEntry(entry);
    }, [session, profile.name, profile.avatarUrl, profile.email]);

    // سهم الرجوع في المتصفح: بنسجّل الشاشات في الهيستوري عشان يرجعك جوه التطبيق مش يطلعك بره
    const historyReadyRef = useRef(false);
    useEffect(() => {
        if (typeof window === "undefined" || !window.history) return;
        const state = { aqary: active };
        if (!historyReadyRef.current) {
            window.history.replaceState(state, "");
            historyReadyRef.current = true;
            return;
        }
        if (window.history.state && window.history.state.aqary === active) return;
        window.history.pushState(state, "");
    }, [active]);

    useEffect(() => {
        if (typeof window === "undefined") return undefined;
        const handlePopState = (event) => {
            const target = event.state && event.state.aqary ? event.state.aqary : "dashboard";
            setActive(target);
            setMobileOpen(false);
        };
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    // بنقرا الليستة من المتصفح من جديد لما نفتح القايمة (بعد تسجيل دخول أو إضافة حساب)
    const refreshSavedAccounts = () => setSavedAccounts(readSavedAccounts());

    // جلسة حساب محفوظ بقت قديمة: بنشيلها من الليستة، وبنفتح شاشة الدخول
    // بنفس الإيميل مع رسالة «انتهت الجلسة» بدل ما نرميه على شاشة فاضية
    const handleStaleSwitch = async (account) => {
        setSavedAccounts(removeAccountEntry(account && account.id));
        setSwitchPrefillEmail((account && account.email) || "");
        setSwitchExpired(true);
        setAuthPending(false);
        setMobileOpen(false);
        setSession(null);
        setEntryCompleted(false);
        if (supabase) {
            try {
                await supabase.auth.signOut({ scope: "local" });
            } catch (error) {
                console.error("Could not close the local session:", error);
            }
        }
    };

    // تبديل الحساب: بنسجّل جلسة الحساب التاني وبنعيد تحميل الصفحة على مساحته
    const switchAccount = async (account) => {
        if (!supabase || !account || !account.id) return;

        // التوكن بيتجدد مع الوقت، فبنقرا أحدث نسخة محفوظة في المتصفح
        // مش النسخة اللي كانت معروضة على الشاشة وقت ما الليستة اتفتحت
        const fresh = readSavedAccounts().find((item) => item.id === account.id) || account;
        const freshSession = fresh && fresh.session ? fresh.session : null;

        if (!freshSession || !freshSession.access_token || !freshSession.refresh_token) {
            await handleStaleSwitch(fresh || account);
            return;
        }

        setAuthPending(true);
        try {
            const { data, error } = await supabase.auth.setSession({
                access_token: freshSession.access_token,
                refresh_token: freshSession.refresh_token,
            });
            if (error) throw error;
            if (!data || !data.session) throw new Error("no_session_after_switch");

            // نتأكد إن الجلسة شغالة فعلاً قبل ما نعيد تحميل الصفحة
            const { data: userData, error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;
            if (!userData || !userData.user || userData.user.id !== account.id) throw new Error("session_not_ready");

            setSwitchExpired(false);
            setSwitchPrefillEmail("");
            if (typeof window !== "undefined") window.location.reload();
        } catch (error) {
            console.warn("Could not switch the account:", error);
            await handleStaleSwitch(fresh);
        }
    };

    // إضافة حساب: بنقفل الجلسة على المتصفح بس (من غير ما نلغيها على السيرفر) ونروح لشاشة الدخول
    const addAccount = async () => {
        if (supabase) {
            try {
                await supabase.auth.signOut({ scope: "local" });
            } catch (error) {
                console.error("Could not close the local session:", error);
            }
        }
        setSession(null);
        setEntryCompleted(false);
        setActive("dashboard");
        setMobileOpen(false);
    };

    useEffect(() => {
        if (!SUPABASE_READY || !supabase || !session) return undefined;

        let alive = true;

        const loadBrokerProfile = async () => {
            const { data, error } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", session.user.id)
                .maybeSingle();

            if (!alive) return;

            if (error) {
                console.error("Could not load the profile:", error);
                return;
            }

            if (!data) return;

            setProfile((current) => {
                const next = {
                    ...current,
                    name: data.full_name || current.name,
                    phone: data.phone || "",
                    email: session.user.email || current.email,
                    office: data.company || "",
                    avatarUrl: data.avatar_url || "",
                };
                cacheProfile(next);
                return next;
            });
        };

        loadBrokerProfile().catch((error) => console.error("Could not load the profile:", error));

        return () => {
            alive = false;
        };
    }, [session]);

    const handleSaveProfile = (nextProfile) => {
        setProfile(nextProfile);
        cacheProfile(nextProfile);

        if (!SUPABASE_READY || !supabase || !session) return;

        supabase
            .from("profiles")
            .upsert({
                id: session.user.id,
                full_name: (nextProfile.name || "").trim() || null,
                phone: nextProfile.phone || null,
                company: nextProfile.office || null,
                language: lang,
            })
            .then(({ error }) => {
                if (error) console.error("Could not save the profile:", error);
            });
    };

    // 3.8 تغيير صورة الحساب
    const handleChangeAvatar = async (blob) => {
        if (!SUPABASE_READY || !supabase || !session) return { ok: false };
        if (!blob) return { ok: false };

        const url = await uploadAvatar(session.user.id, blob, profile.avatarUrl);
        if (!url) return { ok: false };

        const { error } = await supabase
            .from("profiles")
            .upsert({ id: session.user.id, avatar_url: url }, { onConflict: "id" });

        if (error) {
            console.error("Could not save the avatar on the profile:", error);
            return { ok: false };
        }

        setProfile((current) => {
            const next = { ...current, avatarUrl: url };
            cacheProfile(next);
            return next;
        });
        return { ok: true };
    };

    // 3.9 تغيير كلمة المرور: نتأكد من القديمة الأول، بعدين نحدّث
    const handleChangePassword = async ({ currentPassword, newPassword }) => {
        if (!SUPABASE_READY || !supabase || !session) return { ok: false, error: "unavailable" };

        const email = session.user?.email;
        if (email) {
            const { error: verifyError } = await supabase.auth.signInWithPassword({ email, password: currentPassword });
            if (verifyError) return { ok: false, error: "wrong-password" };
        }

        const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
        if (updateError) {
            console.error("Could not change the password:", updateError);
            return { ok: false, error: "failed" };
        }

        return { ok: true };
    };

    // 4. Account type: single broker only for now.
    // (Company/team flow comes later: restore the solo/company choice in EntryFlow
    // and make this a useState saved in localStorage "aqarly_account_type".)
    const accountType = "solo";

    // 5. Save properties automatically (browser storage only when Supabase is off)
    useEffect(() => {
        if (SUPABASE_READY) return;

        try {
            const propertiesToSave = Array.isArray(properties)
                ? properties
                : [];

            localStorage.setItem(
                "aqarly_properties",
                JSON.stringify(propertiesToSave)
            );
        } catch (error) {
            console.error("Could not save properties:", error);
        }
    }, [properties]);

    // 5.0 مزامنة دورية: كل ربع ساعة نسحب تعليقات وأرقام البوستات من فيسبوك
    useEffect(() => {
        if (!SUPABASE_READY || !supabase || !session) return undefined;

        let stopped = false;

        const syncOnce = async () => {
            try {
                const { error: syncError } = await supabase.functions.invoke("meta-sync", { body: {} });
                if (syncError) {
                    console.warn("Could not sync with Facebook:", syncError);
                    return;
                }
                if (stopped) return;
                // v82: بعد المزامنة بنعيد نقرا الشاشة، عشان البوستات والتعليقات الجديدة
                // تظهر من غير ما المستخدم يعمل ريفريش بنفسه
                setPropertiesReloadKey((current) => current + 1);
                const { data } = await supabase
                    .from("alerts")
                    .select("*")
                    .eq("owner_id", session.user.id)
                    .order("created_at", { ascending: false })
                    .limit(30);
                if (Array.isArray(data)) setAlerts(data);
            } catch (error) {
                console.warn("Facebook sync failed:", error);
            }
        };

        // أول مزامنة بتحصل على طول أول ما تفتح، وبعدها كل ربع ساعة
        syncOnce();
        const timer = setInterval(syncOnce, 15 * 60 * 1000);

        return () => {
            stopped = true;
            clearInterval(timer);
        };
    }, [session]);

    // 5.1 اقرأ كل بيانات البروكر من Supabase (الـ RLS بيرجّع صفوف صاحب الحساب بس)
    useEffect(() => {
        if (!SUPABASE_READY || !supabase) return undefined;

        if (!session) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- reset is intentional: no session means no workspace data
            setProperties([]);
            setClients([]);
            setInterestRows(null);
            setFacebookPage(null);
            setInstagramAccountRow(null);
            setLinkedAccountRows([]);
            setLinkedAccountsLoaded(false);
            setInteractions([]);
            setAlerts([]);
            setCampaignRows([]);
            setSocialPostRows([]);
            setPropertiesLoading(false);
            setPropertiesError(false);
            setWorkspaceReady(true);
            return undefined;
        }

        let alive = true;

        const loadWorkspace = async () => {
            setPropertiesLoading(true);
            setPropertiesError(false);

            // كل قراءة مربوطة بصاحب الحساب: نفس اللي سياسات الـ RLS بتفرضه، بس صريح في الكود
            const ownerUserId = session.user.id;

            const [propertiesResult, clientsResult, interactionsResult, alertsResult, campaignsResult, interestResult, accountsResult, mediaResult] =
                await Promise.all([
                    supabase.from("properties").select("*").eq("owner_id", ownerUserId).order("created_at", { ascending: false }),
                    supabase.from("clients").select("*").eq("owner_id", ownerUserId).order("created_at", { ascending: false }),
                    supabase.from("interactions").select("*").eq("owner_id", ownerUserId).order("happened_at", { ascending: false }).limit(100),
                    supabase.from("alerts").select("*").eq("owner_id", ownerUserId).order("created_at", { ascending: false }).limit(30),
                    supabase.from("campaigns").select("*").eq("owner_id", ownerUserId).order("created_at", { ascending: false }),
                    supabase.from("client_interest").select("*").eq("owner_id", ownerUserId).order("score", { ascending: false }).limit(50),
                    supabase.from("linked_accounts").select("id, platform, external_id, name, handle, status, instagram_business_account_id, instagram_username").eq("owner_id", ownerUserId).order("created_at", { ascending: true }),
                    supabase.from("property_media").select("id, property_id, path, kind, position").eq("owner_id", ownerUserId).order("position", { ascending: true }),
                ]);

            if (!alive) return;

            // بوستات التسويق بقت على السيرفر بدل المتصفح
            const postsResult = await supabase.from("posts").select("*").eq("owner_id", ownerUserId).order("created_at", { ascending: false });
            if (!alive) return;
            if (postsResult.error) {
                console.error("Could not load the posts:", postsResult.error);
            } else {
                setCampaigns((Array.isArray(postsResult.data) ? postsResult.data : []).map(postRowToCampaign));
            }

            // بوستات فيسبوك وإنستجرام وأرقامها: كارت أداء البوستات بيقرأ من هنا
            const socialPostsResult = await supabase
                .from("social_posts")
                .select("*")
                .eq("owner_id", ownerUserId)
                .order("posted_at", { ascending: false })
                .limit(50);
            if (!alive) return;
            if (socialPostsResult.error) console.warn("Could not load the social posts:", socialPostsResult.error);
            setSocialPostRows(Array.isArray(socialPostsResult.data) ? socialPostsResult.data : []);

            if (propertiesResult.error) {
                console.error("Could not load properties:", propertiesResult.error);
                setProperties([]);
                setPropertiesError(true);
            } else {
                const rows = Array.isArray(propertiesResult.data) ? propertiesResult.data : [];

                // صور العقارات بقت على السيرفر: بنجيب صفوفها، وبنوقّع لينك مؤقت للعرض
                const mediaRows = Array.isArray(mediaResult && mediaResult.data) ? mediaResult.data : [];
                const mediaByProperty = new Map();
                mediaRows.forEach((row) => {
                    const key = String(row.property_id);
                    if (!mediaByProperty.has(key)) mediaByProperty.set(key, []);
                    mediaByProperty.get(key).push(row);
                });

                // الصور والفيديو في بكتين مختلفين، فكل واحد بيتوقّع لوحده
                let signedByPath = new Map();
                if (mediaRows.length) {
                    const signGroup = async (bucket, rows) => {
                        if (!rows.length) return [];
                        const { data: signedRows, error: signError } = await supabase
                            .storage
                            .from(bucket)
                            .createSignedUrls(rows.map((row) => row.path), 3600);
                        if (signError) console.error("Could not sign the media links:", signError);
                        return Array.isArray(signedRows) ? signedRows : [];
                    };

                    const [signedImages, signedVideos] = await Promise.all([
                        signGroup(PROPERTY_MEDIA_BUCKET, mediaRows.filter((row) => row.kind !== "video")),
                        signGroup(PROPERTY_VIDEO_BUCKET, mediaRows.filter((row) => row.kind === "video")),
                    ]);

                    signedByPath = new Map(
                        [...signedImages, ...signedVideos]
                            .filter((row) => row && row.path && row.signedUrl)
                            .map((row) => [row.path, row.signedUrl])
                    );
                }

                setProperties(rows.map((row) => {
                    const property = mapPropertyRow(row);
                    if (!property) return null;
                    const ownMedia = mediaByProperty.get(String(property.id)) || [];
                    const firstImage = ownMedia.find((item) => item.kind !== "video");
                    property.coverPath = row.cover_path || (firstImage ? firstImage.path : (ownMedia[0] ? ownMedia[0].path : ""));
                    property.media = ownMedia.map((item, index) => ({
                        id: item.id || `stored-${index}`,
                        type: item.kind === "video" ? "video" : "image",
                        storagePath: item.path,
                        previewUrl: signedByPath.get(item.path) || "",
                    }));
                    return property;
                }).filter(Boolean));
            }

            if (clientsResult.error) console.error("Could not load clients:", clientsResult.error);
            setClients(Array.isArray(clientsResult.data) ? clientsResult.data : []);

            if (interactionsResult.error) console.error("Could not load interactions:", interactionsResult.error);
            setInteractions(Array.isArray(interactionsResult.data) ? interactionsResult.data : []);

            if (alertsResult.error) console.error("Could not load alerts:", alertsResult.error);
            setAlerts(Array.isArray(alertsResult.data) ? alertsResult.data : []);

            if (campaignsResult.error) console.error("Could not load campaigns:", campaignsResult.error);
            setCampaignRows(Array.isArray(campaignsResult.data) ? campaignsResult.data : []);

            // لو الـ view لسه مش موجود على السيرفر، بنسيب الترتيب null بدل ما نعرض أرقام مزيفة
            if (interestResult.error) {
                console.warn("Could not load the customer ranking:", interestResult.error);
                setInterestRows(null);
            } else {
                setInterestRows(Array.isArray(interestResult.data) ? interestResult.data : []);
            }

            // مفيش صفحة مربوطة = النشر الحقيقي مقفول، وبنقولها صريحة في الشاشة
            if (accountsResult.error) {
                console.warn("Could not load linked accounts:", accountsResult.error);
                setFacebookPage(null);
                setInstagramAccountRow(null);
                setLinkedAccountRows([]);
                setLinkedAccountsLoaded(false);
            } else {
                const accounts = Array.isArray(accountsResult.data) ? accountsResult.data : [];
                setLinkedAccountRows(accounts);
                setLinkedAccountsLoaded(true);
                setFacebookPage(accounts.find((row) => row.platform === "facebook") || null);
                setInstagramAccountRow(accounts.find((row) => row.instagram_business_account_id) || null);
            }

            setPropertiesLoading(false);
        };

        loadWorkspace()
            .catch((error) => {
                console.error("Could not load the workspace:", error);
                if (!alive) return;
                setProperties([]);
                setPropertiesError(true);
                setPropertiesLoading(false);
            })
            .finally(() => {
                if (alive) setWorkspaceReady(true);
            });

        return () => {
            alive = false;
        };
    }, [session, propertiesReloadKey]);

    useEffect(() => {
        try {
            localStorage.setItem("aqarly_campaigns", JSON.stringify(campaigns));
        } catch (error) {
            console.error("Could not save campaigns:", error);
        }
    }, [campaigns]);

    // نفتكر تاب العقارات كمان (قائمة / إضافة)
    useEffect(() => {
        try {
            localStorage.setItem("aqarly_properties_tab", propertiesTab);
        } catch (error) {
            console.error("Could not save the properties tab:", error);
        }
    }, [propertiesTab]);

    // الوضع الليلي/النهاري بيتحفظ كل ما يتغير، فميرجعش فاتح بعد الريفريش
    useEffect(() => {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch (error) {
            console.error("Could not save the theme:", error);
        }
    }, [theme]);

    // نفتكر القسم اللي هو واقف فيه، عشان الريفريش ميرجعوش للداشبورد
    useEffect(() => {
        try {
            localStorage.setItem("aqarly_active_section", active);
            if (active === "property-details" && selectedPropertyId) {
                localStorage.setItem("aqarly_selected_property", String(selectedPropertyId));
            }
        } catch (error) {
            console.error("Could not save the active section:", error);
        }
    }, [active, selectedPropertyId]);

    // 6. Save entry completion state
    useEffect(() => {
        try {
            localStorage.setItem(
                "aqarly_entry_completed",
                String(entryCompleted)
            );
        } catch (error) {
            console.error("Could not save entry state:", error);
        }
    }, [entryCompleted]);

    // 7. Start the guided tour once, after the first login
    useEffect(() => {
        if (!entryCompleted) return undefined;

        let tourDone = false;
        try {
            tourDone = localStorage.getItem(TOUR_STORAGE_KEY) === "true";
        } catch (error) {
            console.error("Could not read tour state:", error);
        }
        // ?tour=1 forces the tour open even after it was completed.
        let forced = false;
        try {
            forced = new URLSearchParams(window.location.search).get("tour") === "1";
        } catch (error) {
            console.error("Could not read the tour query flag:", error);
        }
        if (tourDone && !forced) return undefined;

        const timer = setTimeout(() => setTourOpen(true), 700);
        return () => clearTimeout(timer);
    }, [entryCompleted]);

    const handleCloseTour = () => {
        setTourOpen(false);
        try {
            localStorage.setItem(TOUR_STORAGE_KEY, "true");
        } catch (error) {
            console.error("Could not save tour state:", error);
        }
    };

    // 8. Get the current language and account role
    const t = {
        ...messages[lang],
        profileName: profile.name || (profile.email ? profile.email.split("@")[0] : "") || (lang === "ar" ? "حسابي" : "My account"),
        profileInitials: getInitials(profile.name || "", "A"),
        profileAvatar: profile.avatarUrl || "",
        profileRole:
            accountType === "company"
                ? messages[lang].profileRole
                : lang === "ar"
                    ? "وسيط عقاري مستقل"
                    : "Independent Broker",
    };


    // 9. Add a new property (insert في Supabase، أو محلياً لو Supabase مش متظبط)
    const handleAddProperty = async (property) => {
        if (SUPABASE_READY && supabase && session) {
            const { data, error } = await supabase
                .from("properties")
                .insert(propertyToRow(property))
                .select()
                .single();

            if (error) {
                console.error("Could not save the property:", error);
                throw error;
            }

            const savedProperty = mapPropertyRow(data);

            // الصور والفيديوهات بتترفع للتخزين بعد ما الصف ياخد id، وبعدها بنقراها من السيرفر
            const { failed } = await syncPropertyMedia(
                session.user.id,
                savedProperty.id,
                Array.isArray(property.media) ? property.media : [],
            );

            savedProperty.media = await loadPropertyMedia(session.user.id, savedProperty.id);
            const savedCover = savedProperty.media.find((item) => item.type === "image") || savedProperty.media[0];
            if (savedCover) savedProperty.coverPath = savedCover.storagePath;

            if (failed.length) savedProperty.mediaFailures = failed;

            setProperties((current) => [savedProperty, ...current]);
            setSelectedPropertyId(savedProperty.id);
            setActive("marketing");
            return savedProperty;
        }

        setProperties((current) => [property, ...current]);
        setSelectedPropertyId(property.id);
        setActive("marketing");
        return property;
    };

    const handleSaveCampaign = async (campaign) => {
        const ownerId = session?.user?.id;
        if (!SUPABASE_READY || !supabase || !ownerId) {
            setCampaigns((current) => [campaign, ...current]);
            return;
        }

        const { data, error } = await supabase
            .from("posts")
            .insert(campaignToPostRow(campaign, ownerId))
            .select("*")
            .single();

        if (error) {
            console.error("Could not save the post:", error);
            setCampaigns((current) => [campaign, ...current]);
            return;
        }

        setCampaigns((current) => [postRowToCampaign(data), ...current]);
    };

    const handleUpdateCampaign = async (updatedCampaign) => {
        const ownerId = session?.user?.id;
        const applyLocally = () => setCampaigns((current) => current.map((campaign) => String(campaign.id) === String(updatedCampaign.id) ? updatedCampaign : campaign));

        if (!SUPABASE_READY || !supabase || !ownerId || !isServerPostId(updatedCampaign.id)) {
            applyLocally();
            return;
        }

        const { data, error } = await supabase
            .from("posts")
            .update(campaignToPostRow(updatedCampaign, ownerId))
            .eq("id", updatedCampaign.id)
            .eq("owner_id", ownerId)
            .select("*")
            .single();

        if (error) {
            console.error("Could not update the post:", error);
            applyLocally();
            return;
        }

        setCampaigns((current) => current.map((campaign) => String(campaign.id) === String(updatedCampaign.id) ? postRowToCampaign(data) : campaign));
    };

    const handleDeleteCampaign = async (campaignId) => {
        const ownerUserId = session && session.user ? session.user.id : "";
        if (SUPABASE_READY && supabase && ownerUserId && isServerPostId(campaignId)) {
            const { error } = await supabase
                .from("posts")
                .delete()
                .eq("id", campaignId)
                .eq("owner_id", ownerUserId);
            if (error) console.error("Could not delete the post:", error);
        }

        setCampaigns((current) => current.filter((campaign) => String(campaign.id) !== String(campaignId)));
    };

    // 9.2 نشر بوست على صفحة فيسبوك و/أو حساب إنستجرام المربوط (من Edge Function، التوكن مش بيوصل للمتصفح)
    const handlePublishPost = async ({ property, caption, platforms }) => {
        if (!SUPABASE_READY || !supabase) {
            throw new Error(lang === "ar" ? "سوبابيز مش متظبط في الملف." : "Supabase is not configured in this file.");
        }

        const isArabic = lang === "ar";
        const selectedPlatforms = Array.isArray(platforms) && platforms.length ? platforms : ["facebook"];

        // مسارات صور العقار في Storage — الفنكشن هو اللي يوقّعها ويبعتها لفيسبوك
        const mediaPaths = getPropertyMediaItems(property)
            .filter((item) => !isVideoMedia(item))
            .map((item) => item.storagePath || "")
            .filter(Boolean)
            .slice(0, 10);

        const { data, error } = await supabase.functions.invoke("meta-publish", {
            body: {
                propertyId: property ? property.id : null,
                caption,
                mediaPaths,
                platforms: selectedPlatforms,
            },
        });

        if (error) {
            console.error("Could not reach the publish function:", error);
            throw new Error(
                isArabic
                    ? "خدمة النشر على السيرفر لسه مش متظبطة. جرب تاني بعد ما نركّبها."
                    : "The publish service is not set up on the server yet."
            );
        }

        if (data && data.ok) {
            return data;
        }

        // نشر جزئي: إنستجرام نجح وفيسبوك لأ (أو العكس) — بنرجّع النتيجة للواجهة بدل ما نرميها
        if (data && data.instagram && data.instagram.ok) {
            return data;
        }

        const code = data && data.error;
        const messages = {
            no_page_linked: isArabic ? "مفيش صفحة فيسبوك مربوطة بالحساب ده." : "No Facebook Page is linked to this account.",
            no_instagram: isArabic ? "الحساب مش مربوط بإنستجرام." : "No Instagram account is linked to this account.",
            instagram_needs_image: isArabic ? "إنستجرام محتاج صورة واحدة على الأقل." : "Instagram needs at least one image.",
            not_configured: isArabic ? "خدمة النشر لسه مش متظبطة على السيرفر (مفاتيح ميتا)." : "The publish service is not configured on the server (Meta keys).",
            token_invalid: isArabic ? "صلاحية الصفحة انتهت. اربط الصفحة تاني." : "The Page permission expired. Connect the Page again.",
            meta_error: isArabic ? "فيسبوك رفض النشر. جرّب تاني." : "Facebook refused the post. Try again.",
        };

        throw new Error(messages[code] || (isArabic ? "مش قادرين ننشر دلوقتي." : "We could not publish right now."));
    };

    // 9.3 تعديل كابشن بوست منشور على نفس البوست (مش بوست جديد) — فيسبوك بس
    const handleUpdatePost = async ({ postId, caption, platforms }) => {
        if (!SUPABASE_READY || !supabase) {
            throw new Error(lang === "ar" ? "سوبابيز مش متظبط في الملف." : "Supabase is not configured in this file.");
        }

        const isArabic = lang === "ar";
        const { data, error } = await supabase.functions.invoke("meta-publish", {
            body: { postId, caption, platforms: Array.isArray(platforms) && platforms.length ? platforms : ["facebook"] },
        });

        if (error) {
            console.error("Could not reach the update function:", error);
            throw new Error(isArabic ? "خدمة النشر على السيرفر لسه مش متظبطة." : "The publish service is not set up on the server yet.");
        }

        if (data && data.ok) return data;

        const code = data && data.error;
        const messages = {
            no_page_linked: isArabic ? "مفيش صفحة فيسبوك مربوطة بالحساب ده." : "No Facebook Page is linked to this account.",
            not_configured: isArabic ? "خدمة النشر لسه مش متظبطة على السيرفر." : "The publish service is not configured on the server.",
            token_invalid: isArabic ? "صلاحية الصفحة انتهت. اربط الصفحة تاني." : "The Page permission expired. Connect the Page again.",
            post_not_found: isArabic ? "البوست مش موجود على فيسبوك (اتحذف؟)." : "That post is no longer on Facebook.",
            meta_error: isArabic ? "فيسبوك رفض التعديل. جرّب تاني." : "Facebook refused the change. Try again.",
        };

        throw new Error(messages[code] || (isArabic ? "مش قادرين نعدّل البوست دلوقتي." : "We could not update the post right now."));
    };

    // 9.4 حذف بوست منشور من فيسبوك و/أو إنستجرام
    const handleDeletePost = async ({ postId, mediaId, platforms }) => {
        if (!SUPABASE_READY || !supabase) {
            throw new Error(lang === "ar" ? "سوبابيز مش متظبط في الملف." : "Supabase is not configured in this file.");
        }

        const isArabic = lang === "ar";
        const { data, error } = await supabase.functions.invoke("meta-publish", {
            body: {
                action: "delete",
                postId: postId || null,
                mediaId: mediaId || null,
                platforms: Array.isArray(platforms) && platforms.length ? platforms : ["facebook"],
            },
        });

        if (error) {
            console.error("Could not reach the delete function:", error);
            throw new Error(isArabic ? "خدمة النشر على السيرفر لسه مش متظبطة." : "The publish service is not set up on the server yet.");
        }

        if (data && data.ok) return data;
        // رد لكل منصة لوحده: الحذف ممكن ينجح على واحدة ويفشل على التانية
        if (data && (data.facebook || data.instagram)) return data;

        const code = data && data.error;
        const messages = {
            no_page_linked: isArabic ? "مفيش صفحة فيسبوك مربوطة بالحساب ده." : "No Facebook Page is linked to this account.",
            no_instagram: isArabic ? "الحساب مش مربوط بإنستجرام." : "No Instagram account is linked to this account.",
            not_configured: isArabic ? "خدمة النشر لسه مش متظبطة على السيرفر." : "The publish service is not configured on the server.",
            token_invalid: isArabic ? "صلاحية الصفحة انتهت. اربط الصفحة تاني." : "The Page permission expired. Connect the Page again.",
            post_not_found: isArabic ? "البوست مش موجود على المنصة أصلاً (يمكن اتحذف قبل كده)." : "That post is not on the platform any more.",
            meta_error: isArabic ? "المنصة رفضت الحذف. جرّب تاني." : "The platform refused to delete the post. Try again.",
        };

        throw new Error(messages[code] || (isArabic ? "مش قادرين نحذف البوست دلوقتي." : "We could not delete the post right now."));
    };

    // 9.b كارت العميل: بنقرأ تعليقاته المحفوظة وتفاعلاته
    const openClientDetail = async (clientId) => {
        if (!clientId) return;

        const ownerUserId = session && session.user ? session.user.id : "";
        if (!ownerUserId) return;

        const row = (interestRows || []).find((item) => String(item.client_id) === String(clientId)) || null;
        setClientDetail({ row, comments: [], interactions: [], loading: true, error: "" });

        // عمود source بيقول التعليق جاي من أنهي منصة؛ لو لسه مش مضاف بنقرا من غيره
        const loadClientComments = async () => {
            const withSource = await supabase.from("social_comments").select("id, body, permalink_url, commented_at, post_id, author_name, source, account_id").eq("client_id", clientId).eq("owner_id", ownerUserId).order("commented_at", { ascending: false }).limit(20);
            if (!withSource.error) return withSource;
            return supabase.from("social_comments").select("id, body, permalink_url, commented_at, post_id, author_name, account_id").eq("client_id", clientId).eq("owner_id", ownerUserId).order("commented_at", { ascending: false }).limit(20);
        };

        const [commentsResult, interactionsResult, postsResult] = await Promise.all([
            loadClientComments(),
            supabase.from("interactions").select("id, kind, note, happened_at, property_id, source").eq("client_id", clientId).eq("owner_id", ownerUserId).order("happened_at", { ascending: false }).limit(20),
            supabase.from("social_posts").select("*").eq("owner_id", ownerUserId).limit(100),
        ]);

        // صفحة اتفصلت؟ تعليقاتها وبوستاتها متتحسبش في كارت العميل
        const pageAllows = (accountId) => (!pageScope || !pageScope.ready ? true : pageScope.accountLinked(accountId));
    const livePostRows = (Array.isArray(postsResult.data) ? postsResult.data : []).filter((post) => pageAllows(post.account_id));
    const postById = new Map(livePostRows.map((post) => [String(post.id), post]));
    const propertyTitle = (propertyId) => {
        const found = properties.find((property) => String(property.id) === String(propertyId));
        return found ? found.title : "";
    };

    const comments = (Array.isArray(commentsResult.data) ? commentsResult.data : []).filter((comment) => pageAllows(comment.account_id)).map((comment) => {
        const post = postById.get(String(comment.post_id));
        const platform = comment.source || (post && post.source) || "";
        const baseLink = post
            ? (platform === "instagram" ? (post.instagram_permalink || "") : (post.permalink || post.instagram_permalink || ""))
            : "";
        const fallbackLink = baseLink
            ? `${baseLink}${baseLink.includes("?") ? "&" : "?"}comment_id=${encodeURIComponent(comment.id)}`
            : "";
        return {
            id: comment.id,
            body: comment.body || "",
            platform,
            permalink: comment.permalink_url || fallbackLink,
            time: comment.commented_at,
            propertyTitle: post ? propertyTitle(post.property_id) : propertyTitle(row && row.last_property_id),
            propertyId: post ? post.property_id : (row && row.last_property_id),
            authorName: comment.author_name || "",
        };
    });

    // الرسالة الجاهزة بتاعة كل عقار، عشان تظهر تحت تعليق العميل
    const replyPropertyIds = [...new Set(comments.map((item) => item.propertyId).filter(Boolean))];
    const replyLookup = replyPropertyIds.length
        ? await supabase.from("properties").select("id, reply_message").in("id", replyPropertyIds).eq("owner_id", ownerUserId)
        : { data: [] };
    const replyById = new Map(
        (Array.isArray(replyLookup.data) ? replyLookup.data : []).map((item) => [String(item.id), item.reply_message || ""]),
    );
    comments.forEach((item) => {
        item.replyMessage = item.propertyId ? (replyById.get(String(item.propertyId)) || "") : "";
    });

    const rows = (Array.isArray(interactionsResult.data) ? interactionsResult.data : []).map((interaction) => ({
        id: interaction.id,
        kind: interaction.kind,
        note: interaction.note || "",
        time: interaction.happened_at,
        propertyTitle: propertyTitle(interaction.property_id),
        source: interaction.source || "",
    }));

    if (commentsResult.error) console.error("Could not load the customer comments:", commentsResult.error);

    setClientDetail({
        row,
        comments,
        interactions: rows,
        loading: false,
        error: commentsResult.error
            ? (lang === "ar" ? "تعليقات العميل لسه مش متاحة على السيرفر." : "This customer's comments are not available on the server yet.")
            : "",
    });
};

// 10. Open property details
const handleOpenPropertyDetails = (propertyId) => {
    setSelectedPropertyId(propertyId);
    setActive("property-details");
};
const handleUpdatePropertyStatus = (propertyId, status) => {
    const previousProperty = properties.find((property) => property.id === propertyId);

    setProperties(current => current.map(property => property.id === propertyId ? { ...property, status } : property));

    if (!SUPABASE_READY || !supabase || !session) return;

    supabase
        .from("properties")
        .update({ marketing_status: status })
        .eq("id", propertyId)
        .eq("owner_id", session.user.id)
        .then(({ error }) => {
            if (!error) return;
            console.error("Could not update the property status:", error);
            setProperties((current) => current.map((property) => (
                property.id === propertyId
                    ? { ...property, status: previousProperty ? previousProperty.status : "available" }
                    : property
            )));
        });
};
const handleEditProperty = (propertyId) => {
    setSelectedPropertyId(propertyId);
    setEditingPropertyId(propertyId);
    setActive("properties");
};
const handleUpdateProperty = async (updatedProperty) => {
    if (SUPABASE_READY && supabase && session && updatedProperty.id) {
        // الفورم هو المرجع: بيرفع الجديد، ويشيل اللي اتشال من الجدول ومن التخزين
        const { failed } = await syncPropertyMedia(
            session.user.id,
            updatedProperty.id,
            updatedProperty.media,
        );
        if (failed.length) updatedProperty.mediaFailures = failed;

        const { data, error } = await supabase
            .from("properties")
            .update(propertyToRow(updatedProperty))
            .eq("id", updatedProperty.id)
            .eq("owner_id", session.user.id)
            .select()
            .single();

        if (error) {
            console.error("Could not update the property:", error);
            throw error;
        }

        const savedProperty = mapPropertyRow(data);
        // من غير السطر ده، الحفظ بيمسح وسائط العقار من الشاشة والمعاينة
        savedProperty.media = await loadPropertyMedia(session.user.id, savedProperty.id);
        setProperties((current) => current.map((property) => property.id === savedProperty.id ? savedProperty : property));
        setEditingPropertyId(null);
        setActive("property-details");
        return savedProperty;
    }

    setProperties(current => current.map(property => property.id === updatedProperty.id ? updatedProperty : property));
    setEditingPropertyId(null);
    setActive("property-details");
    return updatedProperty;
};
const handleLogout = () => {
    if (session && session.user) setSavedAccounts(removeAccountEntry(session.user.id));
    if (SUPABASE_READY && supabase) {
        supabase.auth
            .signOut()
            .catch((error) => console.error("Could not sign out:", error));
    }

    setEntryCompleted(false);
    setActive("dashboard");
    setMobileOpen(false);
};


// 10.5 أول ما الصفحة تفتح: استنى لحد ما نعرف فيه session ولا لأ
const authSplash = (
    <div
        className={`entry-shell theme-${theme}`}
        dir={lang === "ar" ? "rtl" : "ltr"}
        style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
        }}
    >
        <img
            src={aqaryLogo}
            alt="AQARY"
            style={{ width: "72px", height: "72px", objectFit: "contain", opacity: 0.85 }}
        />
    </div>
);

if (!authReady) {
    return authSplash;
}

// 10.6 الدخول نجح بس الـ session لسه بتتسجل: نفس شاشة التحميل بدل ما اللاندرج تظهر وتختفي
if (authPending) {
    return authSplash;
}

if (passwordRecovery) {
    return (
        <div
            className={`entry-shell theme-${theme}`}
            dir={lang === "ar" ? "rtl" : "ltr"}
            style={{ minHeight: "100vh" }}
        >
            <PasswordRecoveryScreen
                lang={lang}
                initialError={PASSWORD_RECOVERY_ERROR}
                onDone={finishPasswordRecovery}
                onCancel={async () => {
                    if (supabase) {
                        try {
                            await supabase.auth.signOut();
                        } catch (signOutError) {
                            console.error("Could not sign out after cancelling the recovery:", signOutError);
                        }
                    }
                    setSession(null);
                    setEntryCompleted(false);
                    finishPasswordRecovery();
                }}
            />
        </div>
    );
}

// 10.7 لسه بنجيب بيانات الحساب من السيرفر: اللوجو يفضل ظاهر بدل ما الصفحة تظهر فاضية وتترعش
if (entryCompleted && !workspaceReady) {
    return authSplash;
}


// 11. Show the entry flow when it has not been completed
if (!entryCompleted) {
    return (
        <EntryFlow
            lang={lang}
            setLang={setLang}
            theme={theme}
            setTheme={setTheme}
            initialEmail={switchPrefillEmail}
            expiredNotice={switchExpired}
            onFinish={() => {
                setSwitchExpired(false);
                setSwitchPrefillEmail("");
                setAuthPending(true);
            }}
        />
    );
}

// 12. Main application interface
return (
    <div
        className={`app-shell theme-${theme}`}
        dir={lang === "ar" ? "rtl" : "ltr"}
    >
        <Sidebar
            active={active}
            setActive={setActive}
            openProperties={openProperties}
            lang={lang}
            open={mobileOpen}
            setOpen={setMobileOpen}
            t={t}
            onLogout={handleLogout}
            accounts={savedAccounts}
            currentAccountId={session && session.user ? session.user.id : ""}
            onSwitchAccount={switchAccount}
            onAddAccount={addAccount}
            onRefreshAccounts={refreshSavedAccounts}
        />

        <main className="main-area">
            <header className="topbar">
                <div className="topbar-start">
                    <button
                        className="mobile-menu-button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        aria-label={
                            mobileOpen ? t.sidebarClose : t.menuOpen
                        }
                    >
                        <Icon name="menu" size={22} />
                    </button>

                </div>

                <div className="topbar-end">
                    <div className="top-bell-wrap">
                        <button
                            className="top-control top-bell-control"
                            onClick={toggleBell}
                            title={lang === "ar" ? "التنبيهات" : "Alerts"}
                            aria-label={lang === "ar" ? "التنبيهات" : "Alerts"}
                            aria-expanded={bellOpen}
                        >
                            <Icon name="bell" size={18} />
                        </button>

                        {unreadAlerts.length > 0 ? (
                            <span className="top-bell-badge">
                                {unreadAlerts.length > 99 ? "99+" : unreadAlerts.length}
                            </span>
                        ) : null}

                        {bellOpen ? (
                            <>
                                <div className="top-bell-backdrop" onClick={closeBell} />
                                <div
                                    className="top-bell-panel"
                                    role="dialog"
                                    aria-label={lang === "ar" ? "التنبيهات" : "Alerts"}
                                >
                                    <div className="top-bell-head">
                                        <strong>{lang === "ar" ? "التنبيهات" : "Alerts"}</strong>
                                        <button
                                            type="button"
                                            className="top-bell-close"
                                            onClick={closeBell}
                                            aria-label={lang === "ar" ? "إغلاق" : "Close"}
                                        >
                                            <Icon name="x" size={15} />
                                        </button>
                                    </div>

                                    <div className="top-bell-list">
                                        {unreadAlerts.length === 0 ? (
                                            <p className="top-bell-empty">
                                                {lang === "ar" ? "مفيش تنبيهات جديدة." : "No new alerts."}
                                            </p>
                                        ) : (
                                            unreadAlerts.map((alert) => (
                                                <div className="top-bell-row" key={alert.id}>
                                                    <span className="top-bell-row-icon">
                                                        <Icon name="bell" size={15} />
                                                    </span>
                                                    <div className="top-bell-row-copy">
                                                        <strong>{alert.text || ""}</strong>
                                                        <time>{formatDateTime(alert.created_at, lang === "ar")}</time>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>

                    <span className="topbar-separator" />

                    <button
                        className="top-control"
                        onClick={() =>
                            setLang(lang === "ar" ? "en" : "ar")
                        }
                        title={t.language}
                        aria-label={t.language}
                    >
                        <Icon name="globe" size={17} />
                        <span>
                            {lang === "ar" ? "EN" : "عربي"}
                        </span>
                    </button>

                    <span className="topbar-separator" />

                    <button
                        className="top-control theme-control"
                        onClick={() =>
                            setTheme(
                                theme === "dark" ? "light" : "dark"
                            )
                        }
                        title={t.theme}
                        aria-label={t.theme}
                    >
                        <Icon
                            name={theme === "dark" ? "sun" : "moon"}
                            size={19}
                        />
                    </button>

                    <span className="topbar-separator" />

                    <div
                        className="top-user account-open"
                        role="button"
                        tabIndex={0}
                        onClick={() => setActive("account")}
                        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActive("account"); } }}
                    >
                        <div className="top-user-avatar">
                            {t.profileAvatar
                                ? <img src={t.profileAvatar} alt="" />
                                : (t.profileInitials || "AS")}
                        </div>

                        <div className="top-user-copy">
                            <strong>{t.profileName}</strong>
                            <small>{t.profileRole}</small>
                        </div>
                    </div>
                </div>
            </header>

            <div className={`content-area ${active === "marketing" ? "content-area-marketing" : ""} ${active === "account" ? "content-area-account" : ""}`}>
                {active === "dashboard" ? (
                    <Dashboard
                        lang={lang}
                        setActive={setActive}
                        openProperties={openProperties}
                        properties={properties}
                        clients={clients}
                        interestRows={interestRows}
                        interactions={visibleInteractions}
                        alerts={alerts}
                        campaigns={visibleCampaignRows}
                        socialPosts={visibleSocialPostRows}
                        onOpenProperty={handleOpenPropertyDetails}
                        loading={propertiesLoading}
                        onOpenClient={openClientDetail}
                        onOpenAllInteractions={() => openAllPage("all-interactions")}
                        onOpenAllClients={() => openAllPage("all-clients")}
                        onOpenMarketing={openMarketingCampaigns}
                        ownerId={session && session.user ? session.user.id : ""}
                    />
                ) : active === "account" ? (
                    <AccountPage
                        lang={lang}
                        t={t}
                        profile={profile}
                        onSaveProfile={handleSaveProfile}
                        onBack={() => setActive("dashboard")}
                        onLogout={handleLogout}
                        metaResult={META_LINK_RESULT}
                        onChangePassword={handleChangePassword}
                        onChangeAvatar={handleChangeAvatar}
                        onAccountsChanged={refreshFacebookPage}
                        ownerId={session && session.user ? session.user.id : ""}
                    />
                ) : active === "properties" ? (
                    <PropertyManager
                        key={editingPropertyId ?? "new-property"}
                        lang={lang}
                        initialTab={propertiesTab}
                        properties={properties}
                        onAddProperty={handleAddProperty}
                        onUpdateProperty={handleUpdateProperty}
                        editingProperty={properties.find(property => property.id === editingPropertyId) || null}
                        onOpenDetails={handleOpenPropertyDetails}
                        loading={propertiesLoading}
                        error={propertiesError}
                        onReload={() => setPropertiesReloadKey((current) => current + 1)}
                        onTabChange={setPropertiesTab}
                    />
                ) : active === "property-details" ? (
                    properties.find(property => property.id === selectedPropertyId) ? (
                        <PropertyDetails
                            property={properties.find(property => property.id === selectedPropertyId)}
                            lang={lang}
                            onBack={() => openProperties("list")}
                            onUpdateStatus={handleUpdatePropertyStatus}
                            onEdit={handleEditProperty}
                            ownerId={session && session.user ? session.user.id : ""}
                            pageScope={pageScope}
                            interactions={visibleInteractions}
                            clients={clients}
                            interestRows={interestRows}
                            onOpenClient={openClientDetail}
                            onOpenAllInteractions={() => openAllPage("all-interactions")}
                            onOpenAllClients={() => openAllPage("all-clients")}
                            officeName={profile.office || ""}
                            officePhone={profile.phone || ""}
                        />
                    ) : <PropertyManager lang={lang} initialTab={propertiesTab} properties={properties} onAddProperty={handleAddProperty} onUpdateProperty={handleUpdateProperty} onOpenDetails={handleOpenPropertyDetails} loading={propertiesLoading} error={propertiesError} onReload={() => setPropertiesReloadKey((current) => current + 1)}
                        onTabChange={setPropertiesTab} />
                ) : active === "all-interactions" ? (
                    <AllInteractionsPage
                        lang={lang}
                        ownerId={session && session.user ? session.user.id : ""}
                        pageScope={pageScope}
                        clients={clients}
                        properties={properties}
                        onBack={() => setActive(allPageReturn)}
                        onOpenClient={openClientDetail}
                    />
                ) : active === "all-clients" ? (
                    <AllClientsPage
                        lang={lang}
                        ownerId={session && session.user ? session.user.id : ""}
                        pageScope={pageScope}
                        onBack={() => setActive(allPageReturn)}
                        onOpenClient={openClientDetail}
                    />
                ) : active === "marketing" ? (
                    <MarketingAds
                        lang={lang}
                        ownerId={session && session.user ? session.user.id : ""}
                        onGoToAccount={() => setActive("account")}
                        openSection={marketingSection}
                        onSectionConsumed={() => setMarketingSection("")}
                        properties={properties}
                        campaigns={visibleCampaigns}
                        onSaveCampaign={handleSaveCampaign}
                        onUpdateCampaign={handleUpdateCampaign}
                        onDeleteCampaign={handleDeleteCampaign}
                        onDeletePost={handleDeletePost}
                        onGoToProperties={() => openProperties("list")}
                        facebookPage={facebookPage}
                        instagramAccount={instagramAccount}
                        accountsLoaded={linkedAccountsLoaded}
                        onPublishPost={handlePublishPost}
                        onUpdatePost={handleUpdatePost}
                    />
                ) : (
                    <Dashboard
                        lang={lang}
                        setActive={setActive}
                        openProperties={openProperties}
                        properties={properties}
                        clients={clients}
                        interestRows={interestRows}
                        interactions={visibleInteractions}
                        alerts={alerts}
                        campaigns={visibleCampaignRows}
                        socialPosts={visibleSocialPostRows}
                        onOpenProperty={handleOpenPropertyDetails}
                        loading={propertiesLoading}
                        onOpenClient={openClientDetail}
                        onOpenAllInteractions={() => openAllPage("all-interactions")}
                        onOpenAllClients={() => openAllPage("all-clients")}
                        onOpenMarketing={openMarketingCampaigns}
                        ownerId={session && session.user ? session.user.id : ""}
                    />
                )}

                <footer className="app-footer">
                    <span>© 2026 AQARY</span>
                    <span>{t.footer}</span>
                </footer>
            </div>
        </main>

        {clientDetail && <ClientDetailDialog lang={lang} detail={clientDetail} onClose={() => setClientDetail(null)} />}

        {tourOpen && (
            <GuidedTour
                lang={lang}
                active={active}
                setActive={setActive}
                hasProperties={properties.length > 0}
                userName={profile.name ? profile.name.trim() : ""}
                onClose={handleCloseTour}
            />
        )}
    </div>
);
}


export default App;
