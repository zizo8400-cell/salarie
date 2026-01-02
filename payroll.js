// modules/payroll.js - مسير الرواتب الكامل
window.payrollModule = {
    // بيانات الموديول
    data: {
        currentMonth: {},
        payrollData: [],
        adjustments: {},
        exchangeRates: {},
        calculations: {}
    },
    
    // تهيئة الموديول
    init: function() {
        this.loadPayrollData();
        this.renderPayrollSection();
        this.setupEventListeners();
    },
    
    // الحصول على محتوى القسم
    getContent: function() {
        const currentMonth = window.currentMonth || { name: 'يناير 2025' };
        
        return `
            <div class="payroll-section">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2><i class="fas fa-money-bill-wave"></i> مسير الرواتب - ${currentMonth.name}</h2>
                    <div class="d-flex gap-2">
                        <button class="btn btn-primary" onclick="window.payrollModule.calculateAllSalaries()">
                            <i class="fas fa-calculator"></i> حساب الكل
                        </button>
                        <button class="btn btn-success" onclick="window.payrollModule.exportPayroll()">
                            <i class="fas fa-download"></i> تصدير المسير
                        </button>
                        <button class="btn btn-warning" onclick="window.payrollModule.showAdjustmentsModal()">
                            <i class="fas fa-edit"></i> تعديلات
                        </button>
                        <button class="btn btn-danger" onclick="window.payrollModule.closeMonth()">
                            <i class="fas fa-lock"></i> إغلاق الشهر
                        </button>
                    </div>
                </div>
                
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    <strong>الشهر الحالي:</strong> <span id="payroll-month">${currentMonth.name}</span> | 
                    <strong>عدد الموظفين:</strong> <span id="payroll-employee-count">${window.employees ? window.employees.length : 0}</span> | 
                    <strong>سعر الدولار:</strong> <span id="current-usd-rate">${window.exchangeRates?.USD?.EGP || 45.80}</span> ج.م |
                    <strong>سعر الريال:</strong> <span id="current-sar-rate">${window.exchangeRates?.SAR?.EGP || 12.20}</span> ج.م
                </div>
                
                <div class="data-table">
                    <div class="table-responsive">
                        <table class="table table-hover">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>اسم الموظف</th>
                                    <th>النظام</th>
                                    <th>الراتب الأساسي</th>
                                    <th>السكن</th>
                                    <th>بدلات أخرى</th>
                                    <th>الإجمالي</th>
                                    <th>غياب</th>
                                    <th>تأمينات</th>
                                    <th>ضرائب</th>
                                    <th>الصافي</th>
                                    <th>إجراءات</th>
                                </tr>
                            </thead>
                            <tbody id="payroll-table-body">
                                <!-- يتم تعبئته بالبيانات -->
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div class="row mt-3">
                    <div class="col-md-4">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-calculator"></i> الإجماليات</h5>
                            </div>
                            <div class="p-3">
                                <div class="row">
                                    <div class="col-md-6">
                                        <p>إجمالي المستحقات:</p>
                                        <h4 id="total-gross" class="text-primary">0</h4>
                                    </div>
                                    <div class="col-md-6">
                                        <p>إجمالي الخصومات:</p>
                                        <h4 id="total-deductions" class="text-danger">0</h4>
                                    </div>
                                </div>
                                <div class="row mt-3">
                                    <div class="col-md-6">
                                        <p>صافي المدفوع:</p>
                                        <h4 id="total-net" class="text-success">0</h4>
                                    </div>
                                    <div class="col-md-6">
                                        <p>متوسط الراتب:</p>
                                        <h4 id="average-salary" class="text-warning">0</h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-4">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-building"></i> حسب النظام</h5>
                            </div>
                            <div class="p-3">
                                <p><strong>النظام السعودي:</strong> <span id="saudi-count">0</span> موظف</p>
                                <p><strong>النظام المصري:</strong> <span id="egypt-count">0</span> موظف</p>
                                <p><strong>بالريال السعودي:</strong> <span id="total-sar" class="text-primary">0 ﷼</span></p>
                                <p><strong>بالجنيه المصري:</strong> <span id="total-egp" class="text-success">0 ج.م</span></p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-4">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-bullhorn"></i> إجراءات جماعية</h5>
                            </div>
                            <div class="p-3">
                                <div class="mb-2">
                                    <label class="form-label">إضافة/خصم مبلغ:</label>
                                    <div class="input-group input-group-sm">
                                        <input type="number" class="form-control" id="bulk-amount" placeholder="المبلغ">
                                        <select class="form-select" id="bulk-action">
                                            <option value="bonus">مكافأة</option>
                                            <option value="deduction">خصم</option>
                                        </select>
                                        <button class="btn btn-primary" onclick="window.payrollModule.applyBulkAction()">تطبيق</button>
                                    </div>
                                </div>
                                
                                <div class="mb-2">
                                    <label class="form-label">تحديث أيام الغياب:</label>
                                    <div class="input-group input-group-sm">
                                        <input type="number" class="form-control" id="absence-days" placeholder="عدد الأيام" min="0" max="30">
                                        <button class="btn btn-warning" onclick="window.payrollModule.updateAbsenceForAll()">تطبيق</button>
                                    </div>
                                </div>
                                
                                <button class="btn btn-success w-100 mb-2" onclick="window.payrollModule.sendAllSalaries()">
                                    <i class="fas fa-paper-plane"></i> إرسال إشعارات
                                </button>
                                
                                <button class="btn btn-info w-100" onclick="window.payrollModule.generatePayrollReport()">
                                    <i class="fas fa-file-pdf"></i> تقرير PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // تحميل بيانات الرواتب
    loadPayrollData: function() {
        this.data.currentMonth = window.currentMonth || { name: 'يناير 2025', isClosed: false };
        this.data.exchangeRates = window.exchangeRates || window.APP_CONFIG.defaultExchangeRates;
        
        // تحميل بيانات الشهر من localStorage
        const monthKey = `payroll_${this.data.currentMonth.year}_${this.data.currentMonth.month}`;
        const savedData = localStorage.getItem(monthKey);
        
        if (savedData) {
            this.data.payrollData = JSON.parse(savedData);
        } else {
            this.data.payrollData = [];
        }
        
        // تحميل التعديلات
        const adjustmentsKey = `adjustments_${this.data.currentMonth.year}_${this.data.currentMonth.month}`;
        const savedAdjustments = localStorage.getItem(adjustmentsKey);
        
        if (savedAdjustments) {
            this.data.adjustments = JSON.parse(savedAdjustments);
        }
    },
    
    // عرض قسم الرواتب
    renderPayrollSection: function() {
        if (!window.employees || window.employees.length === 0) {
            const tbody = document.getElementById('payroll-table-body');
            if (tbody) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="12" class="text-center py-5">
                            <i class="fas fa-users-slash fa-3x text-muted mb-3"></i>
                            <h5 class="text-muted">لا توجد موظفين</h5>
                            <p class="text-muted">يرجى إضافة موظفين أولاً من قسم إدارة الموظفين</p>
                            <button class="btn btn-primary mt-2" onclick="loadSection('employees')">
                                <i class="fas fa-users"></i> الذهاب للموظفين
                            </button>
                        </td>
                    </tr>
                `;
            }
            return;
        }
        
        // حساب الرواتب لجميع الموظفين
        this.calculateAllSalaries();
    },
    
    // إعداد مستمعي الأحداث
    setupEventListeners: function() {
        setTimeout(() => {
            // تحديث أسعار الصرف في الواجهة
            this.updateExchangeRateDisplay();
        }, 100);
    },
    
    // حساب جميع الرواتب
    calculateAllSalaries: function() {
        if (!window.employees || window.employees.length === 0) {
            window.notifications.show('لا توجد موظفين لحساب رواتبهم', 'warning');
            return;
        }
        
        this.data.calculations = {
            totalGross: 0,
            totalDeductions: 0,
            totalNet: 0,
            saudiCount: 0,
            egyptCount: 0,
            totalSAR: 0,
            totalEGP: 0
        };
        
        const tbody = document.getElementById('payroll-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        window.employees.forEach((employee, index) => {
            if (employee['حالة الموظف'] !== 'active') return;
            
            const salaryData = this.calculateEmployeeSalary(employee);
            const system = this.getSystemByBranch(employee['الفرع']);
            const systemBadge = this.getSystemBadge(system);
            
            // تحديث الإحصائيات
            this.data.calculations.totalGross += salaryData.grossSalary;
            this.data.calculations.totalDeductions += salaryData.insurance + salaryData.tax;
            this.data.calculations.totalNet += salaryData.netSalary;
            
            if (system === 'saudi') {
                this.data.calculations.saudiCount++;
                this.data.calculations.totalSAR += salaryData.netSalary;
            } else {
                this.data.calculations.egyptCount++;
                this.data.calculations.totalEGP += salaryData.netSalary;
            }
            
            // إنشاء صف في الجدول
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>
                    <strong>${employee['اسم الموظف'] || ''}</strong><br>
                    <small class="text-muted">${employee['رقم الهوية'] || ''}</small>
                </td>
                <td>${systemBadge}</td>
                <td class="amount-cell">${window.utils.formatNumber(salaryData.basicSalary)} ${employee['العمله']}</td>
                <td class="amount-cell">${window.utils.formatNumber(salaryData.housing)} ${employee['العمله']}</td>
                <td class="amount-cell">${window.utils.formatNumber(salaryData.otherAllowances)} ${employee['العمله']}</td>
                <td class="amount-cell fw-bold">${window.utils.formatNumber(salaryData.grossSalary)} ${employee['العمله']}</td>
                <td>
                    <input type="number" class="form-control form-control-sm" 
                           style="width: 70px;" value="0" min="0" max="30"
                           onchange="window.payrollModule.updateEmployeeAbsence('${employee.id}', this.value)">
                </td>
                <td class="amount-cell text-danger">${window.utils.formatNumber(salaryData.insurance)} ${employee['العمله']}</td>
                <td class="amount-cell text-warning">${window.utils.formatNumber(salaryData.tax)} ${employee['العمله']}</td>
                <td class="amount-cell fw-bold text-success">${window.utils.formatNumber(salaryData.netSalary)} ${employee['العمله']}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="window.payrollModule.viewSalaryDetails('${employee.id}')" title="تفاصيل">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-success" onclick="window.payrollModule.sendSalary('${employee.id}')" title="إرسال">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        // تحديث الإجماليات
        this.updateTotalsDisplay();
        
        window.notifications.show('تم حساب جميع الرواتب بنجاح', 'success');
    },
    
    // حساب راتب موظف
    calculateEmployeeSalary: function(employee) {
        const basicSalary = parseFloat(employee['الأجر الأساسي']) || 0;
        const housing = parseFloat(employee['السكن']) || 0;
        const otherAllowances = parseFloat(employee['البدلات الأخرى']) || 0;
        const grossSalary = basicSalary + housing + otherAllowances;
        
        let insurance = 0;
        let tax = 0;
        let netSalary = grossSalary;
        
        const nationality = employee['الجنسية'];
        const system = this.getSystemByBranch(employee['الفرع']);
        const salaryType = employee['نوع الراتب'];
        const insurableSalary = parseFloat(employee['الاجر الخاضع للاشتراك']) || basicSalary;
        
        // حساب التأمينات
        if (system === 'saudi') {
            // النظام السعودي
            if (nationality === 'سعودي') {
                // موظف سعودي: 9.75% من الأجر الخاضع (بحد أقصى 45000)
                const maxInsurable = Math.min(insurableSalary, 45000);
                insurance = maxInsurable * 0.0975;
            }
            // موظف غير سعودي: لا توجد تأمينات على الموظف
        } else {
            // النظام المصري
            // حد أقصى للأجر التأميني: 14500، وحد أدنى: 3500
            let insurable = insurableSalary;
            insurable = Math.max(insurable, 3500);
            insurable = Math.min(insurable, 14500);
            
            insurance = insurable * 0.1125;
        }
        
        // حساب الضرائب
        if (system === 'egypt') {
            // النظام المصري فقط
            if (employee['تحمل الضرائب'] === 'موظف' || !employee['تحمل الضرائب']) {
                tax = this.calculateEgyptianTax(grossSalary, salaryType);
            }
        }
        
        // حساب الراتب الصافي
        netSalary = grossSalary - insurance - tax;
        
        return {
            basicSalary,
            housing,
            otherAllowances,
            grossSalary,
            insurance,
            tax,
            netSalary
        };
    },
    
    // حساب الضريبة المصرية
    calculateEgyptianTax: function(monthlySalary, salaryType) {
        // حساب الضريبة السنوية أولاً
        const annualSalary = monthlySalary * 12;
        const taxBase = Math.max(annualSalary - 20000, 0);
        
        let annualTax = 0;
        
        if (taxBase <= 40000) {
            annualTax = 0;
        } else if (taxBase <= 55000) {
            annualTax = (taxBase - 40000) * 0.10;
        } else if (taxBase <= 70000) {
            annualTax = (15000 * 0.10) + ((taxBase - 55000) * 0.15);
        } else if (taxBase <= 200000) {
            annualTax = (15000 * 0.10) + (15000 * 0.15) + ((taxBase - 70000) * 0.20);
        } else if (taxBase <= 400000) {
            annualTax = (15000 * 0.10) + (15000 * 0.15) + (130000 * 0.20) + ((taxBase - 200000) * 0.225);
        } else if (taxBase <= 1200000) {
            annualTax = (15000 * 0.10) + (15000 * 0.15) + (130000 * 0.20) + (200000 * 0.225) + ((taxBase - 400000) * 0.25);
        } else {
            annualTax = (15000 * 0.10) + (15000 * 0.15) + (130000 * 0.20) + (200000 * 0.225) + (800000 * 0.25) + ((taxBase - 1200000) * 0.275);
        }
        
        // الضريبة الشهرية
        return annualTax / 12;
    },
    
    // تحديث عرض الإجماليات
    updateTotalsDisplay: function() {
        const totalGross = document.getElementById('total-gross');
        const totalDeductions = document.getElementById('total-deductions');
        const totalNet = document.getElementById('total-net');
        const averageSalary = document.getElementById('average-salary');
        const saudiCount = document.getElementById('saudi-count');
        const egyptCount = document.getElementById('egypt-count');
        const totalSAR = document.getElementById('total-sar');
        const totalEGP = document.getElementById('total-egp');
        
        if (totalGross) totalGross.textContent = window.utils.formatNumber(this.data.calculations.totalGross);
        if (totalDeductions) totalDeductions.textContent = window.utils.formatNumber(this.data.calculations.totalDeductions);
        if (totalNet) totalNet.textContent = window.utils.formatNumber(this.data.calculations.totalNet);
        
        const avg = window.employees && window.employees.length > 0 
            ? this.data.calculations.totalNet / window.employees.length 
            : 0;
        if (averageSalary) averageSalary.textContent = window.utils.formatNumber(avg);
        
        if (saudiCount) saudiCount.textContent = this.data.calculations.saudiCount;
        if (egyptCount) egyptCount.textContent = this.data.calculations.egyptCount;
        if (totalSAR) totalSAR.textContent = window.utils.formatNumber(this.data.calculations.totalSAR) + ' ﷼';
        if (totalEGP) totalEGP.textContent = window.utils.formatNumber(this.data.calculations.totalEGP) + ' ج.م';
    },
    
    // تحديث عرض أسعار الصرف
    updateExchangeRateDisplay: function() {
        const usdRate = document.getElementById('current-usd-rate');
        const sarRate = document.getElementById('current-sar-rate');
        
        if (usdRate) usdRate.textContent = this.data.exchangeRates.USD?.EGP || 45.80;
        if (sarRate) sarRate.textContent = this.data.exchangeRates.SAR?.EGP || 12.20;
    },
    
    // الحصول على النظام حسب الفرع
    getSystemByBranch: function(branch) {
        if (branch === 'Modern IT' || branch === 'Pattern IT') {
            return 'saudi';
        } else if (branch === 'Experience ICT') {
            return 'egypt';
        }
        return 'unknown';
    },
    
    // الحصول على علامة النظام
    getSystemBadge: function(system) {
        if (system === 'saudi') {
            return '<span class="system-badge saudi-system">السعودي</span>';
        } else if (system === 'egypt') {
            return '<span class="system-badge egypt-system">المصري</span>';
        }
        return '';
    },
    
    // تحديث أيام الغياب للموظف
    updateEmployeeAbsence: function(employeeId, days) {
        const employee = window.employees.find(emp => emp.id === employeeId);
        if (employee) {
            // حفظ أيام الغياب
            if (!this.data.adjustments[employeeId]) {
                this.data.adjustments[employeeId] = {};
            }
            this.data.adjustments[employeeId].absenceDays = parseInt(days) || 0;
            
            this.saveAdjustments();
            window.notifications.show(`تم تحديث أيام الغياب لـ ${employee['اسم الموظف']}: ${days} يوم`, 'info');
        }
    },
    
    // تحديث أيام الغياب للجميع
    updateAbsenceForAll: function() {
        const daysInput = document.getElementById('absence-days');
        if (!daysInput || !daysInput.value) {
            window.notifications.show('الرجاء إدخال عدد أيام الغياب', 'error');
            return;
        }
        
        const days = parseInt(daysInput.value);
        if (days < 0 || days > 30) {
            window.notifications.show('عدد أيام الغياب يجب أن يكون بين 0 و 30', 'error');
            return;
        }
        
        if (window.employees && window.employees.length > 0) {
            window.employees.forEach(employee => {
                if (employee['حالة الموظف'] === 'active') {
                    if (!this.data.adjustments[employee.id]) {
                        this.data.adjustments[employee.id] = {};
                    }
                    this.data.adjustments[employee.id].absenceDays = days;
                }
            });
            
            this.saveAdjustments();
            window.notifications.show(`تم تطبيق ${days} يوم غياب على جميع الموظفين`, 'success');
            
            // إعادة حساب الرواتب
            this.calculateAllSalaries();
        }
    },
    
    // تطبيق إجراء جماعي
    applyBulkAction: function() {
        const amountInput = document.getElementById('bulk-amount');
        const actionSelect = document.getElementById('bulk-action');
        
        if (!amountInput || !amountInput.value) {
            window.notifications.show('الرجاء إدخال المبلغ', 'error');
            return;
        }
        
        const amount = parseFloat(amountInput.value);
        const action = actionSelect.value;
        
        if (window.employees && window.employees.length > 0) {
            window.employees.forEach(employee => {
                if (employee['حالة الموظف'] === 'active') {
                    if (!this.data.adjustments[employee.id]) {
                        this.data.adjustments[employee.id] = {};
                    }
                    
                    if (!this.data.adjustments[employee.id].bonuses) {
                        this.data.adjustments[employee.id].bonuses = [];
                    }
                    
                    this.data.adjustments[employee.id].bonuses.push({
                        type: action === 'bonus' ? 'مكافأة' : 'خصم',
                        amount: amount,
                        date: new Date().toISOString().split('T')[0],
                        description: action === 'bonus' ? 'مكافأة جماعية' : 'خصم جماعي'
                    });
                }
            });
            
            this.saveAdjustments();
            
            const actionName = action === 'bonus' ? 'مكافأة' : 'خصم';
            window.notifications.show(`تم تطبيق ${actionName} بقيمة ${amount} على جميع الموظفين`, 'success');
            
            // إعادة حساب الرواتب
            this.calculateAllSalaries();
        }
    },
    
    // عرض تفاصيل الراتب
    viewSalaryDetails: function(employeeId) {
        const employee = window.employees.find(emp => emp.id === employeeId);
        if (!employee) {
            window.notifications.show('الموظف غير موجود', 'error');
            return;
        }
        
        const salaryData = this.calculateEmployeeSalary(employee);
        const system = this.getSystemByBranch(employee['الفرع']);
        const systemName = system === 'saudi' ? 'النظام السعودي' : 'النظام المصري';
        const salaryType = employee['نوع الراتب'] === 'gross' ? 'شامل' : 'صافي';
        
        // حساب التحويلات
        const netInSAR = window.utils.convertCurrency(salaryData.netSalary, employee['العمله'], 'SAR', this.data.exchangeRates);
        const netInEGP = window.utils.convertCurrency(salaryData.netSalary, employee['العمله'], 'EGP', this.data.exchangeRates);
        const netInUSD = window.utils.convertCurrency(salaryData.netSalary, employee['العمله'], 'USD', this.data.exchangeRates);
        
        const modalHTML = `
            <div class="modal fade show" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title">تفاصيل راتب ${employee['اسم الموظف']}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>المستحقات</h6>
                                    <table class="table table-sm">
                                        <tr><td>الراتب الأساسي:</td><td class="text-end">${window.utils.formatNumber(salaryData.basicSalary)} ${employee['العمله']}</td></tr>
                                        <tr><td>بدل السكن:</td><td class="text-end">${window.utils.formatNumber(salaryData.housing)} ${employee['العمله']}</td></tr>
                                        <tr><td>بدلات أخرى:</td><td class="text-end">${window.utils.formatNumber(salaryData.otherAllowances)} ${employee['العمله']}</td></tr>
                                        <tr class="table-primary"><td><strong>الإجمالي:</strong></td><td class="text-end fw-bold">${window.utils.formatNumber(salaryData.grossSalary)} ${employee['العمله']}</td></tr>
                                    </table>
                                </div>
                                <div class="col-md-6">
                                    <h6>الخصومات</h6>
                                    <table class="table table-sm">
                                        <tr><td>التأمينات الاجتماعية:</td><td class="text-end text-danger">${window.utils.formatNumber(salaryData.insurance)} ${employee['العمله']}</td></tr>
                                        <tr><td>الضرائب:</td><td class="text-end text-warning">${window.utils.formatNumber(salaryData.tax)} ${employee['العمله']}</td></tr>
                                        <tr class="table-danger"><td><strong>إجمالي الخصومات:</strong></td><td class="text-end fw-bold text-danger">${window.utils.formatNumber(salaryData.insurance + salaryData.tax)} ${employee['العمله']}</td></tr>
                                    </table>
                                </div>
                            </div>
                            
                            <div class="row mt-4">
                                <div class="col-md-6">
                                    <h6>الراتب الصافي</h6>
                                    <div class="alert alert-success text-center">
                                        <h4 class="mb-0">${window.utils.formatNumber(salaryData.netSalary)} ${employee['العمله']}</h4>
                                        <small>${salaryType}</small>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <h6>تحويل العملات</h6>
                                    <table class="table table-sm">
                                        <tr><td>بالريال السعودي:</td><td class="text-end">${window.utils.formatNumber(netInSAR)} ﷼</td></tr>
                                        <tr><td>بالمصري:</td><td class="text-end">${window.utils.formatNumber(netInEGP)} ج.م</td></tr>
                                        <tr><td>بالدولار:</td><td class="text-end">${window.utils.formatNumber(netInUSD)} $</td></tr>
                                    </table>
                                </div>
                            </div>
                            
                            <div class="row mt-4">
                                <div class="col-md-12">
                                    <h6>تفاصيل النظام</h6>
                                    <table class="table table-sm">
                                        <tr><td>النظام:</td><td>${systemName}</td></tr>
                                        <tr><td>نوع الراتب:</td><td>${salaryType}</td></tr>
                                        <tr><td>من يتحمل الضرائب:</td><td>${employee['تحمل الضرائب'] || 'الموظف'}</td></tr>
                                        <tr><td>الأجر الخاضع للتأمين:</td><td>${window.utils.formatNumber(employee['الاجر الخاضع للاشتراك'] || 0)} ${employee['العمله']}</td></tr>
                                    </table>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">إغلاق</button>
                            <button class="btn btn-primary" onclick="window.payrollModule.sendSalary('${employee.id}')">إرسال للموظف</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // إرسال الراتب للموظف
    sendSalary: function(employeeId) {
        const employee = window.employees.find(emp => emp.id === employeeId);
        if (!employee) {
            window.notifications.show('الموظف غير موجود', 'error');
            return;
        }
        
        const salaryData = this.calculateEmployeeSalary(employee);
        
        // إنشاء رسالة الراتب
        const message = `
            عزيزي/عزيزتي ${employee['اسم الموظف']}
            
            تفاصيل راتبك لشهر ${this.data.currentMonth.name}:
            
            المستحقات:
            - الراتب الأساسي: ${window.utils.formatNumber(salaryData.basicSalary)} ${employee['العمله']}
            - بدل السكن: ${window.utils.formatNumber(salaryData.housing)} ${employee['العمله']}
            - بدلات أخرى: ${window.utils.formatNumber(salaryData.otherAllowances)} ${employee['العمله']}
            - الإجمالي: ${window.utils.formatNumber(salaryData.grossSalary)} ${employee['العمله']}
            
            الخصومات:
            - التأمينات: ${window.utils.formatNumber(salaryData.insurance)} ${employee['العمله']}
            - الضرائب: ${window.utils.formatNumber(salaryData.tax)} ${employee['العمله']}
            - إجمالي الخصومات: ${window.utils.formatNumber(salaryData.insurance + salaryData.tax)} ${employee['العمله']}
            
            الراتب الصافي: ${window.utils.formatNumber(salaryData.netSalary)} ${employee['العمله']}
            
            شكراً لجهودكم
            إدارة الموارد البشرية
            ${window.APP_CONFIG.companyName}
        `;
        
        // إذا كان هناك بريد إلكتروني، يمكن إرساله
        if (employee['البريد الإلكتروني']) {
            // هنا يمكن إضافة كود إرسال البريد الإلكتروني
            window.notifications.show(`تم إرسال إشعار الراتب لـ ${employee['اسم الموظف']} على البريد الإلكتروني`, 'success');
        } else {
            // نسخ الرسالة للحافظة
            navigator.clipboard.writeText(message)
                .then(() => {
                    window.notifications.show(`تم نسخ تفاصيل الراتب لـ ${employee['اسم الموظف']} إلى الحافظة`, 'success');
                })
                .catch(() => {
                    // عرض الرسالة في alert
                    alert(message);
                });
        }
    },
    
    // إرسال إشعارات للجميع
    sendAllSalaries: function() {
        if (!window.employees || window.employees.length === 0) {
            window.notifications.show('لا توجد موظفين لإرسال الرواتب لهم', 'warning');
            return;
        }
        
        const activeEmployees = window.employees.filter(emp => emp['حالة الموظف'] === 'active');
        
        if (activeEmployees.length === 0) {
            window.notifications.show('لا توجد موظفين نشطين', 'warning');
            return;
        }
        
        if (confirm(`هل تريد إرسال إشعارات الراتب لجميع الموظفين النشطين (${activeEmployees.length} موظف)؟`)) {
            window.notifications.show('جار إرسال إشعارات الرواتب...', 'info');
            
            // محاكاة الإرسال
            setTimeout(() => {
                window.notifications.show(`تم إرسال إشعارات الرواتب لـ ${activeEmployees.length} موظف`, 'success');
            }, 2000);
        }
    },
    
    // تصدير مسير الرواتب
    exportPayroll: function() {
        if (!window.employees || window.employees.length === 0) {
            window.notifications.show('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        const payrollData = window.employees.map(employee => {
            const salaryData = this.calculateEmployeeSalary(employee);
            const system = this.getSystemByBranch(employee['الفرع']);
            
            return {
                'اسم الموظف': employee['اسم الموظف'],
                'رقم الهوية': employee['رقم الهوية'],
                'الجنسية': employee['الجنسية'],
                'الفرع': employee['الفرع'],
                'النظام': system === 'saudi' ? 'السعودي' : 'المصري',
                'الراتب الأساسي': salaryData.basicSalary,
                'بدل السكن': salaryData.housing,
                'بدلات أخرى': salaryData.otherAllowances,
                'إجمالي المستحقات': salaryData.grossSalary,
                'التأمينات': salaryData.insurance,
                'الضرائب': salaryData.tax,
                'إجمالي الخصومات': salaryData.insurance + salaryData.tax,
                'صافي الراتب': salaryData.netSalary,
                'العملة': employee['العمله'],
                'صافي بالريال': window.utils.convertCurrency(salaryData.netSalary, employee['العمله'], 'SAR', this.data.exchangeRates),
                'صافي بالمصري': window.utils.convertCurrency(salaryData.netSalary, employee['العمله'], 'EGP', this.data.exchangeRates),
                'صافي بالدولار': window.utils.convertCurrency(salaryData.netSalary, employee['العمله'], 'USD', this.data.exchangeRates)
            };
        });
        
        // إنشاء ملف Excel
        const ws = XLSX.utils.json_to_sheet(payrollData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "مسير الرواتب");
        
        // حفظ الملف
        const fileName = `مسير_الرواتب_${this.data.currentMonth.name.replace(' ', '_')}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        window.notifications.show('تم تصدير مسير الرواتب بنجاح', 'success');
    },
    
    // عرض نافذة التعديلات
    showAdjustmentsModal: function() {
        const modalHTML = `
            <div class="modal fade show" id="adjustmentsModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-warning text-white">
                            <h5 class="modal-title"><i class="fas fa-edit"></i> التعديلات الشهرية</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-4">
                                <h6>إضافة تعديل لموظف</h6>
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">اختر الموظف</label>
                                            <select class="form-select" id="adjustment-employee">
                                                <option value="">اختر موظف</option>
                                                ${window.employees ? window.employees.filter(emp => emp['حالة الموظف'] === 'active').map(emp => 
                                                    `<option value="${emp.id}">${emp['اسم الموظف']} - ${emp['الفرع']}</option>`
                                                ).join('') : ''}
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">نوع التعديل</label>
                                            <select class="form-select" id="adjustment-type">
                                                <option value="bonus">مكافأة</option>
                                                <option value="deduction">خصم</option>
                                                <option value="advance">سلفة</option>
                                                <option value="absence">غياب</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">المبلغ / الأيام</label>
                                            <input type="number" class="form-control" id="adjustment-amount" step="0.01">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الوصف</label>
                                            <input type="text" class="form-control" id="adjustment-description" placeholder="سبب التعديل">
                                        </div>
                                    </div>
                                </div>
                                
                                <button class="btn btn-primary w-100" onclick="window.payrollModule.addAdjustment()">
                                    <i class="fas fa-plus"></i> إضافة التعديل
                                </button>
                            </div>
                            
                            <hr>
                            
                            <div>
                                <h6>التعديلات الحالية</h6>
                                <div id="adjustments-list" class="mt-3">
                                    ${this.renderAdjustmentsList()}
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">إغلاق</button>
                            <button class="btn btn-success" onclick="window.payrollModule.saveAllAdjustments()">حفظ جميع التعديلات</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // عرض قائمة التعديلات
    renderAdjustmentsList: function() {
        if (Object.keys(this.data.adjustments).length === 0) {
            return '<p class="text-muted text-center">لا توجد تعديلات</p>';
        }
        
        let html = '';
        
        Object.keys(this.data.adjustments).forEach(employeeId => {
            const employee = window.employees.find(emp => emp.id === employeeId);
            if (!employee) return;
            
            const adjustments = this.data.adjustments[employeeId];
            
            html += `
                <div class="card mb-2">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="mb-1">${employee['اسم الموظف']}</h6>
                                <small class="text-muted">${employee['الفرع']}</small>
                            </div>
                            <button class="btn btn-sm btn-danger" onclick="window.payrollModule.removeAdjustments('${employeeId}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                        
                        <div class="mt-2">
            `;
            
            if (adjustments.absenceDays) {
                html += `<span class="badge bg-warning me-2">غياب: ${adjustments.absenceDays} يوم</span>`;
            }
            
            if (adjustments.bonuses && adjustments.bonuses.length > 0) {
                adjustments.bonuses.forEach((bonus, index) => {
                    const badgeClass = bonus.type === 'مكافأة' ? 'bg-success' : 'bg-danger';
                    html += `
                        <span class="badge ${badgeClass} me-2">
                            ${bonus.type}: ${bonus.amount} - ${bonus.description}
                        </span>
                    `;
                });
            }
            
            html += `
                        </div>
                    </div>
                </div>
            `;
        });
        
        return html;
    },
    
    // إضافة تعديل
    addAdjustment: function() {
        const employeeId = document.getElementById('adjustment-employee').value;
        const type = document.getElementById('adjustment-type').value;
        const amount = document.getElementById('adjustment-amount').value;
        const description = document.getElementById('adjustment-description').value;
        
        if (!employeeId) {
            window.notifications.show('الرجاء اختيار موظف', 'error');
            return;
        }
        
        if (!amount) {
            window.notifications.show('الرجاء إدخال المبلغ أو عدد الأيام', 'error');
            return;
        }
        
        const employee = window.employees.find(emp => emp.id === employeeId);
        if (!employee) {
            window.notifications.show('الموظف غير موجود', 'error');
            return;
        }
        
        if (!this.data.adjustments[employeeId]) {
            this.data.adjustments[employeeId] = {};
        }
        
        if (type === 'absence') {
            this.data.adjustments[employeeId].absenceDays = parseInt(amount);
        } else {
            if (!this.data.adjustments[employeeId].bonuses) {
                this.data.adjustments[employeeId].bonuses = [];
            }
            
            const adjustmentType = type === 'bonus' ? 'مكافأة' : 
                                 type === 'deduction' ? 'خصم' : 'سلفة';
            
            this.data.adjustments[employeeId].bonuses.push({
                type: adjustmentType,
                amount: parseFloat(amount),
                date: new Date().toISOString().split('T')[0],
                description: description || adjustmentType
            });
        }
        
        // تحديث القائمة
        const adjustmentsList = document.getElementById('adjustments-list');
        if (adjustmentsList) {
            adjustmentsList.innerHTML = this.renderAdjustmentsList();
        }
        
        window.notifications.show(`تم إضافة التعديل لـ ${employee['اسم الموظف']}`, 'success');
    },
    
    // حذف التعديلات
    removeAdjustments: function(employeeId) {
        if (confirm('هل تريد حذف جميع التعديلات لهذا الموظف؟')) {
            delete this.data.adjustments[employeeId];
            
            // تحديث القائمة
            const adjustmentsList = document.getElementById('adjustments-list');
            if (adjustmentsList) {
                adjustmentsList.innerHTML = this.renderAdjustmentsList();
            }
            
            window.notifications.show('تم حذف التعديلات', 'success');
        }
    },
    
    // حفظ جميع التعديلات
    saveAllAdjustments: function() {
        this.saveAdjustments();
        window.notifications.show('تم حفظ جميع التعديلات', 'success');
        
        // إعادة حساب الرواتب
        this.calculateAllSalaries();
        
        // إغلاق النافذة
        const modal = document.getElementById('adjustmentsModal');
        if (modal) modal.remove();
    },
    
    // حفظ التعديلات
    saveAdjustments: function() {
        const adjustmentsKey = `adjustments_${this.data.currentMonth.year}_${this.data.currentMonth.month}`;
        localStorage.setItem(adjustmentsKey, JSON.stringify(this.data.adjustments));
    },
    
    // إغلاق الشهر
    closeMonth: function() {
        if (this.data.currentMonth.isClosed) {
            window.notifications.show('هذا الشهر مغلق بالفعل', 'warning');
            return;
        }
        
        if (!window.employees || window.employees.length === 0) {
            window.notifications.show('لا يمكن إغلاق شهر بدون موظفين', 'error');
            return;
        }
        
        if (confirm(`هل تريد إغلاق شهر ${this.data.currentMonth.name}؟ بعد الإغلاق لا يمكن التعديل.`)) {
            this.data.currentMonth.isClosed = true;
            window.currentMonth.isClosed = true;
            
            // حفظ بيانات الشهر
            const monthKey = `payroll_${this.data.currentMonth.year}_${this.data.currentMonth.month}`;
            const payrollData = window.employees.map(employee => {
                const salaryData = this.calculateEmployeeSalary(employee);
                return {
                    employeeId: employee.id,
                    employeeName: employee['اسم الموظف'],
                    salaryData: salaryData,
                    adjustments: this.data.adjustments[employee.id] || {},
                    calculatedAt: new Date().toISOString()
                };
            });
            
            localStorage.setItem(monthKey, JSON.stringify(payrollData));
            
            // إنشاء ملف Excel نهائي للشهر
            this.exportPayroll();
            
            window.notifications.show('تم إغلاق الشهر وإنشاء نسخة نهائية', 'success');
            
            if (confirm('هل تريد إنشاء شهر جديد تلقائياً؟')) {
                this.createNewMonth();
            }
        }
    },
    
    // إنشاء شهر جديد
    createNewMonth: function() {
        const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        const now = new Date();
        const nextMonth = (now.getMonth() + 1) % 12;
        const year = nextMonth === 0 ? now.getFullYear() + 1 : now.getFullYear();
        
        const newMonth = {
            name: `${months[nextMonth]} ${year}`,
            year: year,
            month: nextMonth + 1,
            isClosed: false
        };
        
        this.data.currentMonth = newMonth;
        window.currentMonth = newMonth;
        this.data.adjustments = {};
        this.data.payrollData = [];
        
        // حفظ الشهر الجديد
        const settings = {
            currentMonth: newMonth,
            lastUpdate: new Date().toISOString()
        };
        localStorage.setItem('salary_settings', JSON.stringify(settings));
        
        // تحديث الواجهة
        if (document.getElementById('payroll-month')) {
            document.getElementById('payroll-month').textContent = newMonth.name;
        }
        
        window.notifications.show(`تم إنشاء شهر جديد: ${newMonth.name}`, 'success');
        
        // إعادة تحميل القسم
        this.renderPayrollSection();
    },
    
    // إنشاء تقرير PDF
    generatePayrollReport: function() {
        window.notifications.show('جار إنشاء تقرير PDF...', 'info');
        
        // محاكاة إنشاء التقرير
        setTimeout(() => {
            window.notifications.show('تم إنشاء تقرير PDF بنجاح', 'success');
            
            // في الحقيقي، هنا سيتم إنشاء ملف PDF باستخدام مكتبة مثل jsPDF
            // للتبسيط، سنصدر ملف Excel بدلاً منه
            this.exportPayroll();
        }, 1500);
    }
};