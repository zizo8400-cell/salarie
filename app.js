/**
 * نظام إدارة الرواتب - التطبيق الرئيسي
 * الإصدار 3.0.0
 */

// =========== المتغيرات العالمية ===========
window.AppState = {
    user: null,
    currentModule: 'dashboard',
    currentBranch: null,
    currentMonth: null,
    systemConfig: null,
    isOnline: navigator.onLine,
    isLoading: false,
    modules: {},
    notifications: [],
    unsavedChanges: false
};

// =========== تهيئة التطبيق ===========
document.addEventListener('DOMContentLoaded', async function() {
    try {
        console.log('🚀 بدء تهيئة نظام إدارة الرواتب...');
        
        // التحقق من المتطلبات الأساسية
        if (!window.APP_CONFIG) {
            console.error('❌ ملف الإعدادات config.js غير محمل');
            showError('خطأ في تحميل الإعدادات', 'يرجى التحقق من ملف config.js');
            return;
        }
        
        // تهيئة التطبيق
        await initApplication();
        
        // إخفاء شاشة التحميل بعد التهيئة
        setTimeout(() => {
            document.getElementById('loading-screen').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('loading-screen').style.display = 'none';
            }, 500);
        }, 1000);
        
        console.log('✅ تم تهيئة التطبيق بنجاح');
    } catch (error) {
        console.error('❌ خطأ فادح في تهيئة التطبيق:', error);
        showError('خطأ في النظام', 'حدث خطأ أثناء تهيئة النظام. يرجى تحديث الصفحة.');
    }
});

// =========== وظائف التطبيق الرئيسية ===========

/**
 * تهيئة التطبيق
 */
async function initApplication() {
    try {
        // تحديث حالة الاتصال
        updateConnectionStatus();
        
        // التحقق من جلسة المستخدم
        await checkUserSession();
        
        // إنشاء هيكل التطبيق
        setupApplicationLayout();
        
        // تهيئة الموديولات
        await initializeModules();
        
        // تحميل البيانات الأساسية
        await loadBaseData();
        
        // بدء المراقبة
        startMonitoring();
        
        // إضافة مستمعي الأحداث
        setupEventListeners();
        
    } catch (error) {
        console.error('❌ خطأ في تهيئة التطبيق:', error);
        throw error;
    }
}

/**
 * التحقق من جلسة المستخدم
 */
async function checkUserSession() {
    try {
        // التحقق من وجود جلسة سابقة
        const savedSession = localStorage.getItem('payroll_session');
        const savedUser = localStorage.getItem('payroll_user');
        
        if (savedSession && savedUser) {
            const session = JSON.parse(savedSession);
            const user = JSON.parse(savedUser);
            
            // التحقق من انتهاء الجلسة
            const sessionExpired = new Date(session.expires) < new Date();
            
            if (!sessionExpired) {
                window.AppState.user = user;
                console.log(`✅ تم استعادة جلسة المستخدم: ${user.name}`);
                return true;
            } else {
                // حذف الجلسة المنتهية
                localStorage.removeItem('payroll_session');
                localStorage.removeItem('payroll_user');
                console.log('⚠️ جلسة المستخدم منتهية');
            }
        }
        
        // إذا لم توجد جلسة، عرض شاشة تسجيل الدخول
        showLoginScreen();
        return false;
        
    } catch (error) {
        console.error('❌ خطأ في التحقق من الجلسة:', error);
        showLoginScreen();
        return false;
    }
}

/**
 * إنشاء هيكل التطبيق
 */
function setupApplicationLayout() {
    // تحديث معلومات النظام
    updateSystemInfo();
    
    // إنشاء القائمة الجانبية
    setupSidebar();
    
    // تحديث التاريخ والوقت
    updateDateTime();
    
    // إذا كان المستخدم مسجل الدخول، إظهار الواجهة الرئيسية
    if (window.AppState.user) {
        document.getElementById('login-screen').classList.add('d-none');
        document.getElementById('app-container').classList.remove('d-none');
        
        // تحميل لوحة التحكم كصفحة افتراضية
        loadModule('dashboard');
    }
}

