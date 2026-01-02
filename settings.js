// modules/settings.js - إعدادات النظام
window.settingsModule = {
    // بيانات الموديول
    data: {
        settings: {},
        taxRules: [],
        insuranceRules: [],
        systemSettings: {}
    },
    
    // تهيئة الموديول
    init: function() {
        this.loadSettings();
        this.renderSettingsSection();
    },
    
    // الحصول على محتوى القسم
    getContent: function() {
        return `
            <div class="settings-section">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2><i class="fas fa-cog"></i> إعدادات النظام</h2>
                    <div class="d-flex gap-2">
                        <button class="btn btn-primary" onclick="window.settingsModule.saveAllSettings()">
                            <i class="fas fa-save"></i> حفظ الكل
                        </button>
                        <button class="btn btn-success" onclick="window.settingsModule.exportSettings()">
                            <i class="fas fa-download"></i> تصدير الإعدادات
                        </button>
                        <button class="btn btn-danger" onclick="window.settingsModule.resetSettings()">
                            <i class="fas fa-redo"></i> إعادة تعيين
                        </button>
                    </div>
                </div>
                
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <strong>تنبيه:</strong> التعديل في هذه الإعدادات قد يؤثر على جميع حسابات النظام
                </div>
                
                <div class="row">
                    <div class="col-md-3">
                        <div class="list-group mb-4" id="settings-menu">
                            <a class="list-group-item list-group-item-action active" data-section="general">
                                <i class="fas fa-sliders-h"></i> الإعدادات العامة
                            </a>
                            <a class="list-group-item list-group-item-action" data-section="tax">
                                <i class="fas fa-percentage"></i> قواعد الضرائب
                            </a>
                            <a class="list-group-item list-group-item-action" data-section="insurance">
                                <i class="fas fa-shield-alt"></i> قواعد التأمينات
                            </a>
                            <a class="list-group-item list-group-item-action" data-section="payroll">
                                <i class="fas fa-money-bill-wave"></i> إعدادات الرواتب
                            </a>
                            <a class="list-group-item list-group-item-action" data-section="company">
                                <i class="fas fa-building"></i> بيانات الشركة
                            </a>
                            <a class="list-group-item list-group-item-action" data-section="backup">
                                <i class="fas fa-database"></i> النسخ الاحتياطي
                            </a>
                        </div>
                    </div>
                    
                    <div class="col-md-9">
                        <div id="settings-content">
                            <!-- يتم تعبئته حسب الاختيار -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // تحميل الإعدادات
    loadSettings: function() {
        const savedSettings = localStorage.getItem('salary_system_settings');
        const savedTaxRules = localStorage.getItem('salary_tax_rules');
        const savedInsuranceRules = localStorage.getItem('salary_insurance_rules');
        
        if (savedSettings) {
            this.data.settings = JSON.parse(savedSettings);
        } else {
            this.data.settings = this.getDefaultSettings();
        }
        
        if (savedTaxRules) {
            this.data.taxRules = JSON.parse(savedTaxRules);
        } else {
            this.data.taxRules = this.getDefaultTaxRules();
        }
        
        if (savedInsuranceRules) {
            this.data.insuranceRules = JSON.parse(savedInsuranceRules);
        } else {
            this.data.insuranceRules = this.getDefaultInsuranceRules();
        }
    },
    
    // الحصول على الإعدادات الافتراضية
    getDefaultSettings: function() {
        return {
            companyName: window.APP_CONFIG.companyName,
            currency: 'SAR',
            language: 'ar',
            dateFormat: 'dd/MM/yyyy',
            timezone: 'Asia/Riyadh',
            autoBackup: true,
            backupInterval: 'daily',
            notifications: true,
            emailNotifications: false,
            defaultMonth: new Date().getMonth() + 1,
            defaultYear: new Date().getFullYear(),
            exchangeRateAutoUpdate: true,
            payrollAutoCalc: true,
            taxIncluded: true,
            insuranceIncluded: true
        };
    },
    
    // الحصول على قواعد الضرائب الافتراضية
    getDefaultTaxRules: function() {
        return [
            {
                id: 'tax_egypt',
                name: 'الضرائب المصرية',
                country: 'EG',
                brackets: [
                    { from: 0, to: 40000, rate: 0 },
                    { from: 40001, to: 55000, rate: 0.10 },
                    { from: 55001, to: 70000, rate: 0.15 },
                    { from: 70001, to: 200000, rate: 0.20 },
                    { from: 200001, to: 400000, rate: 0.225 },
                    { from: 400001, to: 1200000, rate: 0.25 },
                    { from: 1200001, to: 999999999, rate: 0.275 }
                ],
                freeAmount: 20000,
                appliesTo: ['employee'],
                active: true
            },
            {
                id: 'tax_saudi',
                name: 'الضرائب السعودية',
                country: 'SA',
                brackets: [
                    { from: 0, to: 100000, rate: 0 },
                    { from: 100001, to: 500000, rate: 0.05 },
                    { from: 500001, to: 1000000, rate: 0.10 },
                    { from: 1000001, to: 999999999, rate: 0.20 }
                ],
                freeAmount: 100000,
                appliesTo: ['company'],
                active: false
            }
        ];
    },
    
    // الحصول على قواعد التأمينات الافتراضية
    getDefaultInsuranceRules: function() {
        return [
            {
                id: 'insurance_egypt',
                name: 'التأمينات المصرية',
                country: 'EG',
                employeeRate: 0.1125,
                employerRate: 0.1975,
                minSalary: 3500,
                maxSalary: 14500,
                appliesTo: ['all'],
                active: true
            },
            {
                id: 'insurance_saudi_saudi',
                name: 'تأمينات السعودي (موظف سعودي)',
                country: 'SA',
                employeeRate: 0.0975,
                employerRate: 0.1175,
                minSalary: 0,
                maxSalary: 45000,
                appliesTo: ['saudi'],
                active: true
            },
            {
                id: 'insurance_saudi_foreign',
                name: 'تأمينات السعودي (موظف أجنبي)',
                country: 'SA',
                employeeRate: 0,
                employerRate: 0.02,
                minSalary: 0,
                maxSalary: 45000,
                appliesTo: ['non-saudi'],
                active: true
            }
        ];
    },
    
    // حفظ الإعدادات
    saveSettings: function() {
        localStorage.setItem('salary_system_settings', JSON.stringify(this.data.settings));
        localStorage.setItem('salary_tax_rules', JSON.stringify(this.data.taxRules));
        localStorage.setItem('salary_insurance_rules', JSON.stringify(this.data.insuranceRules));
        
        window.notifications.show('تم حفظ الإعدادات', 'success');
    },
    
    // عرض قسم الإعدادات
    renderSettingsSection: function() {
        this.renderSettingsMenu();
        this.renderGeneralSettings();
        
        // إضافة مستمعين للأحداث
        setTimeout(() => {
            this.setupSettingsMenu();
        }, 100);
    },
    
    // إعداد قائمة الإعدادات
    setupSettingsMenu: function() {
        const menuItems = document.querySelectorAll('#settings-menu .list-group-item');
        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                
                // إزالة النشاط من جميع العناصر
                menuItems.forEach(i => i.classList.remove('active'));
                
                // إضافة النشاط للعنصر المحدد
                item.classList.add('active');
                
                // عرض القسم المحدد
                const section = item.getAttribute('data-section');
                this.showSettingsSection(section);
            });
        });
    },
    
    // عرض قسم معين
    showSettingsSection: function(section) {
        switch (section) {
            case 'general':
                this.renderGeneralSettings();
                break;
            case 'tax':
                this.renderTaxSettings();
                break;
            case 'insurance':
                this.renderInsuranceSettings();
                break;
            case 'payroll':
                this.renderPayrollSettings();
                break;
            case 'company':
                this.renderCompanySettings();
                break;
            case 'backup':
                this.renderBackupSettings();
                break;
        }
    },
    
    // عرض الإعدادات العامة
    renderGeneralSettings: function() {
        const content = document.getElementById('settings-content');
        if (!content) return;
        
        content.innerHTML = `
            <div class="data-table">
                <div class="table-header">
                    <h5 class="mb-0"><i class="fas fa-sliders-h"></i> الإعدادات العامة</h5>
                </div>
                <div class="p-3">
                    <form id="generalSettingsForm">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">اسم النظام</label>
                                    <input type="text" class="form-control" id="system-name" 
                                           value="${this.data.settings.companyName || window.APP_CONFIG.companyName}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">اللغة الافتراضية</label>
                                    <select class="form-select" id="system-language">
                                        <option value="ar" ${this.data.settings.language === 'ar' ? 'selected' : ''}>العربية</option>
                                        <option value="en" ${this.data.settings.language === 'en' ? 'selected' : ''}>الإنجليزية</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">تنسيق التاريخ</label>
                                    <select class="form-select" id="date-format">
                                        <option value="dd/MM/yyyy" ${this.data.settings.dateFormat === 'dd/MM/yyyy' ? 'selected' : ''}>يوم/شهر/سنة</option>
                                        <option value="MM/dd/yyyy" ${this.data.settings.dateFormat === 'MM/dd/yyyy' ? 'selected' : ''}>شهر/يوم/سنة</option>
                                        <option value="yyyy-MM-dd" ${this.data.settings.dateFormat === 'yyyy-MM-dd' ? 'selected' : ''}>سنة-شهر-يوم</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">المنطقة الزمنية</label>
                                    <select class="form-select" id="timezone">
                                        <option value="Asia/Riyadh" ${this.data.settings.timezone === 'Asia/Riyadh' ? 'selected' : ''}>السعودية (الرياض)</option>
                                        <option value="Africa/Cairo" ${this.data.settings.timezone === 'Africa/Cairo' ? 'selected' : ''}>مصر (القاهرة)</option>
                                        <option value="UTC" ${this.data.settings.timezone === 'UTC' ? 'selected' : ''}>توقيت عالمي</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">العملة الافتراضية</label>
                                    <select class="form-select" id="default-currency">
                                        <option value="SAR" ${this.data.settings.currency === 'SAR' ? 'selected' : ''}>الريال السعودي (﷼)</option>
                                        <option value="EGP" ${this.data.settings.currency === 'EGP' ? 'selected' : ''}>الجنيه المصري (ج.م)</option>
                                        <option value="USD" ${this.data.settings.currency === 'USD' ? 'selected' : ''}>الدولار الأمريكي ($)</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">الشهر الافتراضي</label>
                                    <select class="form-select" id="default-month">
                                        ${Array.from({length: 12}, (_, i) => {
                                            const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                                                               'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
                                            const selected = (this.data.settings.defaultMonth || new Date().getMonth() + 1) === (i + 1);
                                            return `<option value="${i + 1}" ${selected ? 'selected' : ''}>${monthNames[i]}</option>`;
                                        }).join('')}
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="auto-backup" 
                                               ${this.data.settings.autoBackup ? 'checked' : ''}>
                                        <label class="form-check-label" for="auto-backup">
                                            النسخ الاحتياطي التلقائي
                                        </label>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="exchange-rate-auto" 
                                               ${this.data.settings.exchangeRateAutoUpdate ? 'checked' : ''}>
                                        <label class="form-check-label" for="exchange-rate-auto">
                                            تحديث أسعار الصرف تلقائياً
                                        </label>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="payroll-auto-calc" 
                                               ${this.data.settings.payrollAutoCalc ? 'checked' : ''}>
                                        <label class="form-check-label" for="payroll-auto-calc">
                                            حساب الرواتب تلقائياً
                                        </label>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="notifications" 
                                               ${this.data.settings.notifications ? 'checked' : ''}>
                                        <label class="form-check-label" for="notifications">
                                            تفعيل الإشعارات
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-3">
                            <button type="button" class="btn btn-primary" onclick="window.settingsModule.saveGeneralSettings()">
                                <i class="fas fa-save"></i> حفظ الإعدادات العامة
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },
    
    // حفظ الإعدادات العامة
    saveGeneralSettings: function() {
        this.data.settings.companyName = document.getElementById('system-name').value;
        this.data.settings.language = document.getElementById('system-language').value;
        this.data.settings.dateFormat = document.getElementById('date-format').value;
        this.data.settings.timezone = document.getElementById('timezone').value;
        this.data.settings.currency = document.getElementById('default-currency').value;
        this.data.settings.defaultMonth = parseInt(document.getElementById('default-month').value);
        this.data.settings.autoBackup = document.getElementById('auto-backup').checked;
        this.data.settings.exchangeRateAutoUpdate = document.getElementById('exchange-rate-auto').checked;
        this.data.settings.payrollAutoCalc = document.getElementById('payroll-auto-calc').checked;
        this.data.settings.notifications = document.getElementById('notifications').checked;
        
        this.saveSettings();
        
        // تحديث اسم الشركة في التطبيق
        if (window.APP_CONFIG) {
            window.APP_CONFIG.companyName = this.data.settings.companyName;
        }
        
        window.notifications.show('تم حفظ الإعدادات العامة', 'success');
    },
    
    // عرض إعدادات الضرائب
    renderTaxSettings: function() {
        const content = document.getElementById('settings-content');
        if (!content) return;
        
        let taxRulesHTML = '';
        
        this.data.taxRules.forEach((rule, index) => {
            taxRulesHTML += `
                <div class="card mb-3">
                    <div class="card-header">
                        <div class="d-flex justify-content-between align-items-center">
                            <h6 class="mb-0">${rule.name}</h6>
                            <div>
                                <div class="form-check form-switch">
                                    <input class="form-check-input" type="checkbox" 
                                           ${rule.active ? 'checked' : ''}
                                           onchange="window.settingsModule.toggleTaxRule(${index}, this.checked)">
                                    <label class="form-check-label">${rule.active ? 'مفعل' : 'معطل'}</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-4">
                                <p><strong>البلد:</strong> ${rule.country === 'EG' ? 'مصر' : 'السعودية'}</p>
                            </div>
                            <div class="col-md-4">
                                <p><strong>المبلغ المعفى:</strong> ${window.utils.formatNumber(rule.freeAmount)}</p>
                            </div>
                            <div class="col-md-4">
                                <p><strong>يطبق على:</strong> ${rule.appliesTo.join(', ')}</p>
                            </div>
                        </div>
                        
                        <h6 class="mt-3">شرائح الضريبة:</h6>
                        <div class="table-responsive">
                            <table class="table table-sm">
                                <thead>
                                    <tr>
                                        <th>من</th>
                                        <th>إلى</th>
                                        <th>النسبة %</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rule.brackets.map(bracket => `
                                        <tr>
                                            <td>${window.utils.formatNumber(bracket.from)}</td>
                                            <td>${bracket.to === 999999999 ? 'أكثر' : window.utils.formatNumber(bracket.to)}</td>
                                            <td>${(bracket.rate * 100).toFixed(2)}%</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="mt-3">
                            <button class="btn btn-sm btn-warning me-2" onclick="window.settingsModule.editTaxRule(${index})">
                                <i class="fas fa-edit"></i> تعديل
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="window.settingsModule.deleteTaxRule(${index})">
                                <i class="fas fa-trash"></i> حذف
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        content.innerHTML = `
            <div class="data-table">
                <div class="table-header">
                    <h5 class="mb-0"><i class="fas fa-percentage"></i> قواعد الضرائب</h5>
                </div>
                <div class="p-3">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <p class="mb-0">إدارة قواعد الضرائب لكل نظام</p>
                        </div>
                        <button class="btn btn-primary" onclick="window.settingsModule.showAddTaxRuleModal()">
                            <i class="fas fa-plus"></i> إضافة قاعدة
                        </button>
                    </div>
                    
                    <div id="tax-rules-list">
                        ${taxRulesHTML || '<p class="text-muted text-center py-4">لا توجد قواعد ضرائب</p>'}
                    </div>
                </div>
            </div>
        `;
    },
    
    // عرض إعدادات التأمينات
    renderInsuranceSettings: function() {
        const content = document.getElementById('settings-content');
        if (!content) return;
        
        let insuranceRulesHTML = '';
        
        this.data.insuranceRules.forEach((rule, index) => {
            insuranceRulesHTML += `
                <div class="card mb-3">
                    <div class="card-header">
                        <div class="d-flex justify-content-between align-items-center">
                            <h6 class="mb-0">${rule.name}</h6>
                            <div>
                                <div class="form-check form-switch">
                                    <input class="form-check-input" type="checkbox" 
                                           ${rule.active ? 'checked' : ''}
                                           onchange="window.settingsModule.toggleInsuranceRule(${index}, this.checked)">
                                    <label class="form-check-label">${rule.active ? 'مفعل' : 'معطل'}</label>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-3">
                                <p><strong>البلد:</strong> ${rule.country === 'EG' ? 'مصر' : 'السعودية'}</p>
                            </div>
                            <div class="col-md-3">
                                <p><strong>نسبة الموظف:</strong> ${(rule.employeeRate * 100).toFixed(2)}%</p>
                            </div>
                            <div class="col-md-3">
                                <p><strong>نسبة الشركة:</strong> ${(rule.employerRate * 100).toFixed(2)}%</p>
                            </div>
                            <div class="col-md-3">
                                <p><strong>يطبق على:</strong> ${rule.appliesTo === 'all' ? 'الجميع' : rule.appliesTo}</p>
                            </div>
                        </div>
                        
                        <div class="row mt-2">
                            <div class="col-md-6">
                                <p><strong>الحد الأدنى للأجر التأميني:</strong> ${window.utils.formatNumber(rule.minSalary)}</p>
                            </div>
                            <div class="col-md-6">
                                <p><strong>الحد الأقصى للأجر التأميني:</strong> ${window.utils.formatNumber(rule.maxSalary)}</p>
                            </div>
                        </div>
                        
                        <div class="mt-3">
                            <button class="btn btn-sm btn-warning me-2" onclick="window.settingsModule.editInsuranceRule(${index})">
                                <i class="fas fa-edit"></i> تعديل
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="window.settingsModule.deleteInsuranceRule(${index})">
                                <i class="fas fa-trash"></i> حذف
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        content.innerHTML = `
            <div class="data-table">
                <div class="table-header">
                    <h5 class="mb-0"><i class="fas fa-shield-alt"></i> قواعد التأمينات</h5>
                </div>
                <div class="p-3">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <p class="mb-0">إدارة قواعد التأمينات الاجتماعية</p>
                        </div>
                        <button class="btn btn-primary" onclick="window.settingsModule.showAddInsuranceRuleModal()">
                            <i class="fas fa-plus"></i> إضافة قاعدة
                        </button>
                    </div>
                    
                    <div id="insurance-rules-list">
                        ${insuranceRulesHTML || '<p class="text-muted text-center py-4">لا توجد قواعد تأمينات</p>'}
                    </div>
                </div>
            </div>
        `;
    },
    
    // عرض إعدادات الرواتب
    renderPayrollSettings: function() {
        const content = document.getElementById('settings-content');
        if (!content) return;
        
        content.innerHTML = `
            <div class="data-table">
                <div class="table-header">
                    <h5 class="mb-0"><i class="fas fa-money-bill-wave"></i> إعدادات الرواتب</h5>
                </div>
                <div class="p-3">
                    <form id="payrollSettingsForm">
                        <h6>الإعدادات الأساسية</h6>
                        <div class="row mb-4">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">عدد أيام العمل في الشهر</label>
                                    <input type="number" class="form-control" id="work-days-per-month" 
                                           value="${this.data.settings.workDaysPerMonth || 30}" min="20" max="31">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">ساعات العمل اليومية</label>
                                    <input type="number" class="form-control" id="work-hours-per-day" 
                                           value="${this.data.settings.workHoursPerDay || 8}" min="4" max="12">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">سعر ساعة العمل الإضافي</label>
                                    <select class="form-select" id="overtime-rate">
                                        <option value="1.5" ${this.data.settings.overtimeRate === 1.5 ? 'selected' : ''}>1.5 (الراتب الأساسي)</option>
                                        <option value="2" ${this.data.settings.overtimeRate === 2 ? 'selected' : ''}>2 (ضعف الراتب الأساسي)</option>
                                        <option value="2.5" ${this.data.settings.overtimeRate === 2.5 ? 'selected' : ''}>2.5</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">حد الغياب المسموح (أيام)</label>
                                    <input type="number" class="form-control" id="allowed-absence-days" 
                                           value="${this.data.settings.allowedAbsenceDays || 5}" min="0" max="30">
                                </div>
                            </div>
                        </div>
                        
                        <h6>الاستقطاعات</h6>
                        <div class="row mb-4">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="include-tax" 
                                               ${this.data.settings.taxIncluded ? 'checked' : ''}>
                                        <label class="form-check-label" for="include-tax">
                                            تضمين الضرائب في الحساب
                                        </label>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="include-insurance" 
                                               ${this.data.settings.insuranceIncluded ? 'checked' : ''}>
                                        <label class="form-check-label" for="include-insurance">
                                            تضمين التأمينات في الحساب
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="include-absence" 
                                               ${this.data.settings.absenceIncluded !== false ? 'checked' : ''}>
                                        <label class="form-check-label" for="include-absence">
                                            استقطاع أيام الغياب
                                        </label>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <div class="form-check form-switch">
                                        <input class="form-check-input" type="checkbox" id="include-advances" 
                                               ${this.data.settings.advancesIncluded !== false ? 'checked' : ''}>
                                        <label class="form-check-label" for="include-advances">
                                            استقطاع السلف
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <h6>إعدادات الإغلاق الشهري</h6>
                        <div class="row mb-4">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">يوم إغلاق الرواتب</label>
                                    <select class="form-select" id="payroll-closing-day">
                                        ${Array.from({length: 28}, (_, i) => {
                                            const day = i + 1;
                                            const selected = this.data.settings.payrollClosingDay === day;
                                            return `<option value="${day}" ${selected ? 'selected' : ''}>${day}</option>`;
                                        }).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">تذكير قبل الإغلاق (أيام)</label>
                                    <input type="number" class="form-control" id="closing-reminder-days" 
                                           value="${this.data.settings.closingReminderDays || 3}" min="1" max="7">
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-3">
                            <button type="button" class="btn btn-primary" onclick="window.settingsModule.savePayrollSettings()">
                                <i class="fas fa-save"></i> حفظ إعدادات الرواتب
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },
    
    // حفظ إعدادات الرواتب
    savePayrollSettings: function() {
        this.data.settings.workDaysPerMonth = parseInt(document.getElementById('work-days-per-month').value) || 30;
        this.data.settings.workHoursPerDay = parseInt(document.getElementById('work-hours-per-day').value) || 8;
        this.data.settings.overtimeRate = parseFloat(document.getElementById('overtime-rate').value) || 1.5;
        this.data.settings.allowedAbsenceDays = parseInt(document.getElementById('allowed-absence-days').value) || 5;
        this.data.settings.taxIncluded = document.getElementById('include-tax').checked;
        this.data.settings.insuranceIncluded = document.getElementById('include-insurance').checked;
        this.data.settings.absenceIncluded = document.getElementById('include-absence').checked;
        this.data.settings.advancesIncluded = document.getElementById('include-advances').checked;
        this.data.settings.payrollClosingDay = parseInt(document.getElementById('payroll-closing-day').value) || 25;
        this.data.settings.closingReminderDays = parseInt(document.getElementById('closing-reminder-days').value) || 3;
        
        this.saveSettings();
        window.notifications.show('تم حفظ إعدادات الرواتب', 'success');
    },
    
    // عرض بيانات الشركة
    renderCompanySettings: function() {
        const content = document.getElementById('settings-content');
        if (!content) return;
        
        content.innerHTML = `
            <div class="data-table">
                <div class="table-header">
                    <h5 class="mb-0"><i class="fas fa-building"></i> بيانات الشركة</h5>
                </div>
                <div class="p-3">
                    <form id="companySettingsForm">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">اسم الشركة *</label>
                                    <input type="text" class="form-control" id="company-name" 
                                           value="${window.APP_CONFIG.companyName}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">السجل التجاري</label>
                                    <input type="text" class="form-control" id="commercial-register" 
                                           value="${window.APP_CONFIG.commercialRegister || ''}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">الرقم الضريبي</label>
                                    <input type="text" class="form-control" id="tax-number" 
                                           value="${window.APP_CONFIG.taxNumber || ''}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">عنوان المقر الرئيسي</label>
                                    <textarea class="form-control" id="company-address" rows="2">${window.APP_CONFIG.companyAddress || ''}</textarea>
                                </div>
                            </div>
                            
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">هاتف الشركة</label>
                                    <input type="tel" class="form-control" id="company-phone" 
                                           value="${window.APP_CONFIG.companyPhone || ''}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">البريد الإلكتروني</label>
                                    <input type="email" class="form-control" id="company-email" 
                                           value="${window.APP_CONFIG.companyEmail || ''}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">الموقع الإلكتروني</label>
                                    <input type="url" class="form-control" id="company-website" 
                                           value="${window.APP_CONFIG.companyWebsite || ''}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">الشعار</label>
                                    <input type="text" class="form-control" id="company-logo" 
                                           value="${window.APP_CONFIG.companyLogo || ''}" 
                                           placeholder="رابط صورة الشعار">
                                </div>
                            </div>
                        </div>
                        
                        <h6 class="mt-4">بيانات المسؤول</h6>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">اسم المسؤول</label>
                                    <input type="text" class="form-control" id="admin-name" 
                                           value="${window.APP_CONFIG.adminName || ''}">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">هاتف المسؤول</label>
                                    <input type="tel" class="form-control" id="admin-phone" 
                                           value="${window.APP_CONFIG.adminPhone || ''}">
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-3">
                            <button type="button" class="btn btn-primary" onclick="window.settingsModule.saveCompanySettings()">
                                <i class="fas fa-save"></i> حفظ بيانات الشركة
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },
    
    // حفظ بيانات الشركة
    saveCompanySettings: function() {
        const form = document.getElementById('companySettingsForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        // تحديث بيانات الشركة في APP_CONFIG
        window.APP_CONFIG.companyName = document.getElementById('company-name').value;
        window.APP_CONFIG.commercialRegister = document.getElementById('commercial-register').value;
        window.APP_CONFIG.taxNumber = document.getElementById('tax-number').value;
        window.APP_CONFIG.companyAddress = document.getElementById('company-address').value;
        window.APP_CONFIG.companyPhone = document.getElementById('company-phone').value;
        window.APP_CONFIG.companyEmail = document.getElementById('company-email').value;
        window.APP_CONFIG.companyWebsite = document.getElementById('company-website').value;
        window.APP_CONFIG.companyLogo = document.getElementById('company-logo').value;
        window.APP_CONFIG.adminName = document.getElementById('admin-name').value;
        window.APP_CONFIG.adminPhone = document.getElementById('admin-phone').value;
        
        // حفظ في localStorage
        localStorage.setItem('salary_company_settings', JSON.stringify(window.APP_CONFIG));
        
        window.notifications.show('تم حفظ بيانات الشركة', 'success');
    },
    
    // عرض إعدادات النسخ الاحتياطي
    renderBackupSettings: function() {
        const content = document.getElementById('settings-content');
        if (!content) return;
        
        content.innerHTML = `
            <div class="data-table">
                <div class="table-header">
                    <h5 class="mb-0"><i class="fas fa-database"></i> النسخ الاحتياطي</h5>
                </div>
                <div class="p-3">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body">
                                    <h5 class="card-title">إنشاء نسخة احتياطية</h5>
                                    <p class="card-text">حفظ نسخة كاملة من جميع البيانات الحالية</p>
                                    <div class="mt-3">
                                        <button class="btn btn-primary w-100" onclick="window.settingsModule.createBackup()">
                                            <i class="fas fa-save"></i> إنشاء نسخة احتياطية الآن
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-body">
                                    <h5 class="card-title">استعادة نسخة احتياطية</h5>
                                    <p class="card-text">استرجاع البيانات من نسخة سابقة</p>
                                    <div class="mt-3">
                                        <input type="file" class="form-control mb-2" id="backup-file" accept=".json">
                                        <button class="btn btn-success w-100" onclick="window.settingsModule.restoreBackup()">
                                            <i class="fas fa-upload"></i> استعادة من ملف
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="row mt-4">
                        <div class="col-md-12">
                            <div class="card">
                                <div class="card-body">
                                    <h5 class="card-title">النسخ الاحتياطية السابقة</h5>
                                    <div id="backup-list">
                                        <!-- يتم تعبئته بالنسخ الاحتياطية -->
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="alert alert-danger mt-4">
                        <i class="fas fa-exclamation-triangle"></i>
                        <strong>تحذير:</strong> عمليات النسخ الاحتياطي والاستعادة قد تؤدي إلى فقدان البيانات الحالية
                    </div>
                </div>
            </div>
        `;
        
        this.renderBackupList();
    },
    
    // عرض قائمة النسخ الاحتياطية
    renderBackupList: function() {
        const backupList = document.getElementById('backup-list');
        if (!backupList) return;
        
        const backups = this.getBackupList();
        
        if (backups.length === 0) {
            backupList.innerHTML = '<p class="text-muted text-center py-4">لا توجد نسخ احتياطية</p>';
            return;
        }
        
        let html = '<div class="table-responsive"><table class="table table-sm">';
        html += `
            <thead>
                <tr>
                    <th>التاريخ</th>
                    <th>الوقت</th>
                    <th>الحجم</th>
                    <th>عدد السجلات</th>
                    <th>الإجراءات</th>
                </tr>
            </thead>
            <tbody>
        `;
        
        backups.forEach((backup, index) => {
            html += `
                <tr>
                    <td>${backup.date}</td>
                    <td>${backup.time}</td>
                    <td>${backup.size}</td>
                    <td>${backup.records}</td>
                    <td>
                        <button class="btn btn-sm btn-success me-2" onclick="window.settingsModule.downloadBackup(${index})">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="window.settingsModule.deleteBackup(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table></div>';
        backupList.innerHTML = html;
    },
    
    // الحصول على قائمة النسخ الاحتياطية
    getBackupList: function() {
        const backups = [];
        
        // الحصول على جميع مفاتيح localStorage التي تبدأ بـ salary_backup_
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('salary_backup_')) {
                try {
                    const backupData = JSON.parse(localStorage.getItem(key));
                    backups.push({
                        key: key,
                        date: backupData.date || 'غير معروف',
                        time: backupData.time || 'غير معروف',
                        size: this.formatSize(key.length * 2), // تقدير الحجم
                        records: Object.keys(backupData.data || {}).length
                    });
                } catch (e) {
                    console.error('خطأ في قراءة النسخة الاحتياطية:', key, e);
                }
            }
        }
        
        return backups.sort((a, b) => b.key.localeCompare(a.key)); // ترتيب تنازلي حسب التاريخ
    },
    
    // تنسيق الحجم
    formatSize: function(bytes) {
        if (bytes < 1024) return bytes + ' بايت';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' ك.ب';
        return (bytes / (1024 * 1024)).toFixed(1) + ' م.ب';
    },
    
    // إنشاء نسخة احتياطية
    createBackup: function() {
        window.notifications.show('جار إنشاء النسخة الاحتياطية...', 'info');
        
        // جمع جميع البيانات من localStorage
        const backupData = {};
        const backupKeys = [
            'salary_employees',
            'salary_branches',
            'salary_system_settings',
            'salary_tax_rules',
            'salary_insurance_rules',
            'salary_exchange_rates',
            'salary_rate_history',
            'salary_reports'
        ];
        
        backupKeys.forEach(key => {
            const data = localStorage.getItem(key);
            if (data) {
                backupData[key] = JSON.parse(data);
            }
        });
        
        // إضافة بيانات شهر الرواتب الحالي إذا كان موجودًا
        if (window.currentMonth) {
            const monthKey = `payroll_${window.currentMonth.year}_${window.currentMonth.month}`;
            const payrollData = localStorage.getItem(monthKey);
            if (payrollData) {
                backupData[monthKey] = JSON.parse(payrollData);
            }
        }
        
        // إنشاء اسم ملف النسخة الاحتياطية
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupKey = `salary_backup_${timestamp}`;
        
        const backup = {
            date: new Date().toLocaleDateString('ar-SA'),
            time: new Date().toLocaleTimeString('ar-SA'),
            version: window.APP_CONFIG.version,
            data: backupData
        };
        
        // حفظ النسخة الاحتياطية
        localStorage.setItem(backupKey, JSON.stringify(backup));
        
        // تحديث القائمة
        this.renderBackupList();
        
        window.notifications.show('تم إنشاء النسخة الاحتياطية بنجاح', 'success');
        
        // تنزيل النسخة كملف
        this.downloadBackupFile(backup, `backup_${timestamp}.json`);
    },
    
    // تنزيل ملف النسخة الاحتياطية
    downloadBackupFile: function(backupData, fileName) {
        const dataStr = JSON.stringify(backupData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', fileName);
        linkElement.click();
    },
    
    // تنزيل نسخة احتياطية
    downloadBackup: function(index) {
        const backups = this.getBackupList();
        if (index >= backups.length) return;
        
        const backupKey = backups[index].key;
        const backupData = JSON.parse(localStorage.getItem(backupKey));
        
        if (backupData) {
            const fileName = `backup_${backupKey.replace('salary_backup_', '')}.json`;
            this.downloadBackupFile(backupData, fileName);
            window.notifications.show('جار تنزيل النسخة الاحتياطية...', 'info');
        }
    },
    
    // حذف نسخة احتياطية
    deleteBackup: function(index) {
        if (!confirm('هل أنت متأكد من حذف هذه النسخة الاحتياطية؟')) return;
        
        const backups = this.getBackupList();
        if (index >= backups.length) return;
        
        const backupKey = backups[index].key;
        localStorage.removeItem(backupKey);
        
        this.renderBackupList();
        window.notifications.show('تم حذف النسخة الاحتياطية', 'success');
    },
    
    // استعادة نسخة احتياطية
    restoreBackup: function() {
        const fileInput = document.getElementById('backup-file');
        if (!fileInput.files.length) {
            window.notifications.show('الرجاء اختيار ملف النسخة الاحتياطية', 'error');
            return;
        }
        
        const file = fileInput.files[0];
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const backupData = JSON.parse(e.target.result);
                
                if (!confirm('هل أنت متأكد من استعادة هذه النسخة؟ سيتم استبدال جميع البيانات الحالية.')) {
                    return;
                }
                
                window.notifications.show('جار استعادة النسخة الاحتياطية...', 'info');
                
                // استعادة البيانات
                if (backupData.data) {
                    Object.keys(backupData.data).forEach(key => {
                        localStorage.setItem(key, JSON.stringify(backupData.data[key]));
                    });
                }
                
                setTimeout(() => {
                    window.notifications.show('تم استعادة النسخة الاحتياطية بنجاح', 'success');
                    window.location.reload(); // إعادة تحميل الصفحة لتطبيق التغييرات
                }, 1000);
                
            } catch (error) {
                window.notifications.show('خطأ في قراءة ملف النسخة الاحتياطية', 'error');
                console.error('خطأ في استعادة النسخة:', error);
            }
        };
        
        reader.readAsText(file);
    },
    
    // حفظ جميع الإعدادات
    saveAllSettings: function() {
        this.saveSettings();
        window.notifications.show('تم حفظ جميع الإعدادات', 'success');
    },
    
    // تصدير الإعدادات
    exportSettings: function() {
        const settingsData = {
            systemSettings: this.data.settings,
            taxRules: this.data.taxRules,
            insuranceRules: this.data.insuranceRules,
            exportDate: new Date().toISOString(),
            version: window.APP_CONFIG.version
        };
        
        const dataStr = JSON.stringify(settingsData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const fileName = `system_settings_${new Date().toISOString().split('T')[0]}.json`;
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', fileName);
        linkElement.click();
        
        window.notifications.show('تم تصدير الإعدادات', 'success');
    },
    
    // إعادة تعيين الإعدادات
    resetSettings: function() {
        if (confirm('هل أنت متأكد من إعادة تعيين جميع الإعدادات إلى القيم الافتراضية؟')) {
            localStorage.removeItem('salary_system_settings');
            localStorage.removeItem('salary_tax_rules');
            localStorage.removeItem('salary_insurance_rules');
            
            this.data.settings = this.getDefaultSettings();
            this.data.taxRules = this.getDefaultTaxRules();
            this.data.insuranceRules = this.getDefaultInsuranceRules();
            
            this.saveSettings();
            this.renderSettingsSection();
            
            window.notifications.show('تم إعادة تعيين الإعدادات', 'success');
        }
    },
    
    // تفعيل/تعطيل قاعدة ضريبية
    toggleTaxRule: function(index, active) {
        if (this.data.taxRules[index]) {
            this.data.taxRules[index].active = active;
            this.saveSettings();
            window.notifications.show(`تم ${active ? 'تفعيل' : 'تعطيل'} قاعدة الضرائب`, 'success');
        }
    },
    
    // تفعيل/تعطيل قاعدة تأمينات
    toggleInsuranceRule: function(index, active) {
        if (this.data.insuranceRules[index]) {
            this.data.insuranceRules[index].active = active;
            this.saveSettings();
            window.notifications.show(`تم ${active ? 'تفعيل' : 'تعطيل'} قاعدة التأمينات`, 'success');
        }
    },
    
    // إضافة قاعدة ضريبية جديدة
    showAddTaxRuleModal: function() {
        const modalHTML = `
            <div class="modal fade show" id="addTaxRuleModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">إضافة قاعدة ضريبية جديدة</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <form id="taxRuleForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">اسم القاعدة *</label>
                                            <input type="text" class="form-control" id="tax-rule-name" required>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">البلد *</label>
                                            <select class="form-select" id="tax-rule-country" required>
                                                <option value="EG">مصر</option>
                                                <option value="SA">السعودية</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">المبلغ المعفى سنوياً</label>
                                            <input type="number" class="form-control" id="tax-free-amount" value="20000">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">يطبق على *</label>
                                            <select class="form-select" id="tax-applies-to" multiple required>
                                                <option value="employee">الموظف</option>
                                                <option value="company">الشركة</option>
                                                <option value="both">الاثنين معاً</option>
                                            </select>
                                            <small class="text-muted">اضغط Ctrl/Cmd لاختيار أكثر من واحد</small>
                                        </div>
                                    </div>
                                </div>
                                
                                <h6>شرائح الضريبة</h6>
                                <div id="tax-brackets-container">
                                    <div class="tax-bracket row mb-2">
                                        <div class="col-md-4">
                                            <input type="number" class="form-control" placeholder="من" value="0" min="0">
                                        </div>
                                        <div class="col-md-4">
                                            <input type="number" class="form-control" placeholder="إلى" value="40000" min="0">
                                        </div>
                                        <div class="col-md-3">
                                            <div class="input-group">
                                                <input type="number" class="form-control" placeholder="النسبة" value="0" min="0" max="100" step="0.01">
                                                <span class="input-group-text">%</span>
                                            </div>
                                        </div>
                                        <div class="col-md-1">
                                            <button type="button" class="btn btn-danger" onclick="this.closest('.tax-bracket').remove()">
                                                <i class="fas fa-times"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mt-2">
                                    <button type="button" class="btn btn-sm btn-primary" onclick="window.settingsModule.addTaxBracket()">
                                        <i class="fas fa-plus"></i> إضافة شريحة
                                    </button>
                                </div>
                                
                                <div class="form-check mt-3">
                                    <input class="form-check-input" type="checkbox" id="tax-rule-active" checked>
                                    <label class="form-check-label" for="tax-rule-active">
                                        تفعيل القاعدة
                                    </label>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">إلغاء</button>
                            <button class="btn btn-primary" onclick="window.settingsModule.saveTaxRule()">حفظ القاعدة</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // إضافة شريحة ضريبية
    addTaxBracket: function() {
        const container = document.getElementById('tax-brackets-container');
        if (!container) return;
        
        const bracketHTML = `
            <div class="tax-bracket row mb-2">
                <div class="col-md-4">
                    <input type="number" class="form-control" placeholder="من" min="0">
                </div>
                <div class="col-md-4">
                    <input type="number" class="form-control" placeholder="إلى" min="0">
                </div>
                <div class="col-md-3">
                    <div class="input-group">
                        <input type="number" class="form-control" placeholder="النسبة" min="0" max="100" step="0.01">
                        <span class="input-group-text">%</span>
                    </div>
                </div>
                <div class="col-md-1">
                    <button type="button" class="btn btn-danger" onclick="this.closest('.tax-bracket').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('beforeend', bracketHTML);
    },
    
    // حفظ قاعدة ضريبية
    saveTaxRule: function() {
        const name = document.getElementById('tax-rule-name').value;
        const country = document.getElementById('tax-rule-country').value;
        const freeAmount = parseFloat(document.getElementById('tax-free-amount').value) || 0;
        const active = document.getElementById('tax-rule-active').checked;
        
        const appliesToSelect = document.getElementById('tax-applies-to');
        const appliesTo = Array.from(appliesToSelect.selectedOptions).map(option => option.value);
        
        // جمع شرائح الضريبة
        const brackets = [];
        const bracketElements = document.querySelectorAll('.tax-bracket');
        bracketElements.forEach(element => {
            const inputs = element.querySelectorAll('input');
            if (inputs.length >= 3) {
                const from = parseFloat(inputs[0].value) || 0;
                const to = parseFloat(inputs[1].value) || 0;
                const rate = parseFloat(inputs[2].value) / 100 || 0; // تحويل النسبة إلى كسر
                
                if (from >= 0 && to > 0 && rate >= 0) {
                    brackets.push({ from, to, rate });
                }
            }
        });
        
        if (!name || brackets.length === 0) {
            window.notifications.show('الرجاء إدخال اسم القاعدة وشرائح الضريبة', 'error');
            return;
        }
        
        const newRule = {
            id: 'tax_' + Date.now(),
            name: name,
            country: country,
            brackets: brackets,
            freeAmount: freeAmount,
            appliesTo: appliesTo,
            active: active
        };
        
        this.data.taxRules.push(newRule);
        this.saveSettings();
        
        document.querySelector('#addTaxRuleModal').remove();
        this.renderTaxSettings();
        
        window.notifications.show('تم حفظ قاعدة الضرائب الجديدة', 'success');
    },
    
    // تعديل قاعدة ضريبية
    editTaxRule: function(index) {
        const rule = this.data.taxRules[index];
        if (!rule) return;
        
        // عرض نافذة التعديل
        window.notifications.show('ميزة تعديل القاعدة قيد التطوير', 'info');
    },
    
    // حذف قاعدة ضريبية
    deleteTaxRule: function(index) {
        if (confirm('هل أنت متأكد من حذف قاعدة الضرائب هذه؟')) {
            this.data.taxRules.splice(index, 1);
            this.saveSettings();
            this.renderTaxSettings();
            window.notifications.show('تم حذف قاعدة الضرائب', 'success');
        }
    },
    
    // إضافة قاعدة تأمينات جديدة
    showAddInsuranceRuleModal: function() {
        window.notifications.show('ميزة إضافة قاعدة تأمينات قيد التطوير', 'info');
    },
    
    // تعديل قاعدة تأمينات
    editInsuranceRule: function(index) {
        window.notifications.show('ميزة تعديل قاعدة التأمينات قيد التطوير', 'info');
    },
    
    // حذف قاعدة تأمينات
    deleteInsuranceRule: function(index) {
        if (confirm('هل أنت متأكد من حذف قاعدة التأمينات هذه؟')) {
            this.data.insuranceRules.splice(index, 1);
            this.saveSettings();
            this.renderInsuranceSettings();
            window.notifications.show('تم حذف قاعدة التأمينات', 'success');
        }
    },
    
    // عرض قائمة الإعدادات
    renderSettingsMenu: function() {
        // تم التعامل معها في setupSettingsMenu
    }
};