/**
 * نظام إدارة الرواتب - قاعدة البيانات
 * الإصدار 3.0.0
 */

window.database = {
    // =========== معلومات قاعدة البيانات ===========
    dbName: APP_CONFIG.database.name,
    dbVersion: APP_CONFIG.database.version,
    db: null,
    isInitialized: false,
    
    // =========== تهيئة قاعدة البيانات ===========
    async initialize() {
        if (this.isInitialized) return true;
        
        try {
            console.log('📊 جاري تهيئة قاعدة البيانات...');
            
            // فتح/إنشاء قاعدة بيانات IndexedDB
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            return new Promise((resolve, reject) => {
                request.onerror = (event) => {
                    console.error('❌ خطأ في فتح قاعدة البيانات:', event.target.error);
                    reject(event.target.error);
                };
                
                request.onsuccess = (event) => {
                    this.db = event.target.result;
                    this.isInitialized = true;
                    console.log('✅ تم تهيئة قاعدة البيانات بنجاح');
                    
                    // تحميل البيانات من LocalStorage إذا كانت موجودة
                    this.migrateFromLocalStorage();
                    
                    resolve(true);
                };
                
                request.onupgradeneeded = (event) => {
                    const db = event.target.result;
                    console.log('🔄 جاري تحديث قاعدة البيانات...');
                    
                    // إنشاء جداول (object stores)
                    
                    // جدول الموظفين
                    if (!db.objectStoreNames.contains('employees')) {
                        const employeesStore = db.createObjectStore('employees', { keyPath: 'id' });
                        employeesStore.createIndex('branch', 'branch', { unique: false });
                        employeesStore.createIndex('status', 'status', { unique: false });
                        employeesStore.createIndex('nationality', 'nationality', { unique: false });
                    }
                    
                    // جدول الفروع
                    if (!db.objectStoreNames.contains('branches')) {
                        const branchesStore = db.createObjectStore('branches', { keyPath: 'id' });
                        branchesStore.createIndex('system', 'system', { unique: false });
                    }
                    
                    // جدول الرواتب الشهرية
                    if (!db.objectStoreNames.contains('payrolls')) {
                        const payrollsStore = db.createObjectStore('payrolls', { keyPath: 'id' });
                        payrollsStore.createIndex('month', 'month', { unique: false });
                        payrollsStore.createIndex('year', 'year', { unique: false });
                        payrollsStore.createIndex('branch', 'branch', { unique: false });
                    }
                    
                    // جدول التعديلات
                    if (!db.objectStoreNames.contains('adjustments')) {
                        const adjustmentsStore = db.createObjectStore('adjustments', { keyPath: 'id' });
                        adjustmentsStore.createIndex('employeeId', 'employeeId', { unique: false });
                        adjustmentsStore.createIndex('month', 'month', { unique: false });
                        adjustmentsStore.createIndex('year', 'year', { unique: false });
                    }
                    
                    // جدول أسعار الصرف
                    if (!db.objectStoreNames.contains('exchangeRates')) {
                        db.createObjectStore('exchangeRates', { keyPath: 'id' });
                    }
                    
                    // جدول المستخدمين
                    if (!db.objectStoreNames.contains('users')) {
                        const usersStore = db.createObjectStore('users', { keyPath: 'id' });
                        usersStore.createIndex('username', 'username', { unique: true });
                        usersStore.createIndex('role', 'role', { unique: false });
                    }
                    
                    // جدول الإعدادات
                    if (!db.objectStoreNames.contains('settings')) {
                        db.createObjectStore('settings', { keyPath: 'key' });
                    }
                    
                    // جدول النسخ الاحتياطية
                    if (!db.objectStoreNames.contains('backups')) {
                        const backupsStore = db.createObjectStore('backups', { keyPath: 'id' });
                        backupsStore.createIndex('date', 'date', { unique: false });
                    }
                    
                    // جدول سجلات المراجعة
                    if (!db.objectStoreNames.contains('auditLogs')) {
                        const auditLogsStore = db.createObjectStore('auditLogs', { keyPath: 'id' });
                        auditLogsStore.createIndex('userId', 'userId', { unique: false });
                        auditLogsStore.createIndex('action', 'action', { unique: false });
                        auditLogsStore.createIndex('date', 'date', { unique: false });
                    }
                    
                    console.log('✅ تم إنشاء جداول قاعدة البيانات');
                };
            });
            
        } catch (error) {
            console.error('❌ خطأ فادح في تهيئة قاعدة البيانات:', error);
            return false;
        }
    },
    
    // =========== وظائف الموظفين ===========
    
    async getEmployees(filter = {}) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['employees'], 'readonly');
                const store = transaction.objectStore('employees');
                const request = store.getAll();
                
                request.onsuccess = (event) => {
                    let employees = event.target.result || [];
                    
                    // تطبيق الفلتر إذا كان موجوداً
                    if (filter.branch) {
                        employees = employees.filter(emp => emp.branch === filter.branch);
                    }
                    if (filter.status) {
                        employees = employees.filter(emp => emp.status === filter.status);
                    }
                    if (filter.nationality) {
                        employees = employees.filter(emp => emp.nationality === filter.nationality);
                    }
                    
                    resolve(employees);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في جلب الموظفين:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية الموظفين:', error);
                reject(error);
            }
        });
    },
    
    async saveEmployee(employee) {
        await this.ensureInitialized();
        
        // إنشاء معرف فريد إذا لم يكن موجوداً
        if (!employee.id) {
            employee.id = this.generateId('EMP_');
        }
        
        // إضافة بيانات إضافية
        employee.createdAt = employee.createdAt || new Date().toISOString();
        employee.updatedAt = new Date().toISOString();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['employees'], 'readwrite');
                const store = transaction.objectStore('employees');
                const request = store.put(employee);
                
                request.onsuccess = () => {
                    // تسجيل في سجل المراجعة
                    this.logAudit('ADD_EMPLOYEE', `تم إضافة موظف: ${employee.name}`);
                    
                    resolve(employee.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ الموظف:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ الموظف:', error);
                reject(error);
            }
        });
    },
    
    async deleteEmployee(employeeId) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['employees'], 'readwrite');
                const store = transaction.objectStore('employees');
                const request = store.delete(employeeId);
                
                request.onsuccess = () => {
                    // تسجيل في سجل المراجعة
                    this.logAudit('DELETE_EMPLOYEE', `تم حذف موظف: ${employeeId}`);
                    
                    resolve(true);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حذف الموظف:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حذف الموظف:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف الفروع ===========
    
    async getBranches() {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['branches'], 'readonly');
                const store = transaction.objectStore('branches');
                const request = store.getAll();
                
                request.onsuccess = (event) => {
                    let branches = event.target.result;
                    
                    // إذا لم توجد فروع، إنشاء الفروع الافتراضية من الإعدادات
                    if (!branches || branches.length === 0) {
                        branches = this.createDefaultBranches();
                        resolve(branches);
                        
                        // حفظ الفروع الافتراضية
                        setTimeout(() => {
                            branches.forEach(branch => this.saveBranch(branch));
                        }, 100);
                    } else {
                        resolve(branches);
                    }
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في جلب الفروع:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية الفروع:', error);
                reject(error);
            }
        });
    },
    
    async saveBranch(branch) {
        await this.ensureInitialized();
        
        if (!branch.id) {
            branch.id = this.generateId('BR_');
        }
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['branches'], 'readwrite');
                const store = transaction.objectStore('branches');
                const request = store.put(branch);
                
                request.onsuccess = () => {
                    resolve(branch.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ الفرع:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ الفرع:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف الرواتب ===========
    
    async getPayroll(month, year, branch = null) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['payrolls'], 'readonly');
                const store = transaction.objectStore('payrolls');
                const index = store.index('month');
                const range = IDBKeyRange.only(month);
                const request = index.getAll(range);
                
                request.onsuccess = (event) => {
                    let payrolls = event.target.result || [];
                    
                    // فلترة حسب السنة
                    payrolls = payrolls.filter(p => p.year === year);
                    
                    // فلترة حسب الفرع إذا كان محدداً
                    if (branch) {
                        payrolls = payrolls.filter(p => p.branch === branch);
                    }
                    
                    resolve(payrolls);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في جلب مسير الرواتب:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية مسير الرواتب:', error);
                reject(error);
            }
        });
    },
    
    async savePayroll(payrollData) {
        await this.ensureInitialized();
        
        if (!payrollData.id) {
            payrollData.id = this.generateId('PR_');
        }
        
        payrollData.createdAt = new Date().toISOString();
        payrollData.updatedAt = new Date().toISOString();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['payrolls'], 'readwrite');
                const store = transaction.objectStore('payrolls');
                const request = store.put(payrollData);
                
                request.onsuccess = () => {
                    // تسجيل في سجل المراجعة
                    this.logAudit('SAVE_PAYROLL', `تم حفظ مسير رواتب لشهر ${payrollData.month}/${payrollData.year}`);
                    
                    resolve(payrollData.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ مسير الرواتب:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ مسير الرواتب:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف أسعار الصرف ===========
    
    async getExchangeRates() {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['exchangeRates'], 'readonly');
                const store = transaction.objectStore('exchangeRates');
                const request = store.getAll();
                
                request.onsuccess = (event) => {
                    let rates = event.target.result || [];
                    
                    // إذا لم توجد أسعار، استخدام الافتراضية
                    if (rates.length === 0) {
                        const defaultRates = APP_CONFIG.exchangeRates.defaultRates;
                        const rateEntries = [];
                        
                        for (const [fromCurrency, toCurrencies] of Object.entries(defaultRates)) {
                            for (const [toCurrency, rate] of Object.entries(toCurrencies)) {
                                rateEntries.push({
                                    id: `${fromCurrency}_${toCurrency}`,
                                    from: fromCurrency,
                                    to: toCurrency,
                                    rate: rate,
                                    updatedAt: new Date().toISOString()
                                });
                            }
                        }
                        
                        resolve(rateEntries);
                        
                        // حفظ الأسعار الافتراضية
                        setTimeout(() => {
                            rateEntries.forEach(rate => this.saveExchangeRate(rate));
                        }, 100);
                    } else {
                        resolve(rates);
                    }
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في جلب أسعار الصرف:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية أسعار الصرف:', error);
                reject(error);
            }
        });
    },
    
    async saveExchangeRate(rateData) {
        await this.ensureInitialized();
        
        if (!rateData.id) {
            rateData.id = `${rateData.from}_${rateData.to}`;
        }
        
        rateData.updatedAt = new Date().toISOString();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['exchangeRates'], 'readwrite');
                const store = transaction.objectStore('exchangeRates');
                const request = store.put(rateData);
                
                request.onsuccess = () => {
                    // تسجيل في سجل المراجعة
                    this.logAudit('UPDATE_EXCHANGE_RATE', `تم تحديث سعر صرف: ${rateData.from} → ${rateData.to} = ${rateData.rate}`);
                    
                    resolve(rateData.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ سعر الصرف:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ سعر الصرف:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف التعديلات ===========
    
    async getAdjustments(month, year, employeeId = null) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['adjustments'], 'readonly');
                const store = transaction.objectStore('adjustments');
                const index = store.index('month');
                const range = IDBKeyRange.only(month);
                const request = index.getAll(range);
                
                request.onsuccess = (event) => {
                    let adjustments = event.target.result || [];
                    
                    // فلترة حسب السنة
                    adjustments = adjustments.filter(a => a.year === year);
                    
                    // فلترة حسب الموظف إذا كان محدداً
                    if (employeeId) {
                        adjustments = adjustments.filter(a => a.employeeId === employeeId);
                    }
                    
                    resolve(adjustments);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في جلب التعديلات:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية التعديلات:', error);
                reject(error);
            }
        });
    },
    
    async saveAdjustment(adjustment) {
        await this.ensureInitialized();
        
        if (!adjustment.id) {
            adjustment.id = this.generateId('ADJ_');
        }
        
        adjustment.createdAt = new Date().toISOString();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['adjustments'], 'readwrite');
                const store = transaction.objectStore('adjustments');
                const request = store.put(adjustment);
                
                request.onsuccess = () => {
                    resolve(adjustment.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ التعديل:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ التعديل:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف المستخدمين ===========
    
    async getUsers() {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['users'], 'readonly');
                const store = transaction.objectStore('users');
                const request = store.getAll();
                
                request.onsuccess = (event) => {
                    let users = event.target.result;
                    
                    // إذا لم يوجد مستخدمين، إنشاء المستخدمين الافتراضيين
                    if (!users || users.length === 0) {
                        users = this.createDefaultUsers();
                        resolve(users);
                        
                        // حفظ المستخدمين الافتراضيين
                        setTimeout(() => {
                            users.forEach(user => this.saveUser(user));
                        }, 100);
                    } else {
                        resolve(users);
                    }
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في جلب المستخدمين:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية المستخدمين:', error);
                reject(error);
            }
        });
    },
    
    async saveUser(user) {
        await this.ensureInitialized();
        
        if (!user.id) {
            user.id = this.generateId('USR_');
        }
        
        // تشفير كلمة المرور (تطوير فقط - يجب استخدام تشفير أقوى في الإنتاج)
        if (user.password) {
            user.passwordHash = btoa(user.password);
            delete user.password;
        }
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['users'], 'readwrite');
                const store = transaction.objectStore('users');
                const request = store.put(user);
                
                request.onsuccess = () => {
                    resolve(user.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ المستخدم:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ المستخدم:', error);
                reject(error);
            }
        });
    },
    
    async authenticateUser(username, password) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['users'], 'readonly');
                const store = transaction.objectStore('users');
                const index = store.index('username');
                const request = index.get(username);
                
                request.onsuccess = (event) => {
                    const user = event.target.result;
                    
                    if (!user) {
                        resolve(null);
                        return;
                    }
                    
                    // التحقق من كلمة المرور (تطوير فقط)
                    const passwordHash = btoa(password);
                    if (user.passwordHash === passwordHash) {
                        // لا ترجع كلمة المرور
                        const { passwordHash, ...safeUser } = user;
                        resolve(safeUser);
                    } else {
                        resolve(null);
                    }
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في المصادقة:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية المصادقة:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف النسخ الاحتياطي ===========
    
    async createBackup() {
        await this.ensureInitialized();
        
        try {
            const backupData = {
                id: this.generateId('BKP_'),
                date: new Date().toISOString(),
                data: {
                    employees: await this.getEmployees(),
                    branches: await this.getBranches(),
                    exchangeRates: await this.getExchangeRates(),
                    settings: await this.getSettings()
                }
            };
            
            // حفظ النسخة الاحتياطية
            await this.saveBackup(backupData);
            
            // حفظ على OneDrive إذا كان ذلك متاحاً
            if (window.AppState.isOnline) {
                await this.uploadToOneDrive(backupData);
            }
            
            return backupData;
        } catch (error) {
            console.error('❌ خطأ في إنشاء النسخة الاحتياطية:', error);
            throw error;
        }
    },
    
    async saveBackup(backup) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['backups'], 'readwrite');
                const store = transaction.objectStore('backups');
                const request = store.put(backup);
                
                request.onsuccess = () => {
                    resolve(backup.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ النسخة الاحتياطية:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ النسخة الاحتياطية:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف سجلات المراجعة ===========
    
    async logAudit(action, details, userId = null) {
        if (!APP_CONFIG.audit.enabled) return;
        
        await this.ensureInitialized();
        
        const log = {
            id: this.generateId('LOG_'),
            userId: userId || (window.AppState.user?.id || 'system'),
            action: action,
            details: details,
            ip: APP_CONFIG.audit.trackIP ? await this.getClientIP() : null,
            userAgent: navigator.userAgent,
            date: new Date().toISOString()
        };
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['auditLogs'], 'readwrite');
                const store = transaction.objectStore('auditLogs');
                const request = store.put(log);
                
                request.onsuccess = () => {
                    resolve(log.id);
                };
                
                request.onerror = (event) => {
                    console.error('❌ خطأ في حفظ سجل المراجعة:', event.target.error);
                    reject(event.target.error);
                };
            } catch (error) {
                console.error('❌ خطأ في عملية حفظ سجل المراجعة:', error);
                reject(error);
            }
        });
    },
    
    // =========== وظائف مساعدة ===========
    
    async ensureInitialized() {
        if (!this.isInitialized) {
            await this.initialize();
        }
    },
    
    generateId(prefix = '') {
        return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    },
    
    createDefaultBranches() {
        const defaultBranches = [];
        
        // فروع النظام السعودي
        const saudiBranches = APP_CONFIG.systems.saudi.branches;
        saudiBranches.forEach((branchName, index) => {
            defaultBranches.push({
                id: `BR_SA_${index + 1}`,
                name: branchName,
                system: 'saudi',
                country: 'SA',
                currency: 'SAR',
                address: '',
                phone: '',
                email: '',
                manager: '',
                isActive: true
            });
        });
        
        // فروع النظام المصري
        const egyptBranches = APP_CONFIG.systems.egypt.branches;
        egyptBranches.forEach((branchName, index) => {
            defaultBranches.push({
                id: `BR_EG_${index + 1}`,
                name: branchName,
                system: 'egypt',
                country: 'EG',
                currency: 'EGP',
                address: '',
                phone: '',
                email: '',
                manager: '',
                isActive: true
            });
        });
        
        return defaultBranches;
    },
    
    createDefaultUsers() {
        return [
            {
                id: 'USR_ADMIN_1',
                username: 'admin',
                name: 'مدير النظام',
                email: 'admin@company.com',
                role: 'admin',
                branch: 'Modern IT',
                isActive: true,
                password: '123456'
            },
            {
                id: 'USR_ACC_1',
                username: 'accountant',
                name: 'محاسب',
                email: 'accountant@company.com',
                role: 'accountant',
                branch: 'Pattern IT',
                isActive: true,
                password: '123456'
            },
            {
                id: 'USR_DATA_1',
                username: 'dataentry',
                name: 'مدخل بيانات',
                email: 'dataentry@company.com',
                role: 'data_entry',
                branch: 'Experience ICT',
                isActive: true,
                password: '123456'
            }
        ];
    },
    
    async getClientIP() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip;
        } catch (error) {
            return '127.0.0.1';
        }
    },
    
    async getSettings(key = null) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['settings'], 'readonly');
                const store = transaction.objectStore('settings');
                
                if (key) {
                    const request = store.get(key);
                    request.onsuccess = (event) => {
                        resolve(event.target.result?.value || null);
                    };
                } else {
                    const request = store.getAll();
                    request.onsuccess = (event) => {
                        const settings = {};
                        event.target.result.forEach(item => {
                            settings[item.key] = item.value;
                        });
                        resolve(settings);
                    };
                }
                
                transaction.onerror = (event) => {
                    reject(event.target.error);
                };
            } catch (error) {
                reject(error);
            }
        });
    },
    
    async saveSetting(key, value) {
        await this.ensureInitialized();
        
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction(['settings'], 'readwrite');
                const store = transaction.objectStore('settings');
                const request = store.put({ key, value });
                
                request.onsuccess = () => {
                    resolve(true);
                };
                
                request.onerror = (event) => {
                    reject(event.target.error);
                };
            } catch (error) {
                reject(error);
            }
        });
    },
    
    // =========== مزامنة مع OneDrive ===========
    
    async uploadToOneDrive(data) {
        // هذه الوظيفة ستنفذ لاحقاً باستخدام OneDrive API
        console.log('☁️ جاري رفع البيانات إلى OneDrive...', data.id);
        return true;
    },
    
    async downloadFromOneDrive(backupId) {
        // هذه الوظيفة ستنفذ لاحقاً باستخدام OneDrive API
        console.log('☁️ جاري تنزيل البيانات من OneDrive...', backupId);
        return null;
    },
    
    // =========== استيراد/تصدير ===========
    
    async exportData(format = 'json') {
        const data = {
            employees: await this.getEmployees(),
            branches: await this.getBranches(),
            exchangeRates: await this.getExchangeRates(),
            users: await this.getUsers(),
            settings: await this.getSettings(),
            exportDate: new Date().toISOString(),
            version: APP_CONFIG.version
        };
        
        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        } else if (format === 'csv') {
            // تحويل للـ CSV (سيتم تنفيذ لاحقاً)
            return this.convertToCSV(data);
        }
    },
    
    async importData(jsonData, options = { clearExisting: false }) {
        try {
            const data = JSON.parse(jsonData);
            
            if (options.clearExisting) {
                // مسح البيانات الحالية (يجب الحذر!)
                await this.clearAllData();
            }
            
            // استيراد الموظفين
            if (data.employees) {
                for (const employee of data.employees) {
                    await this.saveEmployee(employee);
                }
            }
            
            // استيراد الفروع
            if (data.branches) {
                for (const branch of data.branches) {
                    await this.saveBranch(branch);
                }
            }
            
            // استيراد أسعار الصرف
            if (data.exchangeRates) {
                for (const rate of data.exchangeRates) {
                    await this.saveExchangeRate(rate);
                }
            }
            
            return true;
        } catch (error) {
            console.error('❌ خطأ في استيراد البيانات:', error);
            throw error;
        }
    },
    
    async clearAllData() {
        // هذه الوظيفة خطيرة ويجب استخدامها بحذر
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction([
                    'employees', 'branches', 'payrolls', 'adjustments',
                    'exchangeRates', 'users', 'settings', 'backups', 'auditLogs'
                ], 'readwrite');
                
                let completed = 0;
                const totalStores = 9;
                
                const checkCompletion = () => {
                    completed++;
                    if (completed === totalStores) {
                        resolve(true);
                    }
                };
                
                // مسح كل المخازن
                transaction.objectStore('employees').clear();
                transaction.objectStore('branches').clear();
                transaction.objectStore('payrolls').clear();
                transaction.objectStore('adjustments').clear();
                transaction.objectStore('exchangeRates').clear();
                transaction.objectStore('users').clear();
                transaction.objectStore('settings').clear();
                transaction.objectStore('backups').clear();
                transaction.objectStore('auditLogs').clear();
                
                transaction.oncomplete = () => {
                    resolve(true);
                };
                
                transaction.onerror = (event) => {
                    reject(event.target.error);
                };
            } catch (error) {
                reject(error);
            }
        });
    },
    
    // =========== ترحيل البيانات من LocalStorage ===========
    
    async migrateFromLocalStorage() {
        try {
            // تحقق إذا كانت هناك بيانات قديمة في LocalStorage
            const oldEmployees = localStorage.getItem('salary_employees');
            const oldRates = localStorage.getItem('salary_exchange_rates');
            
            if (oldEmployees) {
                const employees = JSON.parse(oldEmployees);
                for (const employee of employees) {
                    await this.saveEmployee(employee);
                }
                localStorage.removeItem('salary_employees');
                console.log('✅ تم ترحيل بيانات الموظفين من LocalStorage');
            }
            
            if (oldRates) {
                const rates = JSON.parse(oldRates);
                // تحويل التنسيق القديم للتنسيق الجديد
                for (const [fromCurrency, toCurrencies] of Object.entries(rates)) {
                    for (const [toCurrency, rate] of Object.entries(toCurrencies)) {
                        await this.saveExchangeRate({
                            from: fromCurrency,
                            to: toCurrency,
                            rate: rate
                        });
                    }
                }
                localStorage.removeItem('salary_exchange_rates');
                console.log('✅ تم ترحيل أسعار الصرف من LocalStorage');
            }
        } catch (error) {
            console.error('❌ خطأ في ترحيل البيانات:', error);
        }
    }
};

// تهيئة قاعدة البيانات عند تحميل الملف
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await database.initialize();
        console.log('✅ قاعدة البيانات جاهزة للاستخدام');
    } catch (error) {
        console.error('❌ فشل في تهيئة قاعدة البيانات:', error);
    }
});