/**
 * تهيئة الموديولات
 */
async function initializeModules() {
    console.log('📦 جاري تهيئة الموديولات...');
    
    // قائمة الموديولات المطلوبة
    const requiredModules = [
        'dashboard', 'employees', 'payroll', 'branches', 
        'adjustments', 'exchange', 'reports', 'calculator',
        'send-salaries', 'settings', 'users', 'backup',
        'audit', 'formulas', 'help'
    ];
    
    for (const moduleName of requiredModules) {
        try {
            if (window[`${moduleName}Module`]) {
                window.AppState.modules[moduleName] = window[`${moduleName}Module`];
                
                // استدعاء دالة التهيئة إذا كانت موجودة
                if (typeof window.AppState.modules[moduleName].init === 'function') {
                    await window.AppState.modules[moduleName].init();
                }
                
                console.log(`✅ تم تحميل موديول: ${moduleName}`);
            } else {
                console.warn(`⚠️ موديول ${moduleName} غير متوفر`);
                
                // إنشاء موديول افتراضي
                window.AppState.modules[moduleName] = {
                    getContent: () => `
                        <div class="text-center py-5">
                            <div class="alert alert-info">
                                <i class="fas fa-info-circle fa-2x mb-3"></i>
                                <h4>جار التطوير</h4>
                                <p>موديول ${moduleName} قيد التطوير</p>
                            </div>
                        </div>
                    `,
                    init: () => console.log(`موديول ${moduleName} جاهز`)
                };
            }
        } catch (error) {
            console.error(`❌ خطأ في تحميل موديول ${moduleName}:`, error);
        }
    }
}

/**
 * تحميل البيانات الأساسية
 */
async function loadBaseData() {
    try {
        window.AppState.isLoading = true;
        showLoading('جاري تحميل البيانات الأساسية...');
        
        // تحميل البيانات من قاعدة البيانات المحلية
        if (window.database) {
            // تحميل الموظفين
            window.AppState.employees = await window.database.getEmployees() || [];
            
            // تحميل الفروع
            window.AppState.branches = await window.database.getBranches() || [];
            
            // تحميل أسعار الصرف
            window.AppState.exchangeRates = await window.database.getExchangeRates() || APP_CONFIG.exchangeRates.defaultRates;
            
            // تحميل الإعدادات
            window.AppState.settings = await window.database.getSettings() || {};
            
            console.log('📊 تم تحميل البيانات الأساسية:', {
                employees: window.AppState.employees.length,
                branches: window.AppState.branches.length,
                exchangeRates: window.AppState.exchangeRates
            });
        }
        
        // تحديد الفرع الافتراضي
        if (window.AppState.branches.length > 0 && !window.AppState.currentBranch) {
            window.AppState.currentBranch = window.AppState.branches[0];
            updateBranchInfo();
        }
        
        // تحديد الشهر الحالي
        const now = new Date();
        window.AppState.currentMonth = {
            name: getArabicMonthName(now.getMonth()),
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            isClosed: false
        };
        updateMonthInfo();
        
        hideLoading();
        window.AppState.isLoading = false;
        
    } catch (error) {
        console.error('❌ خطأ في تحميل البيانات الأساسية:', error);
        hideLoading();
        window.AppState.isLoading = false;
        showError('خطأ في تحميل البيانات', 'يرجى التحقق من اتصال قاعدة البيانات');
    }
}

/**
 * إعداد مستمعي الأحداث
 */
