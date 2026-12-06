
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./AQARLY.css";
import aqaryLogo from "./assets/aqary-logo.jsx";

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

const sourceRows = [
    { id: "facebook", value: 38, color: "#13A779" },
    { id: "instagram", value: 24, color: "#88A9D8" },
    { id: "website", value: 18, color: "#E9A43B" },
    { id: "whatsapp", value: 12, color: "#42B7B1" },
    { id: "referral", value: 8, color: "#929FB0" },
];

const leads = [
    {
        id: 1,
        name: "محمد عبد الرحيم",
        initials: "مـح",
        property: "شقة · التجمع الخامس",
        propertyType: "apartment",
        area: "التجمع الخامس",
        intent: "buy",
        budget: "1.8–2.5 مليون ج.م",
        budgetMin: 1800000,
        budgetMax: 2500000,
        score: 92,
        status: "hot",
    },
    {
        id: 2,
        name: "سارة مصطفى",
        initials: "سـم",
        property: "فيلا · الشيخ زايد",
        propertyType: "villa",
        area: "الشيخ زايد",
        intent: "buy",
        budget: "4–5 مليون ج.م",
        budgetMin: 4000000,
        budgetMax: 5000000,
        score: 88,
        status: "hot",
    },
    {
        id: 3,
        name: "عمر خالد",
        initials: "عـخ",
        property: "دوبلكس · العاصمة الإدارية",
        propertyType: "duplex",
        area: "العاصمة الإدارية",
        intent: "buy",
        budget: "2.5–3.2 مليون ج.م",
        budgetMin: 2500000,
        budgetMax: 3200000,
        score: 81,
        status: "hot",
    },
    {
        id: 4,
        name: "نورهان إبراهيم",
        initials: "نـإ",
        property: "شاليه · الساحل الشمالي",
        propertyType: "chalet",
        area: "الساحل الشمالي",
        intent: "buy",
        budget: "1.1–1.5 مليون ج.م",
        budgetMin: 1100000,
        budgetMax: 1500000,
        score: 76,
        status: "warm",
    },
    {
        id: 5,
        name: "يوسف الشريف",
        initials: "يـش",
        property: "شقة · مدينتي",
        propertyType: "apartment",
        area: "مدينتي",
        intent: "buy",
        budget: "3.5–4.2 مليون ج.م",
        budgetMin: 3500000,
        budgetMax: 4200000,
        score: 69,
        status: "warm",
    },
    {
        id: 6,
        name: "هاني مصطفى",
        initials: "هـم",
        property: "شقة إيجار · مدينتي",
        propertyType: "apartment",
        area: "مدينتي",
        intent: "rent",
        budget: "10–15 ألف ج.م شهريًا",
        budgetMin: 10000,
        budgetMax: 15000,
        score: 85,
        status: "hot",
    },
];
const popularAreas = [
    { name: "التجمع الخامس", value: 34 },
    { name: "الشيخ زايد", value: 22 },
    { name: "العاصمة الإدارية", value: 18 },
    { name: "الساحل الشمالي", value: 15 },
    { name: "مدينتي", value: 11 },
];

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
        changePasswordSub: "هيتفعل مع الربط بالسيرفر",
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
        changePasswordSub: "Will work once connected to the server",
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

const LINKED_ACCOUNTS_KEY = "aqarly_linked_accounts";

const accountLinksCopy = {
    ar: {
        title: "ربط الحسابات",
        subtitle: "اربط صفحاتك الاجتماعية عشان تنشر إعلاناتك من AQARY على طول.",
        connected: "متصل",
        notConnected: "غير متصل",
        demoBadge: "تجريبي",
        demoHandle: "حساب تجريبي — مش مربوط فعليًا",
        hint: "تقدر تربط صفحتك وتنشر منها",
        connect: "ربط",
        disconnect: "فصل",
        addAnother: "ربط حساب آخر",
        accountsConnected: (count) => (count === 1 ? "حساب واحد متصل" : count === 2 ? "حسابين متصلين" : `${count} حسابات متصلة`),
        note: "دي معاينة للواجهة. الربط الحقيقي هيتفعّل مع الباك إند وصلاحيات المنصات.",
        dialogTitle: (name) => `ربط حساب ${name}`,
        dialogAddTitle: (name) => `ربط حساب آخر على ${name}`,
        dialogState: "لسه مش متاح فعليًا",
        dialogBody: (name) => `هيتم فتح صفحة تسجيل الدخول من ${name} عشان توافق على ربط صفحتك بـ AQARY.`,
        dialogMulti: "تقدر تربط أكتر من حساب على نفس المنصة، وكل حساب تنشر عليه لوحده.",
        dialogSteps: [
            "تختار الصفحة أو الحساب اللي عايز تربطه",
            "توافق على صلاحية النشر",
            "ترجع هنا وتلاقيه متصل وتقدر تنشر منه",
        ],
        dialogPlaceholder: "الربط الحقيقي لسه مش متاح. الخطوة دي معاينة لشكل الربط بس، ومفيش أي حساب اتصل بأي منصة. أول ما الباك إند يجهز، الزرار ده هيفتح تسجيل الدخول الحقيقي من المنصة.",
        continue: "متابعة",
        cancel: "إلغاء",
        done: "تمام",
    },
    en: {
        title: "Connected accounts",
        subtitle: "Link your social pages so you can publish ads straight from AQARY.",
        connected: "Connected",
        notConnected: "Not connected",
        demoBadge: "Demo",
        demoHandle: "Demo account — not really connected",
        hint: "Link your page to publish from here",
        connect: "Connect",
        disconnect: "Disconnect",
        addAnother: "Connect another account",
        accountsConnected: (count) => (count === 1 ? "1 account connected" : `${count} accounts connected`),
        note: "This is a preview of the interface. Real linking arrives with the backend and the platform permissions.",
        dialogTitle: (name) => `Connect your ${name} account`,
        dialogAddTitle: (name) => `Connect another ${name} account`,
        dialogState: "Not available yet",
        dialogBody: (name) => `We will open the ${name} sign-in page so you can approve linking your page to AQARY.`,
        dialogMulti: "You can connect more than one account per platform, and publish to each one on its own.",
        dialogSteps: [
            "Pick the page or account you want to link",
            "Approve the publishing permission",
            "Come back here and publish from it",
        ],
        dialogPlaceholder: "Real linking is not available yet. This step only previews what connecting will look like, and no account is connected to any platform. Once the backend is ready, this button will open the real platform sign-in.",
        continue: "Continue",
        cancel: "Cancel",
        done: "Got it",
    },
};

// Demo data on purpose: two Facebook accounts and one Instagram account start "connected",
// so both the multi-account tile and the single-account tile are visible.
// Nothing here touches a real social account; the backend will own this later.
const DEFAULT_LINKED_ACCOUNTS = {
    facebook: [
        { id: "facebook-demo-1", ar: "صفحة عقارات تجريبية 1", en: "Demo real estate page 1", handle: "facebook.com/demo-realestate-1" },
        { id: "facebook-demo-2", ar: "صفحة عقارات تجريبية 2", en: "Demo real estate page 2", handle: "facebook.com/demo-realestate-2" },
    ],
    instagram: [
        { id: "instagram-demo-1", ar: "@broker.realestate", en: "@broker.realestate", handle: "instagram.com/broker.realestate" },
    ],
    tiktok: [],
    x: [],
};

// A platform can hold several accounts, so every platform maps to a list.
// Older saved state kept one true/false per platform; true becomes one demo account.
function normalizeLinkedAccounts(platformId, value) {
    if (Array.isArray(value)) {
        return value
            .filter((account) => account && typeof account === "object" && account.id)
            .map((account) => ({
                id: String(account.id),
                ar: String(account.ar || account.en || account.name || ""),
                en: String(account.en || account.ar || account.name || ""),
                handle: String(account.handle || ""),
            }));
    }
    if (value === true) {
        return (DEFAULT_LINKED_ACCOUNTS[platformId] || []).slice(0, 1).map((account) => ({ ...account }));
    }
    return [];
}

function loadLinkedAccounts() {
    try {
        const saved = JSON.parse(localStorage.getItem(LINKED_ACCOUNTS_KEY) || "null");
        if (saved && typeof saved === "object") {
            const restored = {};
            MARKETING_PLATFORMS.forEach((platform) => {
                restored[platform.id] = normalizeLinkedAccounts(platform.id, saved[platform.id]);
            });
            return restored;
        }
    } catch (error) {
        console.error("Could not read linked accounts:", error);
    }
    return MARKETING_PLATFORMS.reduce((next, platform) => {
        next[platform.id] = (DEFAULT_LINKED_ACCOUNTS[platform.id] || []).map((account) => ({ ...account }));
        return next;
    }, {});
}

function accountInitial(account, lang) {
    const label = String((lang === "ar" ? account.ar : account.en) || account.handle || "")
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .trim();
    const firstWord = label.split(/\s+/).filter(Boolean)[0] || "A";
    return Array.from(firstWord)[0].toUpperCase();
}

function AccountLinkDialog({ platform, label, copy, mode = "connect", onClose }) {
    const [stage, setStage] = useState("intro");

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
                        <h2 id="account-link-dialog-title">{mode === "add" ? copy.dialogAddTitle(label) : copy.dialogTitle(label)}</h2>
                        <small>{copy.dialogState}</small>
                    </div>
                </div>

                {stage === "intro" ? (
                    <>
                        <p className="account-link-dialog-body">{copy.dialogBody(label)}</p>
                        <ol className="account-link-dialog-steps">
                            {copy.dialogSteps.map((item) => <li key={item}>{item}</li>)}
                        </ol>
                        <p className="account-link-dialog-multi">{copy.dialogMulti}</p>
                    </>
                ) : (
                    <p className="account-link-dialog-body">{copy.dialogPlaceholder}</p>
                )}

                <div className="account-link-dialog-actions">
                    {stage === "intro" ? (
                        <>
                            <button type="button" className="account-link-dialog-ghost" onClick={onClose}>{copy.cancel}</button>
                            <button type="button" className="account-link-dialog-primary" onClick={() => setStage("placeholder")}>{copy.continue}</button>
                        </>
                    ) : (
                        <button type="button" className="account-link-dialog-primary" onClick={onClose}>{copy.done}</button>
                    )}
                </div>
            </div>
        </div>
    );
}

