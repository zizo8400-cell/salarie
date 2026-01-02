// config.js - إعدادات النظام المتكاملة
window.APP_CONFIG = {
    // =========== المعلومات الأساسية ===========
    appName: 'نظام إدارة الرواتب المتكامل',
    companyName: 'شركة نمط لتقنية المعلومات',
    version: '3.0.0',
    author: 'إدارة المالية',
    lastUpdate: new Date().toISOString().split('T')[0],
    
    // =========== مسارات التخزين في OneDrive ===========
    storagePaths: {
        // مسار البرنامج الأساسي
        program: "C:/Users/AbdelazizElsayed/OneDrive - Modern IT/شركــــــــة التقــــــنيات العصــــــــــرية/OneDrive - Modern IT/شركـة نمـط لتقنيـة المعلومات/المـاليــة نمـط/الرواتـــب/salary/program/",
        
        // مسار بيانات الرواتب الشهرية
        payrollData: "C:/Users/AbdelazizElsayed/OneDrive - Modern IT/شركــــــــة التقــــــنيات العصــــــــــرية/OneDrive - Modern IT/شركـة نمـط لتقنيـة المعلومات/المـاليــة نمـط/الرواتـــب/salary/Payroll operations/",
        
        // مسار النسخ الاحتياطية
        backups: "C:/Users/AbdelazizElsayed/OneDrive - Modern IT/شركــــــــة التقــــــنيات العصــــــــــرية/OneDrive - Modern IT/شركـة نمـط لتقنيـة المعلومات/المـاليــة نمـط/الرواتـــب/salary/backups/",
        
        // مسار القوالب والمستندات
        templates: "C:/Users/AbdelazizElsayed/OneDrive - Modern IT/شركــــــــة التقــــــنيات العصــــــــــرية/OneDrive - Modern IT/شركـة نمـط لتقنيـة المعلومات/المـاليــة نمـط/الرواتـــب/salary/templates/",
        
        // مسار التقارير
        reports: "C:/Users/AbdelazizElsayed/OneDrive - Modern IT/شركــــــــة التقــــــنيات العصــــــــــرية/OneDrive - Modern IT/شركـة نمـط لتقنيـة المعلومات/المـاليــة نمـط/الرواتـــب/salary/reports/"
    },
    
    // =========== إعدادات قاعدة البيانات ===========
    database: {
        name: 'PayrollSystemDB',
        version: 3,
        localStorageKey: 'payroll_system_data',
        backupInterval: 24 * 60 * 60 * 1000, // يوم واحد بالميلي ثانية
        maxLocalStorageSize: 50 * 1024 * 1024, // 50MB
        encryption: {
            enabled: true,
            algorithm: 'AES-GCM',
            keyStorage: 'localStorage'
        }
    },
    
    // =========== أنظمة العمل والضرائب ===========
    systems: {
        saudi: {
            id: 'saudi',
            name: 'النظام السعودي',
            branches: ['Modern IT', 'Pattern IT'],
            country: 'SA',
            currency: 'SAR',
            currencySymbol: '﷼',
            decimalPlaces: 2,
            
            insurance: {
                saudiEmployee: { rate: 0.0975, max: 45000, min: 0 },
                nonSaudiEmployee: { rate: 0, max: 0, min: 0 },
                employer: { rate: 0.1175, max: 45000, min: 0 },
                description: 'نظام التأمينات الاجتماعية السعودي'
            },
            
            tax: {
                enabled: false,
                rate: 0,
                description: 'لا توجد ضريبة على الرواتب في السعودية'
            },
            
            endOfService: {
                formula: '((راتب أساسي + بدل سكن) * عدد سنوات الخدمة) / 2 للأولى 5 سنوات + (الراتب * عدد السنوات الباقية) بعد ذلك',
                minYears: 1
            }
        },
        
        egypt: {
            id: 'egypt',
            name: 'النظام المصري',
            branches: ['Experience ICT'],
            country: 'EG',
            currency: 'EGP',
            currencySymbol: 'ج.م',
            decimalPlaces: 2,
            
            insurance: {
                employee: { rate: 0.1125, min: 3500, max: 14500 },
                employer: { rate: 0.1975, min: 3500, max: 14500 },
                insurableSalaryFormula: 'MIN(MAX(الراتب, 3500), 14500)',
                description: 'نظام التأمينات الاجتماعية المصري'
            },
            
            tax: {
                enabled: true,
                freeAmount: 20000, // الإعفاء الضريبي السنوي
                monthlyFreeAmount: 1666.67, // الإعفاء الشهري
                brackets: [
                    { from: 0, to: 40000, rate: 0, fixed: 0 },
                    { from: 40001, to: 55000, rate: 0.10, fixed: 0 },
                    { from: 55001, to: 70000, rate: 0.15, fixed: 1500 },
                    { from: 70001, to: 200000, rate: 0.20, fixed: 3750 },
                    { from: 200001, to: 400000, rate: 0.225, fixed: 30000 },
                    { from: 400001, to: 1200000, rate: 0.25, fixed: 75000 },
                    { from: 1200001, to: Infinity, rate: 0.275, fixed: 275000 }
                ],
                description: 'الشرائح الضريبية المصرية حسب قانون الضرائب'
            },
            
            endOfService: {
                formula: 'الراتب الأساسي * (عدد أشهر الخدمة / 12) * معامل نهاية الخدمة',
                factors: {
                    '1-5': 0.5,
                    '6-10': 0.75,
                    '10+': 1
                }
            }
        }
    },
    
    // =========== إعدادات المستخدمين والصلاحيات ===========
    userRoles: {
        admin: {
            id: 'admin',
            name: 'مدير النظام',
            permissions: [
                'manage_users', 'manage_employees', 'manage_payroll',
                'manage_branches', 'manage_settings', 'view_reports',
                'export_data', 'approve_payments', 'audit_logs',
                'manage_backups', 'system_config'
            ]
        },
        accountant: {
            id: 'accountant',
            name: 'محاسب',
            permissions: [
                'manage_payroll', 'manage_adjustments', 'view_reports',
                'export_data', 'calculate_salaries', 'manage_exchange'
            ]
        },
        data_entry: {
            id: 'data_entry',
            name: 'مدخل بيانات',
            permissions: [
                'manage_employees', 'view_reports'
            ]
        },
        viewer: {
            id: 'viewer',
            name: 'مستعرض',
            permissions: [
                'view_reports'
            ]
        }
    },
    
    // =========== أنواع العقود ===========
    contractTypes: [
        { id: 'full_office', name: 'دوام كامل - حضوري', hours: 8, days: 5 },
        { id: 'full_remote', name: 'دوام كامل - عن بعد', hours: 8, days: 5 },
        { id: 'part_office', name: 'دوام جزئي - حضوري', hours: 4, days: 5 },
        { id: 'part_remote', name: 'دوام جزئي - عن بعد', hours: 4, days: 5 },
        { id: 'freelance', name: 'عمل حر', hours: 0, days: 0 }
    ],
    
    // =========== أنواع الرواتب ===========
    salaryTypes: [
        { id: 'gross', name: 'راتب شامل (يخصم منه التأمينات والضرائب)' },
        { id: 'net', name: 'راتب صافي (لا يخصم منه شيء)' },
        { id: 'mixed', name: 'مختلط (جزء صافي وجزء شامل)' }
    ],
    
    // =========== أنواع الخصومات والإضافات ===========
    deductionTypes: [
        { id: 'advance', name: 'سلفة', code: 'ADV', taxable: false },
        { id: 'absence', name: 'خصم غياب', code: 'ABS', taxable: false },
        { id: 'penalty', name: 'غرامة', code: 'PEN', taxable: false },
        { id: 'insurance', name: 'تأمينات اجتماعية', code: 'INS', taxable: false },
        { id: 'tax', name: 'ضرائب', code: 'TAX', taxable: false },
        { id: 'other', name: 'خصومات أخرى', code: 'OTH', taxable: false }
    ],
    
    additionTypes: [
        { id: 'overtime', name: 'ساعات إضافية', code: 'OT', taxable: true },
        { id: 'bonus', name: 'مكافأة', code: 'BON', taxable: true },
        { id: 'commission', name: 'عمولة', code: 'COM', taxable: true },
        { id: 'transportation', name: 'بدل انتقالات', code: 'TRN', taxable: true },
        { id: 'housing', name: 'بدل سكن', code: 'HOU', taxable: true },
        { id: 'other_allowance', name: 'بدلات أخرى', code: 'ALL', taxable: true }
    ],
    
    // =========== أسعار الصرف ===========
    exchangeRates: {
        baseCurrency: 'SAR', // العملة الأساسية للنظام
        defaultRates: {
            USD: { SAR: 3.75, EGP: 45.80 },
            SAR: { USD: 0.27, EGP: 12.20 },
            EGP: { USD: 0.022, SAR: 0.082 }
        },
        autoUpdate: false, // التحديث اليدوي
        updateFrequency: 'daily', // يومي
        lastUpdated: null
    },
    
    // =========== إعدادات التقارير ===========
    reports: {
        formats: ['pdf', 'excel', 'csv', 'print'],
        defaultFormat: 'excel',
        includeHeaders: true,
        includeFooter: true,
        companyLogo: true,
        signature: true
    },
    
    // =========== إعدادات الإشعارات ===========
    notifications: {
        email: {
            enabled: true,
            smtpServer: '',
            port: 587,
            ssl: true
        },
        whatsapp: {
            enabled: true,
            apiKey: '',
            template: 'مرحباً {employeeName}\nتم صرف راتبك لشهر {month}\nالمبلغ: {amount} {currency}\nشكراً لجهودكم'
        },
        payrollReminder: 3, // تذكير قبل 3 أيام من صرف الرواتب
        autoSend: false // الإرسال التلقائي
    },
    
    // =========== إعدادات النظام العام ===========
    general: {
        language: 'ar',
        direction: 'rtl',
        theme: 'light', // light/dark
        dateFormat: 'dd/MM/yyyy',
        timeFormat: '24h',
        firstDayOfWeek: 6, // السبت
        decimalSeparator: '.',
        thousandSeparator: ',',
        
        // أيام العمل الرسمية
        workingDays: [6, 0, 1, 2, 3], // السبت إلى الأربعاء
        weekends: [4, 5], // الخميس والجمعة
        
        // إعدادات الرواتب
        defaultPayDay: 27, // يوم 27 من كل شهر
        cutoffDay: 25, // يوم قطع الرواتب
        probationPeriod: 90, // فترة التجربة بالأيام
        
        // الحدود القصوى
        maxEmployees: 1000,
        maxMonthlySalary: 1000000,
        maxAdjustments: 20
    },
    
    // =========== إعدادات النسخ الاحتياطي ===========
    backup: {
        enabled: true,
        autoBackup: true,
        backupTime: '18:00', // الساعة 6 مساءً
        keepBackups: 12, // آخر 12 نسخة
        compress: true,
        encryption: true
    },
    
    // =========== إعدادات المراجعة والسجلات ===========
    audit: {
        enabled: true,
        logActions: true,
        logChanges: true,
        retentionPeriod: 365, // يوم
        trackIP: true,
        trackTime: true
    },
    
    // =========== الإصدار والتحديثات ===========
    updates: {
        autoCheck: false,
        checkInterval: 7, // أيام
        lastChecked: null,
        updateUrl: ''
    }
};