function setupEventListeners() {
    // تسجيل الدخول
    document.getElementById('login-btn')?.addEventListener('click', handleLogin);
    
    // عرض/إخفاء كلمة المرور
    document.getElementById('togglePassword')?.addEventListener('click', togglePasswordVisibility);
    
    // إرسال النموذج عند الضغط على Enter
    document.getElementById('password')?.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleLogin();
    });
    
    // القائمة الجانبية
    document.getElementById('toggleSidebar')?.addEventListener('click', toggleSidebar);
    document.getElementById('collapse-sidebar')?.addEventListener('click', collapseSidebar);
    
    // القائمة الرئيسية
    document.querySelectorAll('#main-menu a[data-module]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const moduleName = this.getAttribute('data-module');
            loadModule(moduleName);
        });
    });
    
    // القوائم الفرعية
    document.querySelectorAll('.submenu-toggle').forEach(toggle => {
        toggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            this.parentElement.classList.toggle('open');
        });
    });
    
    // المستخدم
    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    document.getElementById('settings-link')?.addEventListener('click', function(e) {
        e.preventDefault();
        loadModule('settings');
    });
    
    // تغيير الفرع
    document.getElementById('change-branch')?.addEventListener('click', function(e) {
        e.preventDefault();
        showBranchSelector();
    });
    
    // الاتصال بالإنترنت
    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);
    
    // منع فقدان البيانات
    window.addEventListener('beforeunload', function(e) {
        if (window.AppState.unsavedChanges) {
            e.preventDefault();
            e.returnValue = 'لديك تغييرات غير محفوظة. هل تريد المغادرة؟';
        }
    });
}

/**
 * بدء المراقبة
 */
function startMonitoring() {
    // تحديث الوقت كل دقيقة
    setInterval(updateDateTime, 60000);
    
    // التحقق من التحديثات كل ساعة
    setInterval(checkForUpdates, 3600000);
    
    // النسخ الاحتياطي التلقائي كل 4 ساعات
    setInterval(autoBackup, 14400000);
    
    // مراقبة استخدام التخزين
    setInterval(checkStorageUsage, 300000);
}

/**
 * تحميل موديول
 */