function AccountPage({ lang, t, profile, onSaveProfile, onBack, onLogout }) {
    const c = accountCopy[lang] || accountCopy.ar;
    const [form, setForm] = useState(() => ({
        name: profile.name || t.profileName,
        phone: profile.phone,
        email: profile.email,
        office: profile.office,
    }));
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");
    const links = accountLinksCopy[lang] || accountLinksCopy.ar;
    const [linkedAccounts, setLinkedAccounts] = useState(loadLinkedAccounts);
    const [linkDialog, setLinkDialog] = useState(null);

    // Browser-only demo state until the backend owns the real connections.
    useEffect(() => {
        try {
            localStorage.setItem(LINKED_ACCOUNTS_KEY, JSON.stringify(linkedAccounts));
        } catch (storageError) {
            console.error("Could not save linked accounts:", storageError);
        }
    }, [linkedAccounts]);

    const platformLabel = (platformId) => {
        const platform = MARKETING_PLATFORMS.find((item) => item.id === platformId);
        if (!platform) return platformId;
        return platformId === "x" ? "X" : platform.label;
    };

    const disconnectAccount = (platformId, accountId) => {
        setLinkedAccounts((current) => ({
            ...current,
            [platformId]: (current[platformId] || []).filter((account) => account.id !== accountId),
        }));
        setNotice("");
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
                    <div className="account-avatar">{initials}</div>
                    {/* UI only: real photo upload needs the backend (file upload endpoint). */}
                    <button type="button" className="account-avatar-edit" title={c.photoNote} aria-label={c.changePhoto}>
                        <Icon name="image" size={15} />
                    </button>
                </div>
                <div className="account-hero-copy">
                    <strong>{shownName}</strong>
                    <small>{t.profileRole}{form.office.trim() ? ` · ${form.office.trim()}` : ""}</small>
                </div>
                {/* UI only for now: photo upload is not connected to a server yet. */}
                <button type="button" className="account-ghost-button" title={c.photoNote}>{c.changePhoto}</button>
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
                        {/* UI only: password change needs the backend. */}
                        <button type="button" className="account-row account-row-button" title={c.soon}>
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
                            const accounts = linkedAccounts[platform.id] || [];
                            const isLinked = accounts.length > 0;
                            return (
                                <article className={`account-link-tile ${isLinked ? "is-linked" : ""}`} key={platform.id}>
                                    <div className="account-link-tile-head">
                                        <span className={`marketing-platform-mark ${platform.id}`}><PlatformLogo platform={platform.id} size={19} /></span>
                                        <div className="account-link-tile-title">
                                            <strong>{platformLabel(platform.id)}</strong>
                                            <small>{isLinked ? links.accountsConnected(accounts.length) : links.hint}</small>
                                        </div>
                                        <span className={`account-link-status ${isLinked ? "is-on" : ""}`}><i />{isLinked ? links.connected : links.notConnected}</span>
                                    </div>

                                    {isLinked && (
                                        <ul className="account-link-accounts">
                                            {accounts.map((account) => (
                                                <li className="account-link-account" key={account.id}>
                                                    <span className="account-link-account-avatar" aria-hidden="true">{accountInitial(account, lang)}</span>
                                                    <div className="account-link-account-copy">
                                                        <strong>
                                                            <span className="account-link-account-name">{lang === "ar" ? account.ar : account.en}</span>
                                                            <em className="account-link-demo">{links.demoBadge}</em>
                                                        </strong>
                                                        <small>{account.handle || links.demoHandle}</small>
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
                                        {isLinked ? (
                                            <button
                                                type="button"
                                                className="account-link-action account-link-add"
                                                onClick={() => setLinkDialog({ platformId: platform.id, mode: "add" })}
                                            >
                                                <Icon name="plus" size={15} /> {links.addAnother}
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className="account-link-action is-connect"
                                                onClick={() => setLinkDialog({ platformId: platform.id, mode: "connect" })}
                                            >
                                                {links.connect}
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    <small className="account-links-note"><Icon name="info" size={14} /> {links.note}</small>
                </section>
            </div>

            <div className="account-actions">
                {notice && <span className="account-notice"><Icon name="check" size={16} />{notice}</span>}
                <button type="button" className="account-cancel" onClick={handleCancel}>{c.cancel}</button>
                <button type="submit" className="account-save">{c.save}</button>
            </div>

            {linkDialog && (
                <AccountLinkDialog
                    platform={linkDialog.platformId}
                    label={platformLabel(linkDialog.platformId)}
                    copy={links}
                    mode={linkDialog.mode}
                    onClose={() => setLinkDialog(null)}
                />
            )}
        </form>
    );
}

function Sidebar({ active, setActive, lang, open, setOpen, t, onLogout }) {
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

                <div
                    className="workspace-switch account-open"
                    role="button"
                    tabIndex={0}
                    onClick={() => { setActive("account"); setOpen(false); }}
                    onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActive("account"); setOpen(false); } }}
                >
                    <div className="workspace-avatar">{t.profileInitials || "AS"}</div>
                    <div className="workspace-copy">
                        <strong>{t.workspace}</strong>
                        <small>{t.profileName}</small>
                    </div>
                    <span className="workspace-chevron"><Icon name="chevron" size={15} /></span>
                </div>

                <div className="sidebar-label">{t.mainMenu}</div>

                <nav className="navigation">
                    {navigation.map((item) => (
                        <button
                            key={item.id}
                            className={`nav-link ${active === item.id ? "active" : ""}`}
                            onClick={() => {
                                setActive(item.id);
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

function StatCard({ title, value, change, icon, tone, delay, t }) {
    return (
        <article className="stat-card" style={{ animationDelay: `${delay}ms` }}>
            <div className={`stat-icon stat-${tone}`}><Icon name={icon} size={20} /></div>
            <div className="stat-info">
                <span className="stat-title">{title}</span>
                <div className="stat-value-line">
                    <strong className="stat-value">{value}</strong>
                    <span className="stat-change"><Icon name="trend" size={13} /> {change}</span>
                </div>
                <small className="stat-caption">{t.vsLast}</small>
            </div>
            <div className={`stat-glow glow-${tone}`} />
        </article>
    );
}

function SourcePanel({ t, lang }) {
    return (
        <section className="panel source-panel">
            <div className="panel-heading">
                <div>
                    <div className="panel-kicker">{lang === "ar" ? "مصادر الاكتساب" : "ACQUISITION CHANNELS"}</div>
                    <h2>{t.source}</h2>
                    <p>{t.sourceSub}</p>
                </div>
                <button className="panel-menu" aria-label="More options">•••</button>
            </div>

            <div className="source-layout">
                <div className="donut-wrap">
                    <div className="donut-chart">
                        <div className="donut-hole">
                            <strong>248</strong>
                            <span>{t.clients}</span>
                        </div>
                    </div>
                    <div className="donut-caption">
                        <span className="caption-dot" />
                        {lang === "ar" ? "إجمالي العملاء المسجلين" : "Total registered leads"}
                    </div>
                </div>

                <div className="source-list">
                    {sourceRows.map((source, index) => (
                        <div className="source-item" key={source.id} style={{ animationDelay: `${index * 65}ms` }}>
                            <div className="source-item-name">
                                <span className="source-dot" style={{ background: source.color }} />
                                <span>{t[source.id]}</span>
                            </div>
                            <div className="source-item-value">
                                <div className="source-mini-track">
                                    <span style={{ width: `${source.value}%`, background: source.color }} />
                                </div>
                                <strong>{source.value}%</strong>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}


function LatestLeads({ t, lang, setActive }) {
    const statusText = (status) => {
        if (lang === "en") {
            return status === "hot"
                ? t.hot
                : status === "warm"
                    ? t.warm
                    : t.cool;
        }

        return status === "hot"
            ? "مهتم جدًا"
            : status === "warm"
                ? "مهتم"
                : "اهتمام مبدئي";
    };

    return (
        <section className="panel latest-panel">
            <div className="panel-heading">
                <div>
                    <div className="panel-kicker">
                        {lang === "ar" ? "آخر التحديثات" : "RECENT ACTIVITY"}
                    </div>
                    <h2>{t.latest}</h2>
                    <p>{t.latestSub}</p>
                </div>

                <button
                    className="view-all-button"
                    onClick={() => setActive("dashboard")}
                >
                    {t.viewAll}
                    <Icon name="arrow" size={15} />
                </button>
            </div>

            <div className="lead-table">
                <div className="lead-table-head">
                    <span>{t.name}</span>
                    <span>{t.property}</span>
                    <span>{t.score}</span>
                    <span>{t.status}</span>
                </div>

                {leads.map((lead, index) => (
                    <div
                        className="lead-table-row"
                        key={lead.id}
                        style={{ animationDelay: `${index * 55}ms` }}
                    >
                        <div className="lead-name-cell">
                            <div className={`lead-avatar avatar-${(index % 5) + 1}`}>
                                {lead.initials}
                            </div>
                            <strong>{lead.name}</strong>
                        </div>

                        <div className="lead-property-cell">
                            <span>{lead.property}</span>
                            <small>{lead.budget}</small>
                        </div>

                        <div className="lead-score-cell">
                            <div className="score-track">
                                <span style={{ width: `${lead.score}%` }} />
                            </div>
                            <strong>{lead.score}</strong>
                        </div>

                        <div>
                            <span className={`lead-status status-${lead.status}`}>
                                {statusText(lead.status)}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

export { StatCard, SourcePanel, LatestLeads, AreasPanel };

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
                context.drawImage(image, 0, 0, canvas.width, canvas.height);

                canvas.toBlob((webpBlob) => {
                    if (webpBlob) {
                        cleanup();
                        resolve(webpBlob);
                        return;
                    }
                    canvas.toBlob((jpegBlob) => {
                        cleanup();
                        resolve(jpegBlob || file);
                    }, "image/jpeg", 0.78);
                }, "image/webp", 0.78);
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

function PropertyManager({ lang, properties, onAddProperty, onUpdateProperty, onOpenDetails, editingProperty }) {
    const isArabic = lang === "ar";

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
        negotiable: "السعر قابل للتفاوض",
        descriptionLabel: "وصف إضافي",
        descriptionPlaceholder: "اكتب أي تفاصيل مهمة عن العقار...",
        photos: "صور وفيديوهات العقار",
        photosHint: "أضف أي عدد من الصور والفيديوهات. هتتحفظ في المتصفح وتظهر في معاينة الإعلان؛ مساحة التخزين المتاحة في المتصفح هي الحد العملي.",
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
        negotiable: "Price is negotiable",
        descriptionLabel: "Additional description",
        descriptionPlaceholder: "Enter any important property details...",
        photos: "Property photos and videos",
        photosHint: "Add as many photos and videos as you need. They are stored in this browser for ad previews; available browser storage is the practical limit.",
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
        photos: [],
        media: [],
        photoNames: [],
    };

    const [form, setForm] = useState(() => editingProperty
        ? {
            ...initialForm,
            ...editingProperty,
            media: getPropertyMediaItems(editingProperty),
            areaSize: editingProperty.areaSize || editingProperty.areaSizeValue || "",
            price: editingProperty.price || editingProperty.priceValue || "",
        }
        : initialForm);
    const [saved, setSaved] = useState(false);
    const [activeTab, setActiveTab] = useState("add");
    const [photoProcessing, setPhotoProcessing] = useState(false);
    const [photoError, setPhotoError] = useState("");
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

    const handleSubmit = (event) => {
        event.preventDefault();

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

        if (form.id && onUpdateProperty) onUpdateProperty(property);
        else onAddProperty(property);
        mediaPreviews.forEach((item) => {
            if (item.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(item.previewUrl);
        });
        setMediaPreviews([]);
        setForm({ ...initialForm });
        setSaved(true);
        setActiveTab("list");
    };

    const getTypeLabel = (value) =>
        typeOptions.find((type) => type.value === value)?.label || value;

    return (
        <section className="property-screen">
            <div className="property-page-heading">
                <div>
                    <div className="panel-kicker">AQARY / {c.eyebrow}</div>
                    <h1>{c.title}</h1>
                    <p>{c.description}</p>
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

                        <label className="property-field">
                            <span>{c.area}</span>
                            <select
                                name="area"
                                value={form.area}
                                onChange={updateField}
                                required
                            >
                                <option value="">{c.chooseArea}</option>
                                {areaOptions.map((area) => (
                                    <option key={area.value} value={area.value}>
                                        {isArabic ? area.ar : area.en}
                                    </option>
                                ))}
                            </select>
                        </label>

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

                    <label className="property-checkbox">
                        <input
                            name="negotiable"
                            type="checkbox"
                            checked={form.negotiable}
                            onChange={updateField}
                        />
                        <span>{c.negotiable}</span>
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

                    <label className="property-field property-photo-field">
                        <span>{c.photos}</span>
                        <input
                            type="file"
                            accept="image/*,video/*"
                            multiple
                            disabled={photoProcessing}
                            onChange={async (event) => {
                                const input = event.currentTarget;
                                const selectedFiles = Array.from(input.files || []).filter((file) =>
                                    file.type.startsWith("image/") || file.type.startsWith("video/")
                                );

                                if (!selectedFiles.length) {
                                    input.value = "";
                                    return;
                                }

                                setPhotoProcessing(true);
                                setPhotoError("");
                                const preparedMedia = [];
                                const failedFiles = [];

                                for (const file of selectedFiles) {
                                    try {
                                        const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
                                        const blob = file.type.startsWith("image/")
                                            ? await compressPropertyImage(file)
                                            : file;
                                        await saveAqarlyMediaBlob(id, blob);
                                        const item = {
                                            id,
                                            name: file.name,
                                            type: file.type.startsWith("video/") ? "video" : "image",
                                            mimeType: blob.type || file.type,
                                            size: blob.size,
                                        };
                                        preparedMedia.push({ ...item, previewUrl: URL.createObjectURL(blob) });
                                    } catch (error) {
                                        console.error("Could not save property media:", file.name, error);
                                        failedFiles.push(file.name);
                                    }
                                }

                                if (preparedMedia.length) {
                                    const metadata = preparedMedia.map(toStoredMediaMetadata);
                                    setForm((current) => ({
                                        ...current,
                                        media: [...(current.media || []), ...metadata],
                                        photoNames: [...(current.media || []), ...metadata].map((item) => item.name).filter(Boolean),
                                    }));
                                    setMediaPreviews((current) => [...current, ...preparedMedia]);
                                    setSaved(false);
                                }

                                if (failedFiles.length) {
                                    setPhotoError(isArabic
                                        ? `تعذر تجهيز ${failedFiles.length} ملف. جرّب صيغة صورة أو فيديو مدعومة.`
                                        : `Could not prepare ${failedFiles.length} file(s). Try a supported image or video format.`);
                                }

                                setPhotoProcessing(false);
                                input.value = "";
                            }}
                        />
                        <small>{photoProcessing ? (isArabic ? "جاري تجهيز الوسائط..." : "Preparing media...") : c.photosHint}</small>
                        {photoError && <small className="property-photo-error">{photoError}</small>}
                        {mediaPreviews.length > 0 && (
                            <div className="property-photo-preview-grid">
                                {mediaPreviews.map((media) => (
                                    <div className="property-photo-preview-item" key={media.id || media.name}>
                                        {media.previewUrl ? (isVideoMedia(media)
                                            ? <video src={media.previewUrl} controls preload="metadata" />
                                            : <img src={media.previewUrl} alt={media.name || (isArabic ? "صورة العقار" : "Property photo")} />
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
                </div>

                {saved && (
                    <div className="property-success">
                        <Icon name="shield" size={16} />
                        {c.saved}
                    </div>
                )}

                <button className="property-submit" type="submit">
                    {c.save}
                    <Icon name="arrow" size={17} />
                </button>
            </form>}

            {activeTab === "list" && <div className="my-properties-section">
                <div className="my-properties-heading">
                    <h2>{c.myProperties}</h2>
                    <span>{properties.length} {c.propertiesCount}</span>
                </div>

                {properties.length === 0 ? (
                    <div className="property-empty">
                        <Icon name="file" size={27} />
                        <p>{c.empty}</p>
                    </div>
                ) : (
                    <div className="my-properties-grid">
                        {properties.map((property) => (
                            <article className="my-property-card" key={property.id} role="button" tabIndex={0}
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
                                    <span>{property.transactionType === "sale" ? c.sale : c.rent}</span>
                                </div>

                                <div className="my-property-meta">
                                    <strong>{property.priceLabel}</strong>
                                    <small>{property.areaSizeValue} م²</small>
                                </div>

                                <button type="button" className="property-match-button"
                                    onClick={(event) => { event.stopPropagation(); onOpenDetails(property.id); }}>
                                    {isArabic ? "تفاصيل العقار" : "Property details"}
                                    <Icon name="arrow" size={15} />
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </div>}
        </section>
    );
}

function PropertyDetails({ property, lang, onBack, onUpdateStatus, onEdit }) {
    const ar = lang === "ar";
    const [status, setStatus] = useState(property.status || "available");
    const labels = ar ? {
        back: "العودة إلى عقاراتي", overview: "المعلومات الأساسية", marketing: "أداء التسويق",
        activity: "سجل النشاط", interactions: "التفاعلات والعملاء", status: "حالة العقار",
        available: "متاح", reserved: "محجوز", sold: "تم البيع", rented: "مؤجر",
        transaction: property.transactionType === "sale" ? "بيع" : "إيجار", type: "نوع العقار",
        location: "الموقع", area: "المساحة", rooms: "غرف النوم", baths: "الحمامات",
        finishing: "التشطيب", project: "المشروع", price: "السعر", description: "الوصف",
        ads: "الإعلانات المنشورة", views: "المشاهدات", reactions: "التفاعلات", platforms: "المنصات",
        noData: "ستظهر بيانات التسويق والتفاعلات هنا بعد ربط الحسابات والباك إند.",
        noActivity: "سيظهر سجل أنشطة العقار هنا عند تنفيذ العمليات الفعلية.", edit: "تعديل بيانات العقار",
        created: "تمت إضافة العقار", pending: "بانتظار ربط بيانات التسويق"
    } : {
        back: "Back to my properties", overview: "Property overview", marketing: "Marketing performance",
        activity: "Activity log", interactions: "Interactions & leads", status: "Property status",
        available: "Available", reserved: "Reserved", sold: "Sold", rented: "Rented",
        transaction: property.transactionType === "sale" ? "For sale" : "For rent", type: "Property type",
        location: "Location", area: "Area", rooms: "Bedrooms", baths: "Bathrooms",
        finishing: "Finishing", project: "Project", price: "Price", description: "Description",
        ads: "Published ads", views: "Views", reactions: "Interactions", platforms: "Platforms",
        noData: "Marketing and interaction data will appear here after accounts and backend are connected.",
        noActivity: "Property activity will appear here as real operations are connected.", edit: "Edit property details",
        created: "Property added", pending: "Waiting for marketing data connection"
    };
    const statusOptions = ["available", "reserved", property.transactionType === "rent" ? "rented" : "sold"];
    const statusLabel = (value) => labels[value] || labels.available;
    const typeLabel = ({ apartment: ar ? "شقة" : "Apartment", villa: ar ? "فيلا" : "Villa", duplex: "Duplex", chalet: ar ? "شاليه" : "Chalet", commercial: ar ? "تجاري" : "Commercial" })[property.propertyType] || property.propertyType;
    const finishingLabel = ({ finished: ar ? "تشطيب كامل" : "Fully finished", semi: ar ? "نصف تشطيب" : "Semi-finished", core: ar ? "بدون تشطيب" : "Core and shell" })[property.finishing] || "—";
    return (
        <section className="property-details-screen">
            <button className="property-back-button" onClick={onBack}><Icon name="arrow" size={16} /> {labels.back}</button>
            <div className="property-details-hero">
                <div><span className="panel-kicker">AQARY / {ar ? "تفاصيل العقار" : "PROPERTY DETAILS"}</span><h1>{property.title}</h1><p>{property.area}{property.project ? ` · ${property.project}` : ""}</p></div>
                <div className="property-status-control"><label>{labels.status}</label><select value={status} onChange={(e) => { setStatus(e.target.value); onUpdateStatus(property.id, e.target.value); }}>{statusOptions.map(v => <option key={v} value={v}>{statusLabel(v)}</option>)}</select></div>
            </div>
            <div className="property-details-grid">
                <article className="property-detail-panel property-overview-panel"><h2>{labels.overview}</h2><div className="property-detail-price">{property.priceLabel || property.price}</div>
                    <div className="property-detail-facts">
                        {[[labels.transaction, labels.transaction], [labels.type, typeLabel], [labels.location, property.area || "—"], [labels.area, `${property.areaSizeValue || property.areaSize || "—"} م²`], [labels.rooms, property.bedrooms || "—"], [labels.baths, property.bathrooms || "—"], [labels.finishing, finishingLabel], [labels.project, property.project || "—"]].map(([k, v], i) => <div key={i}><small>{k}</small><strong>{v}</strong></div>)}
                    </div>
                    <div className="property-detail-description"><h3>{labels.description}</h3><p>{property.description || (ar ? "لا يوجد وصف إضافي لهذا العقار." : "No additional description.")}</p></div>
                    <button className="property-submit property-edit-button" onClick={() => onEdit(property.id)}>{labels.edit}<Icon name="edit" size={16} /></button>
                </article>
                <article className="property-detail-panel"><h2>{labels.marketing}</h2><div className="property-metric-grid">{[[labels.ads, "—"], [labels.views, "—"], [labels.reactions, "—"]].map(([k, v]) => <div key={k}><strong>{v}</strong><small>{k}</small></div>)}</div><p className="property-data-note">{labels.noData}</p></article>
                <article className="property-detail-panel"><h2>{labels.interactions}</h2><div className="property-empty compact"><Icon name="message-circle" size={22} /><p>{labels.noData}</p></div></article>
                <article className="property-detail-panel"><h2>{labels.activity}</h2><div className="property-activity-item"><span className="activity-dot" /><div><strong>{labels.created}</strong><small>{new Date(property.id).toLocaleString(ar ? "ar-EG" : "en-US")}</small></div></div><p className="property-data-note">{labels.noActivity}</p></article>
            </div>
        </section>
    );
}

function AreasPanel({ t, lang }) {
    return (
        <section className="panel areas-panel">
            <div className="panel-heading">
                <div>
                    <div className="panel-kicker">{lang === "ar" ? "تحليل المناطق" : "LOCATION INSIGHTS"}</div>
                    <h2>{t.popular}</h2>
                    <p>{t.popularSub}</p>
                </div>
                <div className="trend-chip"><Icon name="trend" size={14} /> {lang === "ar" ? "الأكثر طلباً" : "Top demand"}</div>
            </div>

            <div className="areas-list">
                {popularAreas.map((area, index) => (
                    <div className="area-row" key={area.name} style={{ animationDelay: `${index * 65}ms` }}>
                        <div className="area-meta">
                            <div className="area-name">
                                <span className="area-rank">0{index + 1}</span>
                                <strong>{area.name}</strong>
                            </div>
                            <strong className="area-value">{area.value}%</strong>
                        </div>
                        <div className="area-track">
                            <span style={{ width: `${area.value}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Dashboard({ lang, setActive }) {
    const isArabic = lang === "ar";
    const [period, setPeriod] = useState("30");
    const [focusedStat, setFocusedStat] = useState(null);

    useEffect(() => {
        if (focusedStat === null) return undefined;
        document.body.classList.add("stat-focus-active");
        const close = () => setFocusedStat(null);
        const handleOutside = (event) => {
            if (!event.target.closest(".stat-card-focused")) close();
        };
        const handleKey = (event) => {
            if (event.key === "Escape") close();
        };
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.body.classList.remove("stat-focus-active");
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleKey);
        };
    }, [focusedStat]);

    const periodData = {
        "7": { views: "4,820", interactions: "86", interested: "3", published: "8", change: "+8.4%" },
        "30": { views: "18,450", interactions: "326", interested: "9", published: "28", change: "+18.5%" },
        "90": { views: "52,680", interactions: "914", interested: "24", published: "73", change: "+26.2%" },
    };
    const data = periodData[period];

    const stats = [
        {
            title: isArabic ? "العقارات النشطة" : "Active properties",
            value: "12",
            change: isArabic ? "متاحة للتسويق" : "Ready to market",
            icon: "file",
            tone: "emerald",
            caption: isArabic ? "إجمالي العقارات المتاحة حاليًا" : "Properties currently available",
        },
        {
            title: isArabic ? "الإعلانات المنشورة" : "Published ads",
            value: data.published,
            change: data.change,
            icon: "send",
            tone: "blue",
            caption: isArabic ? "خلال الفترة المحددة" : "Within selected period",
        },
        {
            title: isArabic ? "التفاعلات الجديدة" : "New interactions",
            value: data.interactions,
            change: data.change,
            icon: "message-circle",
            tone: "violet",
            caption: isArabic ? "تعليقات وتفاعلات مستلمة" : "Comments and interactions received",
        },
        {
            title: isArabic ? "عملاء مهتمون" : "Interested customers",
            value: data.interested,
            change: isArabic ? "اهتمام واضح" : "Clear buying interest",
            icon: "users",
            tone: "amber",
            caption: isArabic ? "تم تحديدهم بتحليل الذكاء الاصطناعي" : "Identified by AI analysis",
        },
    ];

    const interactions = [
        {
            id: 1,
            initials: "م ع",
            name: isArabic ? "محمد ع." : "Mohamed A.",
            platform: "Facebook",
            property: isArabic ? "شقة في التجمع الخامس" : "Apartment in New Cairo",
            comment: isArabic ? "هل الشقة متاحة للمعاينة؟" : "Is the apartment available for viewing?",
            interest: "hot",
            time: isArabic ? "منذ 12 دقيقة" : "12 min ago",
        },
        {
            id: 2,
            initials: "س م",
            name: isArabic ? "سارة م." : "Sarah M.",
            platform: "Instagram",
            property: isArabic ? "فيلا في الشيخ زايد" : "Villa in Sheikh Zayed",
            comment: isArabic ? "ممكن تفاصيل أكتر عن السعر؟" : "Could you share more details about the price?",
            interest: "warm",
            time: isArabic ? "منذ 35 دقيقة" : "35 min ago",
        },
        {
            id: 3,
            initials: "ع خ",
            name: isArabic ? "عمر خ." : "Omar K.",
            platform: "Facebook",
            property: isArabic ? "شقة في العاصمة الإدارية" : "Apartment in New Administrative Capital",
            comment: isArabic ? "هل فيه وحدات بمساحة أكبر؟" : "Are larger units available?",
            interest: "hot",
            time: isArabic ? "منذ ساعة" : "1 hour ago",
        },
    ];

    const interestedCustomers = [
        { id: 1, name: isArabic ? "محمد ع." : "Mohamed A.", property: isArabic ? "شقة · التجمع الخامس" : "Apartment · New Cairo", score: 94 },
        { id: 2, name: isArabic ? "عمر خ." : "Omar K.", property: isArabic ? "شقة · العاصمة الإدارية" : "Apartment · New Capital", score: 88 },
        { id: 3, name: isArabic ? "سارة م." : "Sarah M.", property: isArabic ? "فيلا · الشيخ زايد" : "Villa · Sheikh Zayed", score: 81 },
    ];

    const topProperties = [
        { id: 1, title: isArabic ? "شقة بالتجمع الخامس" : "New Cairo apartment", area: isArabic ? "القاهرة الجديدة" : "New Cairo", interactions: 42, ads: 2, tone: "emerald" },
        { id: 2, title: isArabic ? "فيلا بالشيخ زايد" : "Sheikh Zayed villa", area: isArabic ? "الشيخ زايد" : "Sheikh Zayed", interactions: 29, ads: 3, tone: "blue" },
        { id: 3, title: isArabic ? "دوبلكس بالعاصمة" : "New Capital duplex", area: isArabic ? "العاصمة الإدارية" : "New Capital", interactions: 18, ads: 1, tone: "violet" },
    ];

    const alerts = [
        {
            id: 1,
            type: "warning",
            title: isArabic ? "تعذر نشر إعلان" : "Ad publishing failed",
            description: isArabic ? "راجع اتصال حسابك بالمنصة وحاول مرة أخرى." : "Check your connected account and try again.",
            time: isArabic ? "منذ 20 دقيقة" : "20 min ago",
        },
        {
            id: 2,
            type: "success",
            title: isArabic ? "عميل أظهر اهتمامًا مرتفعًا" : "High-interest customer detected",
            description: isArabic ? "تم رصد تعليق جاد على إعلان شقة بالتجمع." : "A high-intent comment was detected on a New Cairo ad.",
            time: isArabic ? "منذ 48 دقيقة" : "48 min ago",
        },
        {
            id: 3,
            type: "info",
            title: isArabic ? "تم نشر إعلان بنجاح" : "Ad published successfully",
            description: isArabic ? "إعلان فيلا الشيخ زايد أصبح متاحًا على Instagram." : "Sheikh Zayed villa ad is now live on Instagram.",
            time: isArabic ? "منذ ساعتين" : "2 hours ago",
        },
    ];

    const interestLabel = (level) => {
        if (isArabic) return level === "hot" ? "اهتمام مرتفع" : "اهتمام متوسط";
        return level === "hot" ? "High interest" : "Medium interest";
    };

    return (
        <div className="dashboard-page">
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
                    <button className="welcome-action" onClick={() => setActive("properties")}>
                        <span className="action-icon"><Icon name="plus" size={16} /></span>
                        <span>{isArabic ? "إضافة عقار" : "Add property"}</span>
                        <Icon name="arrow" size={16} />
                    </button>
                </div>
            </section>

            <section className="stats-grid dashboard-stats-grid">
                {stats.map((stat, index) => (
                    <article
                        className={`stat-card ${focusedStat === stat.title ? "stat-card-focused" : ""}`}
                        key={stat.title}
                        style={{ animationDelay: `${index * 70}ms` }}
                        role="button"
                        tabIndex={0}
                        onClick={() => setFocusedStat((current) => (current === stat.title ? null : stat.title))}
                        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setFocusedStat((current) => (current === stat.title ? null : stat.title)); } }}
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
                    </article>
                ))}
            </section>

            <section className="dashboard-insights-grid">
                <article className="panel marketing-panel">
                    <div className="panel-heading">
                        <div>
                            <div className="panel-kicker">{isArabic ? "نظرة على التسويق" : "MARKETING OVERVIEW"}</div>
                            <h2>{isArabic ? "أداء الإعلانات" : "Marketing performance"}</h2>
                            <p>{isArabic ? "ملخص أداء المحتوى المنشور على حساباتك" : "A summary of your published content performance"}</p>
                        </div>
                        <span className="panel-heading-icon"><Icon name="trend" size={18} /></span>
                    </div>
                    <div className="marketing-summary">
                        <div className="marketing-total">
                            <span>{isArabic ? "إجمالي المشاهدات" : "Total views"}</span>
                            <strong>{data.views}</strong>
                            <small><Icon name="trend" size={12} /> {isArabic ? "خلال الفترة المحددة" : "In selected period"}</small>
                        </div>
                        <div className="marketing-total secondary">
                            <span>{isArabic ? "إجمالي التفاعلات" : "Total interactions"}</span>
                            <strong>{data.interactions}</strong>
                            <small>{isArabic ? "من كل المنصات المتصلة" : "Across connected platforms"}</small>
                        </div>
                    </div>
                    <div className="platform-performance">
                        <div className="platform-performance-heading">
                            <strong>{isArabic ? "الأداء حسب المنصة" : "Performance by platform"}</strong>
                            <span>{isArabic ? "مؤشر التفاعل" : "Engagement share"}</span>
                        </div>
                        <div className="platform-row">
                            <div className="platform-meta"><span className="platform-dot facebook-dot" /> Facebook <strong>58%</strong></div>
                            <div className="platform-track"><span className="platform-fill facebook-fill" style={{ width: "58%" }} /></div>
                        </div>
                        <div className="platform-row">
                            <div className="platform-meta"><span className="platform-dot instagram-dot" /> Instagram <strong>42%</strong></div>
                            <div className="platform-track"><span className="platform-fill instagram-fill" style={{ width: "42%" }} /></div>
                        </div>
                        <small className="dashboard-data-note">{isArabic ? "بيانات توضيحية للواجهة؛ المؤشرات الفعلية تعتمد على ما توفره كل منصة من صلاحيات وبيانات." : "Demo interface data. Actual metrics depend on each platform's available permissions and data."}</small>
                    </div>
                </article>

                <article className="panel top-properties-panel">
                    <div className="panel-heading">
                        <div>
                            <div className="panel-kicker">{isArabic ? "الأفضل أداءً" : "TOP PERFORMERS"}</div>
                            <h2>{isArabic ? "العقارات الأكثر جذبًا" : "Top-performing properties"}</h2>
                            <p>{isArabic ? "العقارات التي حصلت على أكبر تفاعل" : "Properties receiving the most interactions"}</p>
                        </div>
                        <button className="view-all-button" onClick={() => setActive("properties")}>
                            {isArabic ? "كل العقارات" : "All properties"} <Icon name="arrow" size={14} />
                        </button>
                    </div>
                    <div className="top-property-list">
                        {topProperties.map((property, index) => (
                            <div className="top-property-row" key={property.id}>
                                <span className={`property-rank rank-${property.tone}`}>0{index + 1}</span>
                                <div className="top-property-copy">
                                    <strong>{property.title}</strong>
                                    <small>{property.area} · {property.ads} {isArabic ? "إعلانات" : "ads"}</small>
                                </div>
                                <div className="top-property-count">
                                    <strong>{property.interactions}</strong>
                                    <small>{isArabic ? "تفاعل" : "interactions"}</small>
                                </div>
                            </div>
                        ))}
                    </div>
                </article>
            </section>

            <section className="dashboard-activity-grid">
                <article className="panel interactions-panel">
                    <div className="panel-heading">
                        <div>
                            <div className="panel-kicker">{isArabic ? "مباشر من المنصات" : "LATEST FROM YOUR CHANNELS"}</div>
                            <h2>{isArabic ? "أحدث التفاعلات والتعليقات" : "Latest interactions"}</h2>
                            <p>{isArabic ? "تابع ما يقوله الناس على إعلاناتك" : "See what people are saying about your ads"}</p>
                        </div>
                        <span className="view-all-button dashboard-coming-soon">
                            {isArabic ? "تحديثات تلقائية" : "Automatic updates"}
                        </span>
                    </div>
                    <div className="dashboard-interaction-list">
                        {interactions.map((item) => (
                            <div className="dashboard-interaction" key={item.id}>
                                <div className={`dashboard-avatar avatar-${item.id}`}>{item.initials}</div>
                                <div className="dashboard-interaction-content">
                                    <div className="dashboard-interaction-top">
                                        <strong>{item.name}</strong>
                                        <span className={`interest-pill interest-${item.interest}`}>{interestLabel(item.interest)}</span>
                                    </div>
                                    <small>{item.platform} · {item.property}</small>
                                    <p>“{item.comment}”</p>
                                    <time>{item.time}</time>
                                </div>
                            </div>
                        ))}
                    </div>
                </article>

                <article className="panel interested-panel">
                    <div className="panel-heading">
                        <div>
                            <div className="panel-kicker">{isArabic ? "فرص تستحق المتابعة" : "POTENTIAL OPPORTUNITIES"}</div>
                            <h2>{isArabic ? "العملاء الأكثر اهتمامًا" : "Most interested customers"}</h2>
                            <p>{isArabic ? "حسب تحليل مستوى الاهتمام" : "Ranked by detected interest"}</p>
                        </div>
                        <span className="view-all-button dashboard-coming-soon">
                            {isArabic ? "تحليل ذكي في الخلفية" : "Background AI analysis"}
                        </span>
                    </div>
                    <div className="interested-customer-list">
                        {interestedCustomers.map((customer) => (
                            <div className="interested-customer-row" key={customer.id}>
                                <div className="customer-mini-avatar"><Icon name="users" size={16} /></div>
                                <div className="interested-customer-copy">
                                    <strong>{customer.name}</strong>
                                    <small>{customer.property}</small>
                                </div>
                                <div className="customer-score">
                                    <strong>{customer.score}%</strong>
                                    <small>{isArabic ? "اهتمام" : "Interest"}</small>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="ai-insight-note">
                        <span>{isArabic ? "التصنيف مبدئي ويعتمد على نصوص التفاعلات المتاحة، ويظل قرار المتابعة للبروكر." : "Classification is indicative and based on available interaction text. The broker decides whom to follow up with."}</span>
                    </div>
                </article>
            </section>

            <section className="panel dashboard-alerts-panel">
                <div className="panel-heading">
                    <div>
                        <div className="panel-kicker">{isArabic ? "مركز المتابعة" : "WORKSPACE ACTIVITY"}</div>
                        <h2>{isArabic ? "التنبيهات وآخر النشاط" : "Alerts & recent activity"}</h2>
                        <p>{isArabic ? "أحداث تحتاج انتباهك أو توضح ما تم على حسابك" : "Important events and updates across your workspace"}</p>
                    </div>
                    <span className="view-all-button dashboard-coming-soon">
                        {isArabic ? "آخر أحداث المنصة" : "Latest workspace events"}
                    </span>
                </div>
                <div className="dashboard-alert-list">
                    {alerts.map((alert) => (
                        <div className="dashboard-alert-row" key={alert.id}>
                            <span className={`dashboard-alert-icon alert-${alert.type}`}><Icon name={alert.type === "warning" ? "shield" : alert.type === "success" ? "target" : "bell"} size={17} /></span>
                            <div className="dashboard-alert-copy">
                                <strong>{alert.title}</strong>
                                <p>{alert.description}</p>
                            </div>
                            <time>{alert.time}</time>
                        </div>
                    ))}
                </div>
            </section>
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

const DEMO_PLATFORM_PAGES = {
    facebook: [
        { value: "facebook-demo-1", label: "صفحة عقارات تجريبية 1", en: "Demo real estate page 1" },
        { value: "facebook-demo-2", label: "صفحة عقارات تجريبية 2", en: "Demo real estate page 2" },
    ],
    instagram: [
        { value: "instagram-demo-1", label: "@broker.realestate (تجريبي)", en: "@broker.realestate (demo)" },
        { value: "instagram-demo-2", label: "@aqarly.broker (تجريبي)", en: "@aqarly.broker (demo)" },
    ],
    tiktok: [
        { value: "tiktok-demo-1", label: "@broker.tiktok (تجريبي)", en: "@broker.tiktok (demo)" },
    ],
    x: [
        { value: "x-demo-1", label: "@broker_realestate (تجريبي)", en: "@broker_realestate (demo)" },
    ],
};

function PlatformLogo({ platform, size = 19 }) {
    const common = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true, focusable: "false" };

    if (platform === "facebook") {
        return <svg {...common}><path fill="currentColor" d="M13.45 21v-8.18h2.75l.41-3.2h-3.16V7.58c0-.93.26-1.56 1.59-1.56h1.69V3.16c-.29-.04-1.29-.12-2.46-.12-2.44 0-4.11 1.49-4.11 4.23v2.35H7.4v3.2h2.76V21h3.29Z" /></svg>;
    }

    if (platform === "instagram") {
        return <svg {...common} viewBox="0 0 24 24"><defs><linearGradient id="aqarly-instagram-gradient" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse"><stop stopColor="#FFB347" /><stop offset=".48" stopColor="#E1306C" /><stop offset="1" stopColor="#833AB4" /></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="url(#aqarly-instagram-gradient)" strokeWidth="2.2" /><circle cx="12" cy="12" r="4.1" fill="none" stroke="url(#aqarly-instagram-gradient)" strokeWidth="2.2" /><circle cx="17.55" cy="6.65" r="1.25" fill="#E1306C" /></svg>;
    }

    if (platform === "tiktok") {
        return <svg {...common} viewBox="0 0 24 24"><path fill="#25F4EE" d="M14.1 3h3.05c.18 1.55 1.05 2.9 2.85 3.62v3.1a8.4 8.4 0 0 1-3.08-1.15v6.2a6.1 6.1 0 1 1-6.1-6.1c.39 0 .76.04 1.13.11v3.2a2.96 2.96 0 1 0 1.02 2.23V3Z" transform="translate(-1 0)" /><path fill="#FE2C55" d="M14.1 3h3.05c.18 1.55 1.05 2.9 2.85 3.62v3.1a8.4 8.4 0 0 1-3.08-1.15v6.2a6.1 6.1 0 1 1-6.1-6.1c.39 0 .76.04 1.13.11v3.2a2.96 2.96 0 1 0 1.02 2.23V3Z" transform="translate(0.7 0)" /><path fill="#fff" d="M14.1 3h3.05c.18 1.55 1.05 2.9 2.85 3.62v3.1a8.4 8.4 0 0 1-3.08-1.15v6.2a6.1 6.1 0 1 1-6.1-6.1c.39 0 .76.04 1.13.11v3.2a2.96 2.96 0 1 0 1.02 2.23V3Z" /></svg>;
    }

    return <svg {...common}><path fill="currentColor" d="M18.9 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.22-6.83-5.98 6.83H2.28l7.73-8.83L1.87 2.25h6.83l4.72 6.24 5.48-6.24Zm-1.16 17.52h1.83L7.48 4.12H5.52l12.22 15.65Z" /></svg>;
}

function MarketingAds({ lang, properties, campaigns, onSaveCampaign, onUpdateCampaign, onDeleteCampaign, onGoToProperties }) {
    const ar = lang === "ar";
    const [selectedPropertyId, setSelectedPropertyId] = useState(() => String(properties[0]?.id || ""));
    const [postType, setPostType] = useState("organic");
    const [platforms, setPlatforms] = useState(["facebook", "instagram"]);
    const [budget, setBudget] = useState("300");
    const [duration, setDuration] = useState("7");
    const [caption, setCaption] = useState(() => createSuggestedAdCopy(properties[0] || null, lang === "ar"));
    const [approved, setApproved] = useState(false);
    const [generated, setGenerated] = useState(() => Boolean(properties[0]));
    const [notice, setNotice] = useState("");
    const [mobileTab, setMobileTab] = useState("builder");
    const [editingCampaignId, setEditingCampaignId] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [showAccounts, setShowAccounts] = useState(false);
    const [demoConnectedAccounts, setDemoConnectedAccounts] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem("aqarly_marketing_demo_accounts") || "{}");
            return { facebook: false, instagram: false, tiktok: false, x: false, ...saved };
        } catch {
            return { facebook: false, instagram: false, tiktok: false, x: false };
        }
    });
    const [selectedPages, setSelectedPages] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("aqarly_marketing_selected_pages") || "{}");
        } catch {
            return {};
        }
    });
    const [publishMode, setPublishMode] = useState("now");
    const [previewMediaItems, setPreviewMediaItems] = useState([]);
    const [previewMediaIndex, setPreviewMediaIndex] = useState(0);
    const [scheduleAt, setScheduleAt] = useState(() => {
        const nextHour = new Date(Date.now() + 60 * 60 * 1000);
        return new Date(nextHour.getTime() - nextHour.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    });

    useEffect(() => {
        try { localStorage.setItem("aqarly_marketing_demo_accounts", JSON.stringify(demoConnectedAccounts)); } catch (error) { console.error("Could not save demo account states:", error); }
    }, [demoConnectedAccounts]);

    useEffect(() => {
        try { localStorage.setItem("aqarly_marketing_selected_pages", JSON.stringify(selectedPages)); } catch (error) { console.error("Could not save selected demo pages:", error); }
    }, [selectedPages]);

    const selectedProperty = properties.find((property) => String(property.id) === selectedPropertyId) || properties[0] || null;

    useEffect(() => {
        let cancelled = false;
        const temporaryUrls = [];

        const loadPreviewMedia = async () => {
            const items = getPropertyMediaItems(selectedProperty);
            const resolved = await Promise.all(items.map(async (item) => {
                let previewUrl = item.dataUrl || item.url || item.previewUrl || "";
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
        accountNote: "ربط الصفحات والنشر الفعلي سيتم تفعيله عبر الـBackend وصلاحيات المنصات.",
        type: "نوع النشر", organic: "بوست عادي", sponsored: "إعلان ممول",
        organicHint: "نشر مجاني على الصفحة المرتبطة", sponsoredHint: "حملة مدفوعة بميزانية ومدة تحددهما",
        budget: "الميزانية اليومية (جنيه)", duration: "مدة الحملة (أيام)",
        copy: "نص الإعلان", generate: "تجهيز مسودة الإعلان", regenerate: "إعادة تجهيز المسودة",
        copyHint: "تقدر تعدّل النص قبل اعتماده.", autoGenerated: "دي مسودة أولية مبنية على بيانات العقار كنموذج واجهة؛ خدمة توليد المحتوى بالذكاء الاصطناعي هتتربط بالباك إند.", approval: "راجعت المحتوى وأوافق على تجهيزه للنشر.",
        save: "اعتماد وتجهيز للنشر", needApproval: "راجع النص وحدد موافقتك قبل تجهيز الإعلان.",
        needPlatform: "اختار منصة واحدة على الأقل.", needMedia: "أضف صورة أو فيديو واحدًا على الأقل للعقار قبل اعتماد الإعلان.", noProperties: "لازم تضيف عقار الأول قبل ما تجهز إعلان.",
        addProperty: "إضافة عقار", preview: "معاينة الإعلان", previewTag: "معاينة فقط — لم يتم النشر",
        campaigns: "الإعلانات المجهزة", campaignsSub: "مسوداتك المعتمدة والجاهزة للربط والنشر.",
        noCampaigns: "لسه مفيش إعلانات مجهزة. ابدأ بإنشاء أول إعلان لعقار عندك.",
        ready: "جاهز للنشر بعد ربط الحساب", organicLabel: "بوست عادي", sponsoredLabel: "ممـول",
        monitoring: "بعد النشر الفعلي، AQARY هتبدأ تتابع التعليقات والتفاعلات تلقائيًا في الخلفية.",
        saved: "تم حفظ الإعلان كمسودة جاهزة. النشر الفعلي يبدأ بعد ربط الحسابات والـBackend.",
        generated: "تم تجهيز نص مقترح قابل للتعديل. هذا نموذج واجهة لحين ربط خدمة الذكاء الاصطناعي.",
        noText: "اكتب نص الإعلان أو جهّز مسودة تلقائية أولًا.",
        propertyLabel: "العقار", date: "تاريخ التجهيز", connect: "حالة الحسابات",
        selectPlatform: "حدد المنصات التي تريد النشر عليها",
        mobileSetup: "الإعداد",
        mobilePreview: "المعاينة",
        mobileAutomation: "الأتمتة",
        mobileCampaigns: "إعلاناتي",
        accountsTitle: "حسابات النشر والصفحات",
        accountsHint: "اختبر اختيار الصفحة لكل منصة. الربط الحقيقي سيتم عبر تسجيل الدخول الآمن من الـBackend.",
        manageAccounts: "إدارة الحسابات والصفحات",
        demoConnected: "معاينة الربط مفعّلة",
        notConnected: "غير مربوط",
        tryConnection: "اختبار واجهة الربط",
        resetConnection: "إلغاء المعاينة",
        choosePage: "صفحة النشر",
        selectPage: "اختر صفحة تجريبية",
        demoOnly: "بيانات تجريبية للواجهة فقط — لم يتم الاتصال بأي حساب فعلي.",
        timing: "موعد النشر",
        publishNow: "بعد الموافقة وربط الحساب",
        schedule: "جدولة النشر",
        scheduleDate: "تاريخ ووقت النشر",
        invalidSchedule: "اختار موعدًا في المستقبل لجدولة الإعلان.",
        saveDraft: "حفظ كمسودة",
        draft: "مسودة",
        scheduled: "مجدول",
        published: "تم النشر",
        failed: "فشل النشر",
        readyStatus: "جاهز بعد ربط الحساب",
        scheduledFor: "موعد النشر",
        monitoringWaiting: "مراقبة التفاعلات ستبدأ بعد تأكيد النشر الفعلي.",
        monitoringActive: "مراقبة التفاعلات نشطة لهذا المنشور.",
        monitoringFailed: "لم يبدأ رصد التفاعلات لأن النشر لم يكتمل.",
        connectSummary: "حسابات في وضع المعاينة",
        editCampaign: "تعديل الإعلان", deleteCampaign: "حذف الإعلان",
        confirmDelete: "متأكد إنك عايز تحذف الإعلان ده؟", confirmDeleteAction: "تأكيد الحذف", cancelDelete: "إلغاء",
        updateCampaign: "حفظ التعديلات", editingCampaign: "تعديل إعلان موجود", cancelEdit: "إلغاء التعديل",
        propertyAds: "إعلانات العقار", adsCount: "إعلان",
        editSaved: "تم حفظ تعديلات الإعلان بنجاح.", deleted: "تم حذف الإعلان من قائمتك."
    } : {
        eyebrow: "MARKETING WORKSPACE", title: "Turn your properties into publish-ready ads",
        subtitle: "Prepare the ad content, review it and choose where it should be published.",
        create: "Create a new ad", property: "Property to promote", choose: "Choose one of your properties",
        platforms: "Publishing platforms", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", x: "X (Twitter)",
        accountNote: "Page connection and actual publishing will be enabled through the backend and platform permissions.",
        type: "Publishing type", organic: "Organic post", sponsored: "Sponsored ad",
        organicHint: "A regular post on your connected page", sponsoredHint: "A paid campaign with a budget and duration",
        budget: "Daily budget (EGP)", duration: "Campaign duration (days)",
        copy: "Ad copy", generate: "Prepare ad draft", regenerate: "Regenerate draft",
        copyHint: "You can edit the copy before approving it.", autoGenerated: "This is a frontend draft based on property details. The actual AI content-generation service will be connected through the backend.", approval: "I reviewed the content and approve preparing it for publishing.",
        save: "Approve and prepare for publishing", needApproval: "Review the copy and approve it before preparing the ad.",
        needPlatform: "Choose at least one platform.", needMedia: "Add at least one property photo or video before approving the ad.", noProperties: "Add a property before creating an ad.",
        addProperty: "Add property", preview: "Ad preview", previewTag: "Preview only — not published",
        campaigns: "Prepared ads", campaignsSub: "Approved drafts waiting for platform connection and publishing.",
        noCampaigns: "No ads prepared yet. Create the first ad for one of your properties.",
        ready: "Ready after account connection", organicLabel: "Organic post", sponsoredLabel: "Sponsored",
        monitoring: "After actual publishing, AQARY will monitor comments and interactions automatically in the background.",
        saved: "The ad was saved as a ready draft. Actual publishing starts after account and backend connection.",
        generated: "An editable suggested caption was prepared. This is a frontend preview until the AI service is connected.",
        noText: "Write the ad copy or prepare a draft first.",
        propertyLabel: "Property", date: "Prepared on", connect: "Account status",
        selectPlatform: "Choose where you want to publish",
        mobileSetup: "Setup",
        mobilePreview: "Preview",
        mobileAutomation: "Automation",
        mobileCampaigns: "My ads",
        accountsTitle: "Publishing accounts & pages",
        accountsHint: "Preview page selection for each platform. Real connection will use secure backend sign-in.",
        manageAccounts: "Manage accounts & pages",
        demoConnected: "Connection preview enabled",
        notConnected: "Not connected",
        tryConnection: "Preview connection flow",
        resetConnection: "Reset preview",
        choosePage: "Publishing page",
        selectPage: "Choose a demo page",
        demoOnly: "Demo interface data only — no real social account is connected.",
        timing: "Publishing time",
        publishNow: "After approval & account connection",
        schedule: "Schedule publishing",
        scheduleDate: "Publishing date and time",
        invalidSchedule: "Choose a future date and time to schedule this ad.",
        saveDraft: "Save as draft",
        draft: "Draft",
        scheduled: "Scheduled",
        published: "Published",
        failed: "Publishing failed",
        readyStatus: "Ready after account connection",
        scheduledFor: "Scheduled for",
        monitoringWaiting: "Interaction monitoring starts after publishing is confirmed.",
        monitoringActive: "Interaction monitoring is active for this post.",
        monitoringFailed: "Monitoring has not started because publishing did not complete.",
        connectSummary: "accounts in preview mode",
        editCampaign: "Edit ad", deleteCampaign: "Delete ad",
        confirmDelete: "Are you sure you want to delete this ad?", confirmDeleteAction: "Confirm delete", cancelDelete: "Cancel",
        updateCampaign: "Save changes", editingCampaign: "Edit existing ad", cancelEdit: "Cancel editing",
        propertyAds: "Property ads", adsCount: "ads",
        editSaved: "Ad changes saved successfully.", deleted: "The ad was removed from your list."
    };

    const typeLabels = {
        apartment: ar ? "شقة" : "Apartment", villa: ar ? "فيلا" : "Villa",
        duplex: ar ? "دوبلكس" : "Duplex", chalet: ar ? "شاليه" : "Chalet",
        commercial: ar ? "عقار تجاري" : "Commercial property"
    };

    const toggleDemoConnection = (platformId) => {
        const nextValue = !demoConnectedAccounts[platformId];
        const firstPage = DEMO_PLATFORM_PAGES[platformId]?.[0]?.value || "";
        setDemoConnectedAccounts((current) => ({ ...current, [platformId]: nextValue }));
        setSelectedPages((current) => ({ ...current, [platformId]: nextValue ? (current[platformId] || firstPage) : "" }));
        setNotice(text.demoOnly);
    };

    const platformPageSummary = (campaign) => (campaign.platforms || []).map((platform) => {
        const pageId = campaign.selectedPages?.[platform];
        const page = DEMO_PLATFORM_PAGES[platform]?.find((item) => item.value === pageId);
        return page ? `${platformLabel(platform)}: ${ar ? page.label : page.en}` : null;
    }).filter(Boolean);

    const makeSuggestedCopy = () => {
        if (!selectedProperty) return;
        setCaption(createSuggestedAdCopy(selectedProperty, ar));
        setGenerated(true);
        setApproved(false);
        setNotice(text.generated);
    };

    const togglePlatform = (platform) => {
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
        setEditingCampaignId(campaign.id);
        setSelectedPropertyId(String(campaign.propertyId || properties.find((property) => property.title === campaign.propertyTitle)?.id || properties[0]?.id || ""));
        setPostType(campaign.postType || "organic");
        setPlatforms(Array.isArray(campaign.platforms) && campaign.platforms.length ? [...campaign.platforms] : ["facebook"]);
        setBudget(String(campaign.budget || 300));
        setDuration(String(campaign.duration || 7));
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

    const saveCampaign = (status) => {
        if (!selectedProperty || !caption.trim()) {
            setNotice(text.noText);
            return;
        }
        if (platforms.length === 0) {
            setNotice(text.needPlatform);
            return;
        }
        const propertyMedia = getPropertyMediaItems(selectedProperty);
        if (status !== "draft" && propertyMedia.length === 0) {
            setNotice(text.needMedia);
            setMobileTab("builder");
            return;
        }
        if (status !== "draft" && !approved) {
            setNotice(text.needApproval);
            return;
        }
        if (status === "scheduled") {
            const scheduledTimestamp = new Date(scheduleAt).getTime();
            if (!scheduleAt || Number.isNaN(scheduledTimestamp) || scheduledTimestamp <= Date.now()) {
                setNotice(text.invalidSchedule);
                return;
            }
        }

        const selectedPageMap = platforms.reduce((result, platform) => {
            if (selectedPages[platform]) result[platform] = selectedPages[platform];
            return result;
        }, {});
        const existingCampaign = campaigns.find((campaign) => String(campaign.id) === String(editingCampaignId));
        const savedCampaign = {
            ...(existingCampaign || {}),
            id: editingCampaignId ?? Date.now(),
            propertyId: selectedProperty.id,
            propertyTitle: selectedProperty.title,
            propertyArea: selectedProperty.area,
            propertyMediaCount: propertyMedia.length,
            propertyPhotoCount: propertyMedia.filter((item) => !isVideoMedia(item)).length,
            propertyVideoCount: propertyMedia.filter((item) => isVideoMedia(item)).length,
            platforms: [...platforms],
            selectedPages: selectedPageMap,
            postType,
            publishMode: status === "scheduled" ? "scheduled" : "now",
            scheduleAt: status === "scheduled" ? new Date(scheduleAt).getTime() : null,
            budget: postType === "sponsored" ? Number(budget) : null,
            duration: postType === "sponsored" ? Number(duration) : null,
            caption: caption.trim(),
            status,
            monitoringStatus: "waiting",
            createdAt: existingCampaign?.createdAt || Date.now(),
            updatedAt: Date.now()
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
        setNotice(editingCampaignId !== null ? text.editSaved : status === "draft" ? text.draft : status === "scheduled" ? text.scheduled : text.saved);
        setMobileTab("campaigns");
    };
    const handleSave = (event) => {
        event.preventDefault();
        saveCampaign(publishMode === "scheduled" ? "scheduled" : "ready");
    };

    const handleSaveDraft = () => saveCampaign("draft");
    const formatDate = (value) => new Date(value).toLocaleDateString(ar ? "ar-EG" : "en-US", { day: "numeric", month: "short", year: "numeric" });
    const platformNames = {
        facebook: "Facebook",
        instagram: "Instagram",
        tiktok: "TikTok",
        x: ar ? "X (تويتر)" : "X (Twitter)",
    };
    const platformLabel = (platform) => platformNames[platform] || platform;
    const campaignStatusLabel = (status) => ({
        draft: text.draft,
        scheduled: text.scheduled,
        published: text.published,
        failed: text.failed,
        ready: text.readyStatus,
    }[status] || text.readyStatus);
    const campaignMonitoringText = (campaign) => campaign.status === "published"
        ? text.monitoringActive
        : campaign.status === "failed"
            ? text.monitoringFailed
            : text.monitoringWaiting;
    const connectedPreviewCount = Object.values(demoConnectedAccounts).filter(Boolean).length;
    const minScheduleDateTime = (() => {
        const now = new Date();
        return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    })();
    const currentPreviewMedia = previewMediaItems[previewMediaIndex] || previewMediaItems[0] || null;
    const previewPhotoCount = previewMediaItems.filter((item) => !isVideoMedia(item)).length;
    const previewVideoCount = previewMediaItems.filter((item) => isVideoMedia(item)).length;
    const campaignGroups = campaigns.reduce((groups, campaign) => {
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
                        <Icon name="send" size={16} /><span>{text.mobileCampaigns}</span><small>{campaigns.length}</small>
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
                                {MARKETING_PLATFORMS.map((platform) => (
                                    <label className={`marketing-platform-option ${platforms.includes(platform.id) ? "selected" : ""}`} key={platform.id}>
                                        <input type="checkbox" checked={platforms.includes(platform.id)} onChange={() => togglePlatform(platform.id)} />
                                        <span className={`marketing-platform-mark ${platform.id}`}><PlatformLogo platform={platform.id} size={20} /></span>
                                        <strong>{platform.id === "x" ? text.x : text[platform.id]}</strong>
                                        <span className="marketing-platform-check">{platforms.includes(platform.id) ? "✓" : "+"}</span>
                                    </label>
                                ))}
                            </div>
                            <button type="button" className="marketing-accounts-toggle" aria-expanded={showAccounts} onClick={() => setShowAccounts((value) => !value)}>
                                <span><Icon name="link" size={16} /> {text.manageAccounts}</span>
                                <span className="marketing-accounts-toggle-meta">{connectedPreviewCount}/4</span>
                                <Icon name={showAccounts ? "chevron-down" : "chevron"} size={16} />
                            </button>
                            {showAccounts && <div className="marketing-accounts-panel">
                                <p className="marketing-accounts-hint">{text.accountsHint}</p>
                                <div className="marketing-account-grid">
                                    {MARKETING_PLATFORMS.map((platform) => {
                                        const isPreviewConnected = Boolean(demoConnectedAccounts[platform.id]);
                                        const pageOptions = DEMO_PLATFORM_PAGES[platform.id] || [];
                                        return <article className="marketing-account-card" key={platform.id}>
                                            <div className="marketing-account-card-head">
                                                <span className={`marketing-platform-mark ${platform.id}`}><PlatformLogo platform={platform.id} size={19} /></span>
                                                <strong>{platform.id === "x" ? text.x : text[platform.id]}</strong>
                                                <span className={`marketing-account-status ${isPreviewConnected ? "preview-on" : "preview-off"}`}><i />{isPreviewConnected ? text.demoConnected : text.notConnected}</span>
                                            </div>
                                            <button type="button" className="marketing-connect-button" onClick={() => toggleDemoConnection(platform.id)}>
                                                {isPreviewConnected ? text.resetConnection : text.tryConnection}
                                            </button>
                                            <label className="marketing-page-select"><span>{text.choosePage}</span>
                                                <select value={selectedPages[platform.id] || ""} disabled={!isPreviewConnected} onChange={(event) => setSelectedPages((current) => ({ ...current, [platform.id]: event.target.value }))}>
                                                    <option value="">{text.selectPage}</option>
                                                    {pageOptions.map((page) => <option key={page.value} value={page.value}>{ar ? page.label : page.en}</option>)}
                                                </select>
                                            </label>
                                        </article>;
                                    })}
                                </div>
                                <small className="marketing-demo-disclaimer"><Icon name="info" size={14} /> {text.demoOnly}</small>
                            </div>}
                            <small className="marketing-account-note"><Icon name="shield" size={14} /> {text.accountNote}</small>
                        </div>

                        <div className="marketing-field"><span>{text.type}</span>
                            <div className="marketing-type-options">
                                <button type="button" className={postType === "organic" ? "active" : ""} onClick={() => { setPostType("organic"); setApproved(false); }}><strong>{text.organic}</strong><small>{text.organicHint}</small></button>
                                <button type="button" className={postType === "sponsored" ? "active" : ""} onClick={() => { setPostType("sponsored"); setApproved(false); }}><strong>{text.sponsored}</strong><small>{text.sponsoredHint}</small></button>
                            </div>
                        </div>

                        {postType === "sponsored" && <div className="marketing-paid-fields">
                            <label className="marketing-field"><span>{text.budget}</span><input type="number" min="1" value={budget} onChange={(event) => { setBudget(event.target.value); setApproved(false); }} required /></label>
                            <label className="marketing-field"><span>{text.duration}</span><input type="number" min="1" max="90" value={duration} onChange={(event) => { setDuration(event.target.value); setApproved(false); }} required /></label>
                        </div>}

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
                        {notice && <div className="marketing-notice"><Icon name="info" size={16} /> {notice}</div>}
                        <div className="marketing-form-actions">
                            <button className="marketing-primary-button marketing-submit" type="submit"><Icon name="check" size={17} /> {editingCampaignId !== null ? text.updateCampaign : publishMode === "scheduled" ? text.schedule : text.save}</button>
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

                <section className={`panel marketing-campaigns-panel marketing-mobile-pane ${mobileTab === "campaigns" ? "is-mobile-active" : ""}`}>
                    <div className="marketing-section-heading">
                        <div><span className="panel-kicker">YOUR CAMPAIGNS</span><h2>{text.campaigns}</h2><p>{text.campaignsSub}</p></div>
                        <span className="marketing-campaign-count">{campaigns.length}</span>
                    </div>
                    {notice && <div className="marketing-notice"><Icon name="info" size={16} /> {notice}</div>}
                    {campaigns.length === 0 ? (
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
                                        {group.items.map((campaign) => (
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
                                                    <span className={`marketing-ready-status status-${campaign.status || "ready"}`}>{campaignStatusLabel(campaign.status)}</span>
                                                    <small>{campaign.postType === "sponsored" ? `${text.sponsoredLabel} · ${campaign.budget} ${ar ? "ج.م/يوم" : "EGP/day"}` : text.organicLabel}</small>
                                                    <small>{text.date}: {formatDate(campaign.createdAt)}</small>
                                                    {campaign.scheduleAt && <small>{text.scheduledFor}: {new Date(campaign.scheduleAt).toLocaleString(ar ? "ar-EG" : "en-US", { dateStyle: "medium", timeStyle: "short" })}</small>}
                                                    <div className="marketing-campaign-actions">
                                                        <button type="button" className="marketing-campaign-action edit" onClick={() => handleEditCampaign(campaign)}><Icon name="edit" size={14} />{text.editCampaign}</button>
                                                        <button type="button" className="marketing-campaign-action delete" onClick={() => setConfirmDeleteId(campaign.id)}><Icon name="trash" size={14} />{text.deleteCampaign}</button>
                                                    </div>
                                                </div>
                                                <div className="marketing-campaign-monitor">{campaignMonitoringText(campaign)}</div>
                                                {confirmDeleteId === campaign.id && (
                                                    <div className="marketing-delete-confirm" role="group" aria-label={text.deleteCampaign}>
                                                        <span>{text.confirmDelete}</span>
                                                        <div>
                                                            <button type="button" className="confirm" onClick={() => { onDeleteCampaign(campaign.id); setConfirmDeleteId(null); if (String(editingCampaignId) === String(campaign.id)) setEditingCampaignId(null); setNotice(text.deleted); }}>{text.confirmDeleteAction}</button>
                                                            <button type="button" className="cancel" onClick={() => setConfirmDeleteId(null)}>{text.cancelDelete}</button>
                                                        </div>
                                                    </div>
                                                )}
                                            </article>
                                        ))}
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
        start: "ابدأ الآن",
        login: "تسجيل الدخول",
        haveAccount: "عندك حساب بالفعل؟",
        noAccount: "لسه معندكش حساب؟",
        createAccount: "إنشاء حساب جديد",
        loginTitle: "أهلاً بعودتك!",
        loginDescription: "سجّل دخولك وكمّل متابعة عملائك.",
        registerTitle: "ابدأ رحلتك مع AQARY",
        registerDescription: "أنشئ حسابك في خطوات بسيطة.",
        name: "الاسم بالكامل",
        namePlaceholder: "اكتب اسمك",
        email: "البريد الإلكتروني",
        emailPlaceholder: "example@email.com",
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
        demo: "هذه واجهة تجريبية حالياً. سيتم ربط تسجيل الدخول والحسابات الفعلية بالـBackend لاحقاً.",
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
        start: "Get Started",
        login: "Sign In",
        haveAccount: "Already have an account?",
        noAccount: "Don't have an account?",
        createAccount: "Create an account",
        loginTitle: "Welcome back!",
        loginDescription: "Sign in and continue managing your leads.",
        registerTitle: "Start your journey with AQARY",
        registerDescription: "Create your account in a few simple steps.",
        name: "Full name",
        namePlaceholder: "Enter your name",
        email: "Email address",
        emailPlaceholder: "example@email.com",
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
        demo: "This is currently a frontend demo. Real account registration and sign-in will be connected to the backend later.",
        footer: "AQARY · Better opportunities, easier follow-up."
    }
};

function EntryFlow({ lang, setLang, theme, setTheme, onFinish }) {
    const [screen, setScreen] = useState("welcome");
    const [step, setStep] = useState(0);
    const [showPassword, setShowPassword] = useState(false);

    const c = entryCopy[lang];
    const isArabic = lang === "ar";
    const currentStep = c.steps[step];

    function handleSubmit(event) {
        event.preventDefault();

        if (screen === "register") {
            setScreen("onboarding");
        } else {
            onFinish();
        }
    }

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

                <section className="entry-story">
                    <div className="entry-story-content">
                        <div className="entry-eyebrow">
                            <span />
                            {c.eyebrow}
                        </div>

                        <h1>{c.title}</h1>
                        <p>{c.description}</p>

                        <div className="entry-features">
                            {[c.feature1, c.feature2, c.feature3].map((feature, index) => (
                                <div className="entry-feature" key={index}>
                                    <span>✓</span>
                                    {feature}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="entry-art">
                        <div className="entry-art-ring ring-one" />
                        <div className="entry-art-ring ring-two" />

                        <div className="entry-art-logo">
                            <span style={{ background: "transparent", boxShadow: "none", border: "none" }}><img src={aqaryLogo} alt="AQARY" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} /></span>
                            <small>AQARY</small>
                        </div>

                        <div className="entry-floating-card card-top">
                            <span className="floating-dot" />
                            <div>
                                <strong>{isArabic ? "عملاء مهتمون" : "Interested leads"}</strong>
                                <small>{isArabic ? "فرص جديدة تنتظرك" : "New opportunities await"}</small>
                            </div>
                        </div>

                        <div className="entry-floating-card card-bottom">
                            <div className="floating-check">✓</div>
                            <div>
                                <strong>{isArabic ? "متابعة أسهل" : "Easier follow-up"}</strong>
                                <small>{isArabic ? "كل شيء في مكان واحد" : "Everything in one place"}</small>
                            </div>
                        </div>
                    </div>

                    <div className="entry-story-footer">
                        <span>01 — 03</span>
                        {c.footer}
                    </div>
                </section>

                <section className="entry-panel">

                    {screen === "welcome" && (
                        <div className="entry-welcome entry-animation">
                            <div className="entry-panel-mark" style={{ background: "transparent", boxShadow: "none", border: "none" }}><img src={aqaryLogo} alt="AQARY" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} /></div>
                            <span className="entry-small-label">
                                {isArabic ? "منصة AQARY الذكية" : "THE AQARY PLATFORM"}
                            </span>

                            <h2>{c.welcomeTitle}</h2>
                            <p>{c.welcomeDescription}</p>

                            <button
                                className="entry-primary"
                                onClick={() => setScreen("register")}
                            >
                                {c.start}
                                <Icon name="arrow" size={17} />
                            </button>

                            <div className="entry-or">
                                <span />
                                {c.or}
                                <span />
                            </div>

                            <button
                                className="entry-secondary"
                                onClick={() => setScreen("login")}
                            >
                                {c.login}
                            </button>

                            <div className="entry-bottom-link">
                                {c.haveAccount}
                                <button onClick={() => setScreen("login")}>
                                    {c.login}
                                </button>
                            </div>
                        </div>
                    )}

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

                            <span className="entry-small-label">
                                AQARY ACCOUNT
                            </span>

                            <h2>{c.loginTitle}</h2>
                            <p className="entry-form-description">{c.loginDescription}</p>

                            <label className="entry-label">{c.email}</label>
                            <input
                                className="entry-input"
                                type="email"
                                placeholder={c.emailPlaceholder}
                                autoComplete="email"
                                required
                            />

                            <label className="entry-label">{c.password}</label>
                            <div className="entry-password">
                                <input
                                    className="entry-input"
                                    type={showPassword ? "text" : "password"}
                                    placeholder={c.passwordPlaceholder}
                                    autoComplete="current-password"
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

                            <button className="entry-primary" type="submit">
                                {c.submitLogin}
                                <Icon name="arrow" size={17} />
                            </button>

                            <div className="entry-bottom-link">
                                {c.noAccount}
                                <button type="button" onClick={() => setScreen("register")}>
                                    {c.createAccount}
                                </button>
                            </div>

                            <div className="entry-demo-note">{c.demo}</div>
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
                                required
                            />

                            <label className="entry-label">{c.email}</label>
                            <input
                                className="entry-input"
                                type="email"
                                placeholder={c.emailPlaceholder}
                                autoComplete="email"
                                required
                            />

                            <label className="entry-label">{c.password}</label>
                            <input
                                className="entry-input"
                                type="password"
                                placeholder={c.passwordPlaceholder}
                                autoComplete="new-password"
                                minLength={6}
                                required
                            />

                            <button className="entry-primary" type="submit">
                                {c.submitRegister}
                                <Icon name="arrow" size={17} />
                            </button>

                            <div className="entry-bottom-link">
                                {c.haveAccount}
                                <button type="button" onClick={() => setScreen("login")}>
                                    {c.login}
                                </button>
                            </div>
                        </form>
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
        welcomeTitle: (name) => (name ? `أهلاً ${name}، خلينا نتعرف على أقاري في دقيقة` : "أهلاً بيك، خلينا نتعرف على أقاري في دقيقة"),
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
        welcomeTitle: (name) => (name ? `Hi ${name}, let's get to know AQARY in a minute` : "Welcome! Let's get to know AQARY in a minute"),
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
        target: ".marketing-panel",
        ar: {
            title: "أداء الإعلانات",
            body: "ملخص المشاهدات والتفاعلات، ونصيب كل منصة من التفاعل.",
        },
        en: {
            title: "Marketing performance",
            body: "A summary of views and interactions, and how much each platform contributes.",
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
            body: "السعر المطلوب بالجنيه، وخيار إن السعر قابل للتفاوض.",
        },
        en: {
            title: "Price and financial details",
            body: "The asking price in EGP, and whether the price is negotiable.",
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
            target: ".property-details-grid .property-detail-panel:nth-child(2)",
            nav: "property-details",
            ar: {
                title: "التسويق والتفاعلات",
                body: "أداء التسويق والتفاعلات وسجل النشاط للعقار. الأرقام بتتفضي أول ما حسابات المنصات والباك إند يتربطوا.",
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
            body: "من هنا تربط صفحاتك على فيسبوك وإنستجرام وتيك توك وإكس، عشان تنشر إعلاناتك من AQARY على طول. كل منصة تقدر تربط عليها أكتر من حساب، وكل حساب بيتفصل لوحده. الربط الفعلي هيتفعّل مع الباك إند، واللي شايفه دلوقتي معاينة للشكل.",
        },
        en: {
            title: "Connected accounts",
            body: "Link your Facebook, Instagram, TikTok and X pages here so you can publish ads straight from AQARY. Each platform can hold more than one account, and each account disconnects on its own. Real linking arrives with the backend; what you see now is a preview.",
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

    let cardTop = 0;
    let cardLeft = 12;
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

function App() {
    // 1. Basic application states
    const [theme, setTheme] = useState("dark");
    const [lang, setLang] = useState("ar");
    const [active, setActive] = useState("dashboard");

    // Guided tour (first login only)
    const [tourOpen, setTourOpen] = useState(false);

    const [mobileOpen, setMobileOpen] = useState(false);

    // 2. Load saved properties from browser storage
    const [properties, setProperties] = useState(() => {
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

    const [selectedPropertyId, setSelectedPropertyId] = useState(null);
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

    // 3. Remember the completed welcome/login flow
    const [entryCompleted, setEntryCompleted] = useState(() => {
        try {
            return localStorage.getItem("aqarly_entry_completed") === "true";
        } catch (error) {
            console.error("Could not load entry state:", error);
            return false;
        }
    });

    // Broker profile (name, phone, email, office). Saved in this browser only for now.
    const [profile, setProfile] = useState(loadProfile);
    const handleSaveProfile = (nextProfile) => {
        setProfile(nextProfile);
        try {
            localStorage.setItem(ACCOUNT_PROFILE_KEY, JSON.stringify(nextProfile));
        } catch (error) {
            console.error("Could not save profile:", error);
        }
        // TODO(backend): replace the localStorage save above with a request to the server,
        // for example: await fetch("/api/profile", { method: "PUT", body: JSON.stringify(nextProfile) })
    };

    // 4. Account type: single broker only for now.
    // (Company/team flow comes later: restore the solo/company choice in EntryFlow
    // and make this a useState saved in localStorage "aqarly_account_type".)
    const accountType = "solo";

    // 5. Save properties automatically
    useEffect(() => {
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

    useEffect(() => {
        try {
            localStorage.setItem("aqarly_campaigns", JSON.stringify(campaigns));
        } catch (error) {
            console.error("Could not save campaigns:", error);
        }
    }, [campaigns]);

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
        profileName: profile.name || messages[lang].profileName,
        profileInitials: getInitials(profile.name, "AS"),
        profileRole:
            accountType === "company"
                ? messages[lang].profileRole
                : lang === "ar"
                    ? "وسيط عقاري مستقل"
                    : "Independent Broker",
    };


    // 9. Add a new property
    const handleAddProperty = (property) => {
        setProperties((current) => [property, ...current]);
        setSelectedPropertyId(property.id);
        setActive("marketing");
    };

    const handleSaveCampaign = (campaign) => {
        setCampaigns((current) => [campaign, ...current]);
    };
    const handleUpdateCampaign = (updatedCampaign) => {
        setCampaigns((current) => current.map((campaign) => String(campaign.id) === String(updatedCampaign.id) ? updatedCampaign : campaign));
    };
    const handleDeleteCampaign = (campaignId) => {
        setCampaigns((current) => current.filter((campaign) => String(campaign.id) !== String(campaignId)));
    };

    // 10. Open property details
    const handleOpenPropertyDetails = (propertyId) => {
        setSelectedPropertyId(propertyId);
        setActive("property-details");
    };
    const handleUpdatePropertyStatus = (propertyId, status) => {
        setProperties(current => current.map(property => property.id === propertyId ? { ...property, status } : property));
    };
    const handleEditProperty = (propertyId) => {
        setSelectedPropertyId(propertyId);
        setEditingPropertyId(propertyId);
        setActive("properties");
    };
    const handleUpdateProperty = (updatedProperty) => {
        setProperties(current => current.map(property => property.id === updatedProperty.id ? updatedProperty : property));
        setEditingPropertyId(null);
        setActive("property-details");
    };
    const handleLogout = () => {
        setEntryCompleted(false);
        setActive("dashboard");
        setMobileOpen(false);
    };


    // 11. Show the entry flow when it has not been completed
    if (!entryCompleted) {
        return (
            <EntryFlow
                lang={lang}
                setLang={setLang}
                theme={theme}
                setTheme={setTheme}
                onFinish={() => {
                    setEntryCompleted(true);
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
                lang={lang}
                open={mobileOpen}
                setOpen={setMobileOpen}
                t={t}
                onLogout={handleLogout}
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
                            <div className="top-user-avatar">{t.profileInitials || "AS"}</div>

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
                        />
                    ) : active === "account" ? (
                        <AccountPage
                            lang={lang}
                            t={t}
                            profile={profile}
                            onSaveProfile={handleSaveProfile}
                            onBack={() => setActive("dashboard")}
                            onLogout={handleLogout}
                        />
                    ) : active === "properties" ? (
                        <PropertyManager
                            key={editingPropertyId ?? "new-property"}
                            lang={lang}
                            properties={properties}
                            onAddProperty={handleAddProperty}
                            onUpdateProperty={handleUpdateProperty}
                            editingProperty={properties.find(property => property.id === editingPropertyId) || null}
                            onOpenDetails={handleOpenPropertyDetails}
                        />
                    ) : active === "property-details" ? (
                        properties.find(property => property.id === selectedPropertyId) ? (
                            <PropertyDetails
                                property={properties.find(property => property.id === selectedPropertyId)}
                                lang={lang}
                                onBack={() => setActive("properties")}
                                onUpdateStatus={handleUpdatePropertyStatus}
                                onEdit={handleEditProperty}
                            />
                        ) : <PropertyManager lang={lang} properties={properties} onAddProperty={handleAddProperty} onUpdateProperty={handleUpdateProperty} onOpenDetails={handleOpenPropertyDetails} />
                    ) : active === "marketing" ? (
                        <MarketingAds
                            lang={lang}
                            properties={properties}
                            campaigns={campaigns}
                            onSaveCampaign={handleSaveCampaign}
                            onUpdateCampaign={handleUpdateCampaign}
                            onDeleteCampaign={handleDeleteCampaign}
                            onGoToProperties={() => setActive("properties")}
                        />
                    ) : (
                        <Dashboard lang={lang} setActive={setActive} />
                    )}

                    <footer className="app-footer">
                        <span>© 2026 AQARY</span>
                        <span>{t.footer}</span>
                    </footer>
                </div>
            </main>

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
