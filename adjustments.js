// modules/adjustments.js - التعديلات الشهرية
window.adjustmentsModule = {
    // بيانات الموديول
    data: {
        currentMonth: {},
        adjustments: {},
        adjustmentTypes: [
            { id: 'bonus', name: 'مكافأة', color: 'success' },
            { id: 'deduction', name: 'خصم', color: 'danger' },
            { id: 'advance', name: 'سلفة', color: 'warning' },
            { id: 'absence', name: 'غياب', color: 'info' },
            { id: 'overtime', name: 'ساعات إضافية', color: 'primary' },
            { id: 'commission', name: 'عمولة', color: 'secondary' }
        ]
    },
    
    // تهيئة الموديول
    init: function() {
        this.loadAdjustments();
        this.renderAdjustmentsSection();
    },
    
    // الحصول على محتوى القسم
    getContent: function() {
        const currentMonth = window.currentMonth || { name: 'يناير 2025' };
        
        return `
            <div class="adjustments-section">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2><i class="fas fa-edit"></i> التعديلات الشهرية - ${currentMonth.name}</h2>
                    <div class="d-flex gap-2">
                        <button class="btn btn-primary" onclick="window.adjustmentsModule.showAddAdjustmentModal()">
                            <i class="fas fa-plus"></i> إضافة تعديل
                        </button>
                        <button class="btn btn-success" onclick="window.adjustmentsModule.applyToAll()">
                            <i class="fas fa-users"></i> تطبيق على الكل
                        </button>
                        <button class="btn btn-info" onclick="window.adjustmentsModule.exportAdjustments()">
                            <i class="fas fa-download"></i> تصدير
                        </button>
                    </div>
                </div>
                
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <strong>ملاحظة:</strong> التعديلات الشهرية تطبق على رواتب الشهر الحالي فقط
                </div>
                
                <div class="row mb-4">
                    <div class="col-md-8">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-list"></i> التعديلات المضافة</h5>
                            </div>
                            <div class="p-3">
                                <div id="adjustments-list">
                                    <!-- يتم تعبئته بالبيانات -->
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-4">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-chart-bar"></i> إحصائيات التعديلات</h5>
                            </div>
                            <div class="p-3">
                                <div id="adjustments-stats">
                                    <!-- يتم تعبئته بالإحصائيات -->
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="data-table">
                    <div class="table-header">
                        <h5 class="mb-0"><i class="fas fa-calculator"></i> حساب التعديلات</h5>
                    </div>
                    <div class="p-3">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">حساب خصم الغياب</label>
                                    <div class="input-group">
                                        <input type="number" class="form-control" id="absence-calc-days" placeholder="أيام الغياب" min="0" max="30">
                                        <input type="number" class="form-control" id="absence-calc-salary" placeholder="الراتب اليومي">
                                        <button class="btn btn-primary" onclick="window.adjustmentsModule.calculateAbsence()">
                                            <i class="fas fa-calculator"></i> حساب
                                        </button>
                                    </div>
                                    <div class="mt-2" id="absence-result"></div>
                                </div>
                            </div>
                            
                            <div class="col-md-6">
                                <div class="mb-3">
                                    <label class="form-label">حساب الساعات الإضافية</label>
                                    <div class="input-group">
                                        <input type="number" class="form-control" id="overtime-calc-hours" placeholder="عدد الساعات">
                                        <input type="number" class="form-control" id="overtime-calc-rate" placeholder="سعر الساعة">
                                        <button class="btn btn-primary" onclick="window.adjustmentsModule.calculateOvertime()">
                                            <i class="fas fa-calculator"></i> حساب
                                        </button>
                                    </div>
                                    <div class="mt-2" id="overtime-result"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // تحميل التعديلات
    loadAdjustments: function() {
        this.data.currentMonth = window.currentMonth || { name: 'يناير 2025', year: 2025, month: 1 };
        
        // تحميل التعديلات من localStorage
        const adjustmentsKey = `adjustments_${this.data.currentMonth.year}_${this.data.currentMonth.month}`;
        const savedAdjustments = localStorage.getItem(adjustmentsKey);
        
        if (savedAdjustments) {
            this.data.adjustments = JSON.parse(savedAdjustments);
        } else {
            this.data.adjustments = {};
        }
    },
    
    // حفظ التعديلات
    saveAdjustments: function() {
        const adjustmentsKey = `adjustments_${this.data.currentMonth.year}_${this.data.currentMonth.month}`;
        localStorage.setItem(adjustmentsKey, JSON.stringify(this.data.adjustments));
    },
    
    // عرض قسم التعديلات
    renderAdjustmentsSection: function() {
        this.renderAdjustmentsList();
        this.renderAdjustmentsStats();
    },
    
    // عرض قائمة التعديلات
    renderAdjustmentsList: function() {
        const adjustmentsList = document.getElementById('adjustments-list');
        if (!adjustmentsList) return;
        
        if (Object.keys(this.data.adjustments).length === 0) {
            adjustmentsList.innerHTML = `
                <p class="text-muted text-center py-4">
                    <i class="fas fa-edit fa-2x mb-2"></i><br>
                    لا توجد تعديلات
                </p>
            `;
            return;
        }
        
        let html = '';
        let adjustmentCount = 0;
        
        Object.keys(this.data.adjustments).forEach(employeeId => {
            const employee = window.employees?.find(emp => emp.id === employeeId);
            if (!employee) return;
            
            const adjustments = this.data.adjustments[employeeId];
            
            html += `
                <div class="card mb-3">
                    <div class="card-header">
                        <h6 class="mb-0">
                            ${employee['اسم الموظف']}
                            <small class="text-muted">- ${employee['الفرع']}</small>
                        </h6>
                    </div>
                    <div class="card-body">
            `;
            
            // عرض أيام الغياب
            if (adjustments.absenceDays) {
                adjustmentCount++;
                html += `
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div>
                            <span class="badge bg-info me-2">غياب</span>
                            <span>${adjustments.absenceDays} يوم</span>
                        </div>
                        <button class="btn btn-sm btn-danger" onclick="window.adjustmentsModule.removeAdjustment('${employeeId}', 'absence')">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
            }
            
            // عرض المكافآت والخصومات
            if (adjustments.bonuses && adjustments.bonuses.length > 0) {
                adjustments.bonuses.forEach((bonus, index) => {
                    adjustmentCount++;
                    const badgeClass = bonus.type === 'مكافأة' ? 'bg-success' : 
                                     bonus.type === 'خصم' ? 'bg-danger' : 'bg-warning';
                    
                    html += `
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <div>
                                <span class="badge ${badgeClass} me-2">${bonus.type}</span>
                                <span>${window.utils.formatNumber(bonus.amount)} ${employee['العمله']}</span>
                                <small class="text-muted ms-2">${bonus.description}</small>
                            </div>
                            <div>
                                <small class="text-muted me-2">${bonus.date}</small>
                                <button class="btn btn-sm btn-danger" onclick="window.adjustmentsModule.removeBonus('${employeeId}', ${index})">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>
                    `;
                });
            }
            
            html += `
                    </div>
                    <div class="card-footer">
                        <button class="btn btn-sm btn-primary" onclick="window.adjustmentsModule.showEditAdjustmentModal('${employeeId}')">
                            <i class="fas fa-plus"></i> إضافة تعديل
                        </button>
                        <button class="btn btn-sm btn-danger float-end" onclick="window.adjustmentsModule.clearEmployeeAdjustments('${employeeId}')">
                            <i class="fas fa-trash"></i> مسح الكل
                        </button>
                    </div>
                </div>
            `;
        });
        
        adjustmentsList.innerHTML = html;
    },
    
    // عرض إحصائيات التعديلات
    renderAdjustmentsStats: function() {
        const adjustmentsStats = document.getElementById('adjustments-stats');
        if (!adjustmentsStats) return;
        
        let totalBonuses = 0;
        let totalDeductions = 0;
        let totalAbsenceDays = 0;
        let affectedEmployees = Object.keys(this.data.adjustments).length;
        
        Object.keys(this.data.adjustments).forEach(employeeId => {
            const employee = window.employees?.find(emp => emp.id === employeeId);
            if (!employee) return;
            
            const adjustments = this.data.adjustments[employeeId];
            
            // حساب أيام الغياب
            if (adjustments.absenceDays) {
                totalAbsenceDays += adjustments.absenceDays;
            }
            
            // حساب المكافآت والخصومات
            if (adjustments.bonuses) {
                adjustments.bonuses.forEach(bonus => {
                    if (bonus.type === 'مكافأة') {
                        totalBonuses += bonus.amount;
                    } else if (bonus.type === 'خصم') {
                        totalDeductions += bonus.amount;
                    }
                });
            }
        });
        
        const html = `
            <div class="text-center mb-4">
                <h1 class="display-4">${affectedEmployees}</h1>
                <p class="text-muted">موظف متأثر بالتعديلات</p>
            </div>
            
            <div class="mb-3">
                <h6>إجمالي المكافآت</h6>
                <div class="d-flex justify-content-between">
                    <span>المبلغ:</span>
                    <span class="text-success">${window.utils.formatNumber(totalBonuses)}</span>
                </div>
                <div class="progress mt-1" style="height: 8px;">
                    <div class="progress-bar bg-success" role="progressbar" style="width: 70%"></div>
                </div>
            </div>
            
            <div class="mb-3">
                <h6>إجمالي الخصومات</h6>
                <div class="d-flex justify-content-between">
                    <span>المبلغ:</span>
                    <span class="text-danger">${window.utils.formatNumber(totalDeductions)}</span>
                </div>
                <div class="progress mt-1" style="height: 8px;">
                    <div class="progress-bar bg-danger" role="progressbar" style="width: 30%"></div>
                </div>
            </div>
            
            <div class="mb-3">
                <h6>أيام الغياب</h6>
                <div class="d-flex justify-content-between">
                    <span>الإجمالي:</span>
                    <span class="text-info">${totalAbsenceDays} يوم</span>
                </div>
            </div>
            
            <hr>
            
            <button class="btn btn-warning w-100 mb-2" onclick="window.adjustmentsModule.previewAdjustments()">
                <i class="fas fa-eye"></i> معاينة التأثير
            </button>
            
            <button class="btn btn-success w-100" onclick="window.adjustmentsModule.applyAdjustmentsToPayroll()">
                <i class="fas fa-check"></i> تطبيق على الرواتب
            </button>
        `;
        
        adjustmentsStats.innerHTML = html;
    },
    
    // عرض نافذة إضافة تعديل
    showAddAdjustmentModal: function() {
        const modalHTML = `
            <div class="modal fade show" id="addAdjustmentModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title"><i class="fas fa-plus"></i> إضافة تعديل جديد</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="window.adjustmentsModule.closeModal()"></button>
                        </div>
                        <div class="modal-body">
                            <form id="addAdjustmentForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">اختر الموظف *</label>
                                            <select class="form-select" id="adjustment-employee" required>
                                                <option value="">اختر موظف</option>
                                                ${window.employees ? window.employees.filter(emp => emp['حالة الموظف'] === 'active').map(emp => 
                                                    `<option value="${emp.id}">${emp['اسم الموظف']} - ${emp['الفرع']}</option>`
                                                ).join('') : ''}
                                            </select>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">نوع التعديل *</label>
                                            <select class="form-select" id="adjustment-type" required onchange="window.adjustmentsModule.toggleAdjustmentFields()">
                                                <option value="">اختر النوع</option>
                                                ${this.data.adjustmentTypes.map(type => 
                                                    `<option value="${type.id}">${type.name}</option>`
                                                ).join('')}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div class="col-md-6">
                                        <div class="mb-3" id="amount-field">
                                            <label class="form-label">المبلغ *</label>
                                            <input type="number" class="form-control" id="adjustment-amount" step="0.01" min="0">
                                        </div>
                                        <div class="mb-3" id="days-field" style="display: none;">
                                            <label class="form-label">عدد الأيام *</label>
                                            <input type="number" class="form-control" id="adjustment-days" min="0" max="30">
                                        </div>
                                        <div class="mb-3" id="hours-field" style="display: none;">
                                            <label class="form-label">عدد الساعات *</label>
                                            <input type="number" class="form-control" id="adjustment-hours" min="0">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">التاريخ</label>
                                            <input type="date" class="form-control" id="adjustment-date" value="${new Date().toISOString().split('T')[0]}">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الوصف</label>
                                            <input type="text" class="form-control" id="adjustment-description" placeholder="سبب التعديل">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="alert alert-info">
                                    <i class="fas fa-info-circle"></i>
                                    سيتم تطبيق التعديل على راتب الشهر الحالي
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="window.adjustmentsModule.closeModal()">
                                إلغاء
                            </button>
                            <button type="button" class="btn btn-primary" onclick="window.adjustmentsModule.addAdjustment()">
                                <i class="fas fa-save"></i> حفظ التعديل
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // تبديل حقول التعديل
    toggleAdjustmentFields: function() {
        const type = document.getElementById('adjustment-type').value;
        const amountField = document.getElementById('amount-field');
        const daysField = document.getElementById('days-field');
        const hoursField = document.getElementById('hours-field');
        
        if (amountField) amountField.style.display = 'none';
        if (daysField) daysField.style.display = 'none';
        if (hoursField) hoursField.style.display = 'none';
        
        if (type === 'absence') {
            if (daysField) daysField.style.display = 'block';
        } else if (type === 'overtime') {
            if (hoursField) hoursField.style.display = 'block';
        } else {
            if (amountField) amountField.style.display = 'block';
        }
    },
    
    // إضافة تعديل
    addAdjustment: function() {
        const employeeId = document.getElementById('adjustment-employee').value;
        const type = document.getElementById('adjustment-type').value;
        const amount = document.getElementById('adjustment-amount').value;
        const days = document.getElementById('adjustment-days')?.value;
        const hours = document.getElementById('adjustment-hours')?.value;
        const date = document.getElementById('adjustment-date').value;
        const description = document.getElementById('adjustment-description').value;
        
        if (!employeeId) {
            window.notifications.show('الرجاء اختيار موظف', 'error');
            return;
        }
        
        if (!type) {
            window.notifications.show('الرجاء اختيار نوع التعديل', 'error');
            return;
        }
        
        const employee = window.employees?.find(emp => emp.id === employeeId);
        if (!employee) {
            window.notifications.show('الموظف غير موجود', 'error');
            return;
        }
        
        if (!this.data.adjustments[employeeId]) {
            this.data.adjustments[employeeId] = {};
        }
        
        const adjustmentType = this.data.adjustmentTypes.find(t => t.id === type);
        
        if (type === 'absence') {
            if (!days || parseInt(days) <= 0) {
                window.notifications.show('الرجاء إدخال عدد أيام صحيح', 'error');
                return;
            }
            this.data.adjustments[employeeId].absenceDays = parseInt(days);
        } else if (type === 'overtime') {
            if (!hours || parseInt(hours) <= 0) {
                window.notifications.show('الرجاء إدخال عدد ساعات صحيح', 'error');
                return;
            }
            if (!this.data.adjustments[employeeId].bonuses) {
                this.data.adjustments[employeeId].bonuses = [];
            }
            this.data.adjustments[employeeId].bonuses.push({
                type: 'مكافأة',
                amount: parseFloat(hours) * (employee['الأجر الأساسي'] / 30 / 8), // سعر الساعة
                date: date,
                description: description || `ساعات إضافية: ${hours} ساعة`
            });
        } else {
            if (!amount || parseFloat(amount) <= 0) {
                window.notifications.show('الرجاء إدخال مبلغ صحيح', 'error');
                return;
            }
            if (!this.data.adjustments[employeeId].bonuses) {
                this.data.adjustments[employeeId].bonuses = [];
            }
            this.data.adjustments[employeeId].bonuses.push({
                type: adjustmentType.name,
                amount: parseFloat(amount),
                date: date,
                description: description || adjustmentType.name
            });
        }
        
        // حفظ التعديلات
        this.saveAdjustments();
        
        // تحديث العرض
        this.renderAdjustmentsSection();
        
        // إغلاق النافذة
        this.closeModal();
        
        window.notifications.show(`تم إضافة التعديل لـ ${employee['اسم الموظف']}`, 'success');
    },
    
    // عرض نافذة تعديل تعديل
    showEditAdjustmentModal: function(employeeId) {
        const employee = window.employees?.find(emp => emp.id === employeeId);
        if (!employee) {
            window.notifications.show('الموظف غير موجود', 'error');
            return;
        }
        
        this.data.currentEmployee = employeeId;
        
        const modalHTML = `
            <div class="modal fade show" id="editAdjustmentModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header bg-warning text-white">
                            <h5 class="modal-title">تعديلات ${employee['اسم الموظف']}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="window.adjustmentsModule.closeModal()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">أيام الغياب</label>
                                <input type="number" class="form-control" id="edit-absence-days" 
                                       value="${this.data.adjustments[employeeId]?.absenceDays || 0}" min="0" max="30">
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">إضافة مكافأة/خصم</label>
                                <div class="input-group mb-2">
                                    <input type="number" class="form-control" id="new-adjustment-amount" placeholder="المبلغ" step="0.01">
                                    <select class="form-select" id="new-adjustment-type">
                                        <option value="مكافأة">مكافأة</option>
                                        <option value="خصم">خصم</option>
                                    </select>
                                    <button class="btn btn-primary" onclick="window.adjustmentsModule.addQuickAdjustment()">
                                        <i class="fas fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                            
                            <div id="quick-adjustments-list"></div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="window.adjustmentsModule.closeModal()">إغلاق</button>
                            <button class="btn btn-primary" onclick="window.adjustmentsModule.saveQuickAdjustments()">حفظ</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
        
        this.renderQuickAdjustmentsList();
    },
    
    // عرض قائمة التعديلات السريعة
    renderQuickAdjustmentsList: function() {
        const list = document.getElementById('quick-adjustments-list');
        if (!list) return;
        
        const employeeId = this.data.currentEmployee;
        const adjustments = this.data.adjustments[employeeId];
        
        if (!adjustments?.bonuses || adjustments.bonuses.length === 0) {
            list.innerHTML = '<p class="text-muted text-center">لا توجد تعديلات إضافية</p>';
            return;
        }
        
        let html = '<h6 class="mt-3">التعديلات الحالية:</h6>';
        
        adjustments.bonuses.forEach((bonus, index) => {
            const badgeClass = bonus.type === 'مكافأة' ? 'bg-success' : 'bg-danger';
            html += `
                <div class="d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                    <div>
                        <span class="badge ${badgeClass} me-2">${bonus.type}</span>
                        <span>${window.utils.formatNumber(bonus.amount)}</span>
                        <small class="text-muted ms-2">${bonus.description}</small>
                    </div>
                    <button class="btn btn-sm btn-danger" onclick="window.adjustmentsModule.removeQuickAdjustment(${index})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        
        list.innerHTML = html;
    },
    
    // إضافة تعديل سريع
    addQuickAdjustment: function() {
        const amount = document.getElementById('new-adjustment-amount').value;
        const type = document.getElementById('new-adjustment-type').value;
        
        if (!amount || parseFloat(amount) <= 0) {
            window.notifications.show('الرجاء إدخال مبلغ صحيح', 'error');
            return;
        }
        
        const employeeId = this.data.currentEmployee;
        if (!this.data.adjustments[employeeId]) {
            this.data.adjustments[employeeId] = {};
        }
        if (!this.data.adjustments[employeeId].bonuses) {
            this.data.adjustments[employeeId].bonuses = [];
        }
        
        this.data.adjustments[employeeId].bonuses.push({
            type: type,
            amount: parseFloat(amount),
            date: new Date().toISOString().split('T')[0],
            description: type
        });
        
        this.renderQuickAdjustmentsList();
        
        // مسح الحقول
        document.getElementById('new-adjustment-amount').value = '';
    },
    
    // حذف تعديل سريع
    removeQuickAdjustment: function(index) {
        const employeeId = this.data.currentEmployee;
        if (this.data.adjustments[employeeId]?.bonuses) {
            this.data.adjustments[employeeId].bonuses.splice(index, 1);
            this.renderQuickAdjustmentsList();
        }
    },
    
    // حفظ التعديلات السريعة
    saveQuickAdjustments: function() {
        const employeeId = this.data.currentEmployee;
        const absenceDays = document.getElementById('edit-absence-days').value;
        
        if (employeeId && this.data.adjustments[employeeId]) {
            this.data.adjustments[employeeId].absenceDays = parseInt(absenceDays) || 0;
        }
        
        this.saveAdjustments();
        this.renderAdjustmentsSection();
        this.closeModal();
        
        window.notifications.show('تم حفظ التعديلات', 'success');
    },
    
    // إزالة تعديل
    removeAdjustment: function(employeeId, type) {
        if (this.data.adjustments[employeeId]) {
            if (type === 'absence') {
                delete this.data.adjustments[employeeId].absenceDays;
            }
            this.saveAdjustments();
            this.renderAdjustmentsSection();
            window.notifications.show('تم إزالة التعديل', 'success');
        }
    },
    
    // إزالة مكافأة/خصم
    removeBonus: function(employeeId, index) {
        if (this.data.adjustments[employeeId]?.bonuses) {
            this.data.adjustments[employeeId].bonuses.splice(index, 1);
            if (this.data.adjustments[employeeId].bonuses.length === 0) {
                delete this.data.adjustments[employeeId].bonuses;
            }
            this.saveAdjustments();
            this.renderAdjustmentsSection();
            window.notifications.show('تم إزالة التعديل', 'success');
        }
    },
    
    // مسح جميع تعديلات الموظف
    clearEmployeeAdjustments: function(employeeId) {
        if (confirm('هل تريد مسح جميع التعديلات لهذا الموظف؟')) {
            delete this.data.adjustments[employeeId];
            this.saveAdjustments();
            this.renderAdjustmentsSection();
            window.notifications.show('تم مسح جميع التعديلات', 'success');
        }
    },
    
    // تطبيق على الجميع
    applyToAll: function() {
        if (!window.employees || window.employees.length === 0) {
            window.notifications.show('لا توجد موظفين', 'warning');
            return;
        }
        
        const modalHTML = `
            <div class="modal fade show" id="applyToAllModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">تطبيق تعديل على جميع الموظفين</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="window.adjustmentsModule.closeModal()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="mb-3">
                                <label class="form-label">نوع التعديل</label>
                                <select class="form-select" id="apply-type">
                                    <option value="absence">غياب</option>
                                    <option value="bonus">مكافأة</option>
                                    <option value="deduction">خصم</option>
                                </select>
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">القيمة</label>
                                <input type="number" class="form-control" id="apply-value" step="0.01" min="0">
                            </div>
                            
                            <div class="mb-3">
                                <label class="form-label">الوصف</label>
                                <input type="text" class="form-control" id="apply-description" placeholder="سبب التعديل">
                            </div>
                            
                            <div class="alert alert-warning">
                                سيتم تطبيق هذا التعديل على جميع الموظفين النشطين
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="window.adjustmentsModule.closeModal()">إلغاء</button>
                            <button class="btn btn-primary" onclick="window.adjustmentsModule.executeApplyToAll()">تطبيق</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // تنفيذ التطبيق على الجميع
    executeApplyToAll: function() {
        const type = document.getElementById('apply-type').value;
        const value = document.getElementById('apply-value').value;
        const description = document.getElementById('apply-description').value;
        
        if (!value || parseFloat(value) <= 0) {
            window.notifications.show('الرجاء إدخال قيمة صحيحة', 'error');
            return;
        }
        
        const activeEmployees = window.employees.filter(emp => emp['حالة الموظف'] === 'active');
        
        activeEmployees.forEach(employee => {
            if (!this.data.adjustments[employee.id]) {
                this.data.adjustments[employee.id] = {};
            }
            
            if (type === 'absence') {
                this.data.adjustments[employee.id].absenceDays = parseInt(value);
            } else {
                if (!this.data.adjustments[employee.id].bonuses) {
                    this.data.adjustments[employee.id].bonuses = [];
                }
                
                this.data.adjustments[employee.id].bonuses.push({
                    type: type === 'bonus' ? 'مكافأة' : 'خصم',
                    amount: parseFloat(value),
                    date: new Date().toISOString().split('T')[0],
                    description: description || (type === 'bonus' ? 'مكافأة جماعية' : 'خصم جماعي')
                });
            }
        });
        
        this.saveAdjustments();
        this.renderAdjustmentsSection();
        this.closeModal();
        
        window.notifications.show(`تم تطبيق التعديل على ${activeEmployees.length} موظف`, 'success');
    },
    
    // حساب خصم الغياب
    calculateAbsence: function() {
        const days = document.getElementById('absence-calc-days').value;
        const salary = document.getElementById('absence-calc-salary').value;
        
        if (!days || !salary) {
            window.notifications.show('الرجاء إدخال عدد الأيام والراتب اليومي', 'error');
            return;
        }
        
        const deduction = parseFloat(days) * parseFloat(salary);
        const result = document.getElementById('absence-result');
        
        result.innerHTML = `
            <div class="alert alert-info">
                <strong>نتيجة الحساب:</strong><br>
                عدد أيام الغياب: ${days} يوم<br>
                الراتب اليومي: ${window.utils.formatNumber(salary)}<br>
                <strong>إجمالي الخصم: ${window.utils.formatNumber(deduction)}</strong>
            </div>
        `;
    },
    
    // حساب الساعات الإضافية
    calculateOvertime: function() {
        const hours = document.getElementById('overtime-calc-hours').value;
        const rate = document.getElementById('overtime-calc-rate').value;
        
        if (!hours || !rate) {
            window.notifications.show('الرجاء إدخال عدد الساعات وسعر الساعة', 'error');
            return;
        }
        
        const overtime = parseFloat(hours) * parseFloat(rate);
        const result = document.getElementById('overtime-result');
        
        result.innerHTML = `
            <div class="alert alert-success">
                <strong>نتيجة الحساب:</strong><br>
                عدد الساعات: ${hours} ساعة<br>
                سعر الساعة: ${window.utils.formatNumber(rate)}<br>
                <strong>إجمالي المستحق: ${window.utils.formatNumber(overtime)}</strong>
            </div>
        `;
    },
    
    // معاينة تأثير التعديلات
    previewAdjustments: function() {
        if (Object.keys(this.data.adjustments).length === 0) {
            window.notifications.show('لا توجد تعديلات للمعاينة', 'warning');
            return;
        }
        
        let html = `
            <div class="modal fade show" id="previewModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title">معاينة تأثير التعديلات على الرواتب</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="table-responsive">
                                <table class="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>اسم الموظف</th>
                                            <th>الراتب الأصلي</th>
                                            <th>التعديلات</th>
                                            <th>الراتب بعد التعديل</th>
                                            <th>التغيير</th>
                                        </tr>
                                    </thead>
                                    <tbody>
        `;
        
        Object.keys(this.data.adjustments).forEach(employeeId => {
            const employee = window.employees?.find(emp => emp.id === employeeId);
            if (!employee) return;
            
            const adjustments = this.data.adjustments[employeeId];
            
            // حساب الراتب الأصلي
            const originalSalary = parseFloat(employee['الأجر الأساسي']) + 
                                  parseFloat(employee['السكن'] || 0) + 
                                  parseFloat(employee['البدلات الأخرى'] || 0);
            
            // حساب تأثير التعديلات
            let adjustmentEffect = 0;
            let adjustmentDetails = [];
            
            if (adjustments.absenceDays) {
                const dailySalary = originalSalary / 30;
                const absenceDeduction = adjustments.absenceDays * dailySalary;
                adjustmentEffect -= absenceDeduction;
                adjustmentDetails.push(`غياب: ${adjustments.absenceDays} يوم (-${window.utils.formatNumber(absenceDeduction)})`);
            }
            
            if (adjustments.bonuses) {
                adjustments.bonuses.forEach(bonus => {
                    if (bonus.type === 'مكافأة') {
                        adjustmentEffect += bonus.amount;
                        adjustmentDetails.push(`مكافأة: +${window.utils.formatNumber(bonus.amount)}`);
                    } else if (bonus.type === 'خصم') {
                        adjustmentEffect -= bonus.amount;
                        adjustmentDetails.push(`خصم: -${window.utils.formatNumber(bonus.amount)}`);
                    }
                });
            }
            
            const newSalary = originalSalary + adjustmentEffect;
            const changePercent = ((adjustmentEffect / originalSalary) * 100).toFixed(2);
            const changeClass = adjustmentEffect >= 0 ? 'text-success' : 'text-danger';
            const changeIcon = adjustmentEffect >= 0 ? '▲' : '▼';
            
            html += `
                <tr>
                    <td>${employee['اسم الموظف']}</td>
                    <td>${window.utils.formatNumber(originalSalary)} ${employee['العمله']}</td>
                    <td>
                        <small>${adjustmentDetails.join('<br>')}</small>
                    </td>
                    <td>${window.utils.formatNumber(newSalary)} ${employee['العمله']}</td>
                    <td class="${changeClass}">
                        ${changeIcon} ${window.utils.formatNumber(adjustmentEffect)} (${changePercent}%)
                    </td>
                </tr>
            `;
        });
        
        html += `
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">إغلاق</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = html;
        document.body.appendChild(modalDiv);
    },
    
    // تطبيق التعديلات على الرواتب
    applyAdjustmentsToPayroll: function() {
        if (Object.keys(this.data.adjustments).length === 0) {
            window.notifications.show('لا توجد تعديلات لتطبيقها', 'warning');
            return;
        }
        
        // هنا سيتم دمج التعديلات مع نظام الرواتب
        window.notifications.show('تم تطبيق التعديلات على نظام الرواتب', 'success');
        
        // الانتقال إلى شاشة الرواتب
        if (window.loadSection) {
            window.loadSection('payroll');
        }
    },
    
    // تصدير التعديلات
    exportAdjustments: function() {
        if (Object.keys(this.data.adjustments).length === 0) {
            window.notifications.show('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        const exportData = [];
        
        Object.keys(this.data.adjustments).forEach(employeeId => {
            const employee = window.employees?.find(emp => emp.id === employeeId);
            if (!employee) return;
            
            const adjustments = this.data.adjustments[employeeId];
            
            if (adjustments.absenceDays) {
                exportData.push({
                    'اسم الموظف': employee['اسم الموظف'],
                    'نوع التعديل': 'غياب',
                    'القيمة': adjustments.absenceDays,
                    'الوحدة': 'يوم',
                    'التاريخ': this.data.currentMonth.name,
                    'الفرع': employee['الفرع']
                });
            }
            
            if (adjustments.bonuses) {
                adjustments.bonuses.forEach(bonus => {
                    exportData.push({
                        'اسم الموظف': employee['اسم الموظف'],
                        'نوع التعديل': bonus.type,
                        'القيمة': bonus.amount,
                        'الوحدة': employee['العمله'],
                        'الوصف': bonus.description,
                        'التاريخ': bonus.date,
                        'الفرع': employee['الفرع']
                    });
                });
            }
        });
        
        if (exportData.length === 0) {
            window.notifications.show('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        // إنشاء ملف Excel
        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "التعديلات");
        
        // حفظ الملف
        const fileName = `التعديلات_${this.data.currentMonth.name.replace(' ', '_')}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        window.notifications.show('تم تصدير بيانات التعديلات بنجاح', 'success');
    },
    
    // إغلاق النوافذ
    closeModal: function() {
        const modals = ['addAdjustmentModal', 'editAdjustmentModal', 'applyToAllModal', 'previewModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (modal) modal.remove();
        });
        this.data.currentEmployee = null;
    }
};