function loadModule(moduleName) {
    try {
        // التحقق من الصلاحيات
        if (!checkModulePermission(moduleName)) {
            showError('رفض الوصول', 'ليس لديك صلاحية الوصول إلى هذا القسم');
            return;
        }
        
        window.AppState.currentModule = moduleName;
        
        // تحديث واجهة المستخدم
        updateActiveMenuItem(moduleName);
        updateBreadcrumb(moduleName);
        updatePageTitle(moduleName);
        
        // تحميل محتوى الموديول
        const module = window.AppState.modules[moduleName];
        if (module && typeof module.getContent === 'function') {
            document.getElementById('module-content').innerHTML = module.getContent();
            
            // استدعاء دالة التهيئة بعد التحميل
            if (typeof module.afterRender === 'function') {
                setTimeout(() => module.afterRender(), 100);
            }
            
            console.log(`✅ تم تحميل موديول: ${moduleName}`);
        } else {
            document.getElementById('module-content').innerHTML = `
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    الموديول غير متوفر حالياً
                </div>
            `;
        }
        
        // إغلاق القائمة الجانبية على الأجهزة الصغيرة
        if (window.innerWidth < 992) {
            document.getElementById('main-sidebar').classList.remove('show');
        }
        
    } catch (error) {
        console.error(`❌ خطأ في تحميل الموديول ${moduleName}:`, error);
        document.getElementById('module-content').innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-circle"></i>
                حدث خطأ في تحميل الصفحة: ${error.message}
            </div>
        `;
    }
}

// =========== معالجة الأحداث ===========

/**
 * معالجة تسجيل الدخول
 */
async function handleLogin() {
    try {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;
        
        if (!username || !password) {
            showLoginError('يرجى إدخال اسم المستخدم وكلمة المرور');
            return;
        }
        
        // عرض حالة التحميل
        const loginBtn = document.getElementById('login-btn');
        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحقق...';
        loginBtn.disabled = true;
        
        // محاكاة التحقق (ستتم من قاعدة البيانات لاحقاً)
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // التحقق البسيط (تطوير فقط)
        let user = null;
        if (username === 'admin' && password === '123456') {
            user = {
                id: '1',
                name: 'مدير النظام',
                username: 'admin',
                role: 'admin',
                email: 'admin@company.com',
                branch: 'Modern IT'
            };
        } else if (username === 'accountant' && password === '123456') {
            user = {
                id: '2',
                name: 'محاسب',
                username: 'accountant',
                role: 'accountant',
                email: 'accountant@company.com',
                branch: 'Pattern IT'
            };
        } else if (username === 'dataentry' && password === '123456') {
            user = {
                id: '3',
                name: 'مدخل بيانات',
                username: 'dataentry',
                role: 'data_entry',
                email: 'dataentry@company.com',
                branch: 'Experience ICT'
            };
        }
        
        if (user) {
            // حفظ بيانات المستخدم
            window.AppState.user = user;
            
            // حفظ الجلسة
            if (rememberMe) {
                const session = {
                    userId: user.id,
                    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // أسبوع
                };
                localStorage.setItem('payroll_session', JSON.stringify(session));
                localStorage.setItem('payroll_user', JSON.stringify(user));
            }
            
            // إخفاء شاشة الدخول وإظهار التطبيق
            document.getElementById('login-screen').classList.add('d-none');
            document.getElementById('app-container').classList.remove('d-none');
            
            // تحديث معلومات المستخدم
            updateUserInfo();
            
            // تحميل لوحة التحكم
            loadModule('dashboard');
            
            // إظهار رسالة ترحيب
            showNotification(`مرحباً بك ${user.name}`, 'success');
            
            console.log(`✅ تم تسجيل دخول المستخدم: ${user.name}`);
            
        } else {
            showLoginError('اسم المستخدم أو كلمة المرور غير صحيحة');
        }
        
    } catch (error) {
        console.error('❌ خطأ في تسجيل الدخول:', error);
        showLoginError('حدث خطأ أثناء تسجيل الدخول');
    } finally {
        // استعادة حالة الزر
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i>تسجيل الدخول';
            loginBtn.disabled = false;
        }
    }
}

/**
 * معالجة تسجيل الخروج
 */
async function handleLogout() {
    showConfirm('تسجيل الخروج', 'هل أنت متأكد من تسجيل الخروج؟', async () => {
        try {
            // حذف الجلسة
            localStorage.removeItem('payroll_session');
            localStorage.removeItem('payroll_user');
            
            // إعادة تعيين حالة التطبيق
            window.AppState.user = null;
            window.AppState.unsavedChanges = false;
            
            // إظهار شاشة الدخول
            document.getElementById('app-container').classList.add('d-none');
            document.getElementById('login-screen').classList.remove('d-none');
            
            // إعادة تعيين نموذج الدخول
            document.getElementById('username').value = '';
            document.getElementById('password').value = '';
            document.getElementById('login-error').classList.add('d-none');
            
            // إظهار رسالة
            showNotification('تم تسجيل الخروج بنجاح', 'info');
            
            console.log('✅ تم تسجيل الخروج');
            
        } catch (error) {
            console.error('❌ خطأ في تسجيل الخروج:', error);
            showError('خطأ في النظام', 'حدث خطأ أثناء تسجيل الخروج');
        }
    });
}

/**
 * عرض شاشة تسجيل الدخول
 */
function showLoginScreen() {
    document.getElementById('login-screen').classList.remove('d-none');
}

/**
 * إظهار خطأ في تسجيل الدخول
 */
function showLoginError(message) {
    const errorEl = document.getElementById('login-error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove('d-none');
        
        // إخفاء الخطأ بعد 5 ثواني
        setTimeout(() => {
            errorEl.classList.add('d-none');
        }, 5000);
    }
}

/**
 * تبديل عرض كلمة المرور
 */
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = this.querySelector('i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

// =========== وظائف المساعدة ===========

/**
 * التحقق من صلاحية الوصول للموديول
 */
function checkModulePermission(moduleName) {
    if (!window.AppState.user) return false;
    
    // الموديولات المسموحة للجميع
    const publicModules = ['dashboard', 'help', 'logout'];
    if (publicModules.includes(moduleName)) return true;
    
    // الحصول على الصلاحيات المطلوبة للموديول
    const modulePermissions = {
        'employees': ['manage_employees'],
        'payroll': ['manage_payroll'],
        'branches': ['manage_branches'],
        'adjustments': ['manage_adjustments'],
        'exchange': ['manage_exchange'],
        'reports': ['view_reports'],
        'calculator': ['calculate_salaries'],
        'send-salaries': ['manage_payroll'],
        'settings': ['manage_settings'],
        'users': ['manage_users'],
        'backup': ['manage_backups'],
        'audit': ['audit_logs'],
        'formulas': ['manage_settings']
    };
    
    const requiredPermissions = modulePermissions[moduleName] || [];
    
    // التحقق من كل صلاحية
    for (const permission of requiredPermissions) {
        if (!window.CONFIG.hasPermission(window.AppState.user.role, permission)) {
            return false;
        }
    }
    
    return true;
}

/**
 * تحديث معلومات النظام
 */
function updateSystemInfo() {
    document.getElementById('app-name').textContent = APP_CONFIG.appName;
    updateDateTime();
}

/**
 * تحديث معلومات المستخدم
 */
function updateUserInfo() {
    if (!window.AppState.user) return;
    
    const user = window.AppState.user;
    
    // تحديث اسم المستخدم في القائمة العلوية
    document.getElementById('current-user').textContent = user.name;
    
    // تحديث الملف الشخصي
    document.getElementById('user-profile').textContent = `${user.name} (${APP_CONFIG.userRoles[user.role]?.name || user.role})`;
    
    // تحديث الدور
    document.getElementById('user-role').textContent = APP_CONFIG.userRoles[user.role]?.name || user.role;
}

/**
 * تحديث معلومات الفرع
 */
function updateBranchInfo() {
    if (window.AppState.currentBranch) {
        document.getElementById('current-branch').textContent = window.AppState.currentBranch.name;
    }
}

/**
 * تحديث معلومات الشهر
 */
function updateMonthInfo() {
    if (window.AppState.currentMonth) {
        document.getElementById('current-month').textContent = window.AppState.currentMonth.name;
    }
}

/**
 * تحديث حالة الاتصال
 */
function updateConnectionStatus() {
    const isOnline = navigator.onLine;
    window.AppState.isOnline = isOnline;
    
    const statusEl = document.getElementById('connection-status');
    if (statusEl) {
        statusEl.innerHTML = isOnline 
            ? '<i class="fas fa-wifi"></i> متصل'
            : '<i class="fas fa-wifi-slash"></i> غير متصل';
        statusEl.className = `badge ${isOnline ? 'bg-success' : 'bg-danger'}`;
    }
    
    // إشعار عند تغيير حالة الاتصال
    if (isOnline) {
        showNotification('تم استعادة الاتصال بالإنترنت', 'success');
    } else {
        showNotification('فقد الاتصال بالإنترنت', 'warning');
    }
}

/**
 * تحديث التاريخ والوقت
 */
function updateDateTime() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ar-SA');
    const dateStr = now.toLocaleDateString('ar-SA', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    document.getElementById('last-update-time').textContent = timeStr;
    
    // تحديث التاريخ في الشريط العلوي إذا كان موجوداً
    const currentDateEl = document.getElementById('current-date');
    if (currentDateEl) {
        currentDateEl.textContent = `${dateStr} - ${timeStr}`;
    }
}

/**
 * الحصول على اسم الشهر العربي
 */
function getArabicMonthName(monthIndex) {
    const months = [
        'يناير', 'فبراير', 'مارس', 'إبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return months[monthIndex];
}

/**
 * إعداد القائمة الجانبية
 */
function setupSidebar() {
    // تحديث حالات القائمة حسب الصلاحيات
    const menuItems = document.querySelectorAll('#main-menu a[data-module]');
    menuItems.forEach(item => {
        const moduleName = item.getAttribute('data-module');
        if (!checkModulePermission(moduleName)) {
            item.parentElement.style.display = 'none';
        }
    });
}

/**
 * تبديل القائمة الجانبية
 */
function toggleSidebar() {
    const sidebar = document.getElementById('main-sidebar');
    sidebar.classList.toggle('show');
}

/**
 * طي/فتح القائمة الجانبية
 */
function collapseSidebar() {
    const sidebar = document.getElementById('main-sidebar');
    sidebar.classList.toggle('collapsed');
    
    const toggleIcon = this.querySelector('i');
    if (sidebar.classList.contains('collapsed')) {
        toggleIcon.classList.remove('fa-chevron-right');
        toggleIcon.classList.add('fa-chevron-left');
    } else {
        toggleIcon.classList.remove('fa-chevron-left');
        toggleIcon.classList.add('fa-chevron-right');
    }
}

/**
 * تحديث العنصر النشط في القائمة
 */
function updateActiveMenuItem(moduleName) {
    // إزالة النشاط من جميع العناصر
    document.querySelectorAll('#main-menu .nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // إضافة النشاط للعنصر الحالي
    const activeLink = document.querySelector(`#main-menu a[data-module="${moduleName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

/**
 * تحديث مسار التنقل
 */
function updateBreadcrumb(moduleName) {
    const breadcrumb = document.getElementById('breadcrumb');
    if (!breadcrumb) return;
    
    const moduleNames = {
        'dashboard': 'لوحة التحكم',
        'employees': 'إدارة الموظفين',
        'payroll': 'مسير الرواتب',
        'branches': 'إدارة الفروع',
        'adjustments': 'التعديلات الشهرية',
        'exchange': 'أسعار الصرف',
        'reports': 'التقارير',
        'calculator': 'الآلة الحاسبة',
        'send-salaries': 'إرسال الرواتب',
        'settings': 'الإعدادات',
        'users': 'إدارة المستخدمين',
        'backup': 'النسخ الاحتياطي',
        'audit': 'سجلات المراجعة',
        'formulas': 'المعادلات الحسابية',
        'help': 'المساعدة والدعم'
    };
    
    const moduleTitle = moduleNames[moduleName] || moduleName;
    
    breadcrumb.innerHTML = `
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
                <li class="breadcrumb-item"><a href="#" onclick="loadModule('dashboard')"><i class="fas fa-home"></i></a></li>
                <li class="breadcrumb-item active" aria-current="page">${moduleTitle}</li>
            </ol>
        </nav>
    `;
}

/**
 * تحديث عنوان الصفحة
 */
function updatePageTitle(moduleName) {
    const pageTitle = document.getElementById('page-title');
    if (!pageTitle) return;
    
    const moduleTitles = {
        'dashboard': '<i class="fas fa-tachometer-alt me-2"></i>لوحة التحكم',
        'employees': '<i class="fas fa-users me-2"></i>إدارة الموظفين',
        'payroll': '<i class="fas fa-calculator me-2"></i>مسير الرواتب',
        'branches': '<i class="fas fa-building me-2"></i>إدارة الفروع',
        'adjustments': '<i class="fas fa-edit me-2"></i>التعديلات الشهرية',
        'exchange': '<i class="fas fa-exchange-alt me-2"></i>أسعار الصرف',
        'reports': '<i class="fas fa-chart-bar me-2"></i>التقارير',
        'calculator': '<i class="fas fa-calculator me-2"></i>الآلة الحاسبة',
        'send-salaries': '<i class="fas fa-paper-plane me-2"></i>إرسال الرواتب',
        'settings': '<i class="fas fa-cogs me-2"></i>الإعدادات',
        'users': '<i class="fas fa-user-cog me-2"></i>إدارة المستخدمين',
        'backup': '<i class="fas fa-database me-2"></i>النسخ الاحتياطي',
        'audit': '<i class="fas fa-clipboard-list me-2"></i>سجلات المراجعة',
        'formulas': '<i class="fas fa-square-root-alt me-2"></i>المعادلات الحسابية',
        'help': '<i class="fas fa-question-circle me-2"></i>المساعدة والدعم'
    };
    
    pageTitle.innerHTML = moduleTitles[moduleName] || moduleName;
}

// =========== وظائف المساعدة العامة ===========

/**
 * إظهار إشعار
 */
function showNotification(message, type = 'info', duration = 5000) {
    // استخدام موديول الإشعارات إذا كان متاحاً
    if (window.notifications && typeof window.notifications.show === 'function') {
        window.notifications.show(message, type, duration);
        return;
    }
    
    // تنفيذ بدائي للإشعارات
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} notification fade show`;
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    const container = document.getElementById('notifications-container') || document.body;
    container.appendChild(notification);
    
    // إزالة الإشعار بعد المدة المحددة
    setTimeout(() => {
        notification.remove();
    }, duration);
}

/**
 * إظهار خطأ
 */
function showError(title, message) {
    showNotification(`<strong>${title}</strong><br>${message}`, 'danger');
}

/**
 * إظهار تحميل
 */
function showLoading(message = 'جاري التحميل...') {
    window.AppState.isLoading = true;
    
    // استخدام مودال التحميل إذا كان متاحاً
    const modal = document.getElementById('loadingModal');
    if (modal) {
        document.getElementById('loadingMessage').textContent = message;
        new bootstrap.Modal(modal).show();
    } else {
        // تنفيذ بدائي
        const loadingEl = document.createElement('div');
        loadingEl.id = 'global-loading';
        loadingEl.className = 'global-loading';
        loadingEl.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">${message}</span>
                </div>
                <p class="mt-2">${message}</p>
            </div>
        `;
        document.body.appendChild(loadingEl);
    }
}