// وظائف مساعدة للوصول للإعدادات
window.CONFIG = {
    // الحصول على إعدادات النظام حسب الفرع
    getSystemByBranch: function(branchName) {
        for (const [key, system] of Object.entries(APP_CONFIG.systems)) {
            if (system.branches.includes(branchName)) {
                return system;
            }
        }
        return APP_CONFIG.systems.saudi; // افتراضي
    },
    
    // الحصول على العملة حسب الفرع
    getCurrencyByBranch: function(branchName) {
        const system = this.getSystemByBranch(branchName);
        return system.currency;
    },
    
    // الحصول على رمز العملة
    getCurrencySymbol: function(currencyCode) {
        const systems = Object.values(APP_CONFIG.systems);
        for (const system of systems) {
            if (system.currency === currencyCode) {
                return system.currencySymbol;
            }
        }
        return currencyCode;
    },
    
    // التحقق من الصلاحية
    hasPermission: function(role, permission) {
        const userRole = APP_CONFIG.userRoles[role];
        return userRole && userRole.permissions.includes(permission);
    },
    
    // تنسيق الرقم حسب العملة
    formatCurrency: function(amount, currencyCode) {
        const system = Object.values(APP_CONFIG.systems).find(s => s.currency === currencyCode);
        const decimalPlaces = system ? system.decimalPlaces : 2;
        const symbol = this.getCurrencySymbol(currencyCode);
        
        return new Intl.NumberFormat('ar-SA', {
            style: 'decimal',
            minimumFractionDigits: decimalPlaces,
            maximumFractionDigits: decimalPlaces
        }).format(amount) + ' ' + symbol;
    },
    
    // تحديث سعر الصرف
    updateExchangeRate: function(fromCurrency, toCurrency, rate) {
        if (!APP_CONFIG.exchangeRates.defaultRates[fromCurrency]) {
            APP_CONFIG.exchangeRates.defaultRates[fromCurrency] = {};
        }
        APP_CONFIG.exchangeRates.defaultRates[fromCurrency][toCurrency] = rate;
        APP_CONFIG.exchangeRates.lastUpdated = new Date().toISOString();
        
        // حفظ التغييرات
        this.saveConfig();
        
        return true;
    },
    
    // حفظ الإعدادات
    saveConfig: function() {
        try {
            localStorage.setItem('payroll_config', JSON.stringify(APP_CONFIG));
            return true;
        } catch (error) {
            console.error('Error saving config:', error);
            return false;
        }
    },
    
    // تحميل الإعدادات المحفوظة
    loadConfig: function() {
        try {
            const savedConfig = localStorage.getItem('payroll_config');
            if (savedConfig) {
                const parsed = JSON.parse(savedConfig);
                // دمج الإعدادات المحفوظة مع الافتراضية
                Object.assign(APP_CONFIG, parsed);
            }
        } catch (error) {
            console.error('Error loading config:', error);
        }
    },
    
    // تصدير الإعدادات
    exportConfig: function() {
        const dataStr = JSON.stringify(APP_CONFIG, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        return dataUri;
    },
    
    // استيراد الإعدادات
    importConfig: function(jsonData) {
        try {
            const config = JSON.parse(jsonData);
            Object.assign(APP_CONFIG, config);
            this.saveConfig();
            return true;
        } catch (error) {
            console.error('Error importing config:', error);
            return false;
        }
    }
};

// تحميل الإعدادات المحفوظة عند البدء
CONFIG.loadConfig();

// إعلام بأن الإعدادات جاهزة
console.log('Payroll System Configuration v' + APP_CONFIG.version + ' loaded successfully.');