/**
 * إخفاء التحميل
 */
function hideLoading() {
    window.AppState.isLoading = false;
    
    const modal = document.getElementById('loadingModal');
    if (modal) {
        bootstrap.Modal.getInstance(modal)?.hide();
    }
    
    const loadingEl = document.getElementById('global-loading');
    if (loadingEl) {
        loadingEl.remove();
    }
}

/**
 * إظهار تأكيد
 */
function showConfirm(title, message, onConfirm, onCancel = null) {
    const modal = document.getElementById('confirmModal');
    if (!modal) return;
    
    document.getElementById('confirmMessage').innerHTML = `
        <strong>${title}</strong><br>
        ${message}
    `;
    
    const confirmBtn = document.getElementById('confirmAction');
    const modalInstance = new bootstrap.Modal(modal);
    
    const confirmHandler = () => {
        if (typeof onConfirm === 'function') onConfirm();
        modalInstance.hide();
    };
    
    const cancelHandler = () => {
        if (typeof onCancel === 'function') onCancel();
        modalInstance.hide();
    };
    
    confirmBtn.onclick = confirmHandler;
    modal.addEventListener('hidden.bs.modal', cancelHandler);
    
    modalInstance.show();
}

/**
 * التحقق من التحديثات
 */
async function checkForUpdates() {
    if (!window.AppState.isOnline) return;
    
    try {
        // التحقق من تحديثات النظام
        // سيتم تنفيذها لاحقاً
        console.log('🔍 جاري التحقق من التحديثات...');
    } catch (error) {
        console.error('❌ خطأ في التحقق من التحديثات:', error);
    }
}

/**
 * النسخ الاحتياطي التلقائي
 */
async function autoBackup() {
    if (!window.AppState.isOnline || !APP_CONFIG.backup.autoBackup) return;
    
    try {
        console.log('💾 جاري النسخ الاحتياطي التلقائي...');
        
        if (window.backupModule && typeof window.backupModule.autoBackup === 'function') {
            await window.backupModule.autoBackup();
        }
        
        // تحديث حالة آخر نسخة
        document.getElementById('last-backup').textContent = new Date().toLocaleTimeString('ar-SA');
        
    } catch (error) {
        console.error('❌ خطأ في النسخ الاحتياطي التلقائي:', error);
    }
}

/**
 * التحقق من استخدام التخزين
 */
function checkStorageUsage() {
    try {
        // حساب حجم التخزين المحلي
        let totalSize = 0;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const value = localStorage.getItem(key);
            totalSize += key.length + value.length;
        }
        
        const sizeInMB = (totalSize / (1024 * 1024)).toFixed(2);
        const statusEl = document.getElementById('storage-status');
        
        if (statusEl) {
            if (sizeInMB < 10) {
                statusEl.textContent = 'جيد';
                statusEl.className = 'status-value text-success';
            } else if (sizeInMB < 20) {
                statusEl.textContent = 'متوسط';
                statusEl.className = 'status-value text-warning';
            } else {
                statusEl.textContent = 'مرتفع';
                statusEl.className = 'status-value text-danger';
            }
        }
        
    } catch (error) {
        console.error('❌ خطأ في التحقق من التخزين:', error);
    }
}

/**
 * عرض محدد الفروع
 */
function showBranchSelector() {
    if (!window.AppState.branches || window.AppState.branches.length === 0) {
        showError('لا توجد فروع', 'لم يتم تحميل بيانات الفروع بعد');
        return;
    }
    
    let branchList = '<ul class="list-group">';
    window.AppState.branches.forEach(branch => {
        const isActive = window.AppState.currentBranch?.id === branch.id;
        branchList += `
            <li class="list-group-item ${isActive ? 'active' : ''}">
                <button class="btn btn-link ${isActive ? 'text-white' : ''}" 
                        onclick="switchBranch('${branch.id}')">
                    <i class="fas fa-building"></i> ${branch.name}
                    <small class="d-block text-muted">${branch.system === 'saudi' ? 'السعودية' : 'مصر'}</small>
                </button>
            </li>
        `;
    });
    branchList += '</ul>';
    
    const modal = document.getElementById('mainModal');
    if (modal) {
        document.getElementById('modalTitle').textContent = 'اختر الفرع';
        document.getElementById('modalBody').innerHTML = branchList;
        document.getElementById('modalConfirm').style.display = 'none';
        new bootstrap.Modal(modal).show();
    }
}

/**
 * تبديل الفرع
 */
function switchBranch(branchId) {
    const branch = window.AppState.branches.find(b => b.id === branchId);
    if (branch) {
        window.AppState.currentBranch = branch;
        updateBranchInfo();
        showNotification(`تم التبديل إلى فرع ${branch.name}`, 'success');
        
        // إغلاق المودال
        bootstrap.Modal.getInstance(document.getElementById('mainModal'))?.hide();
        
        // تحديث البيانات حسب الفرع
        if (window.database && typeof window.database.loadBranchData === 'function') {
            window.database.loadBranchData(branchId);
        }
    }
}

// =========== جعل الدوال متاحة عالمياً ===========
window.App = {
    loadModule,
    showNotification,
    showError,
    showLoading,
    hideLoading,
    showConfirm,
    switchBranch,
    handleLogout,
    togglePasswordVisibility,
    toggleSidebar
};

// =========== إعداد التطبيق للاستخدام ===========
console.log('🎉 نظام إدارة الرواتب جاهز للاستخدام');
console.log('الإصدار:', APP_CONFIG.version);
console.log('الشركة:', APP_CONFIG.companyName);
console.log('النظام جاهز ويمكنك البدء في العمل');