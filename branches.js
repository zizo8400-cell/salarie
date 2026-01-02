// modules/branches.js - إدارة الفروع
window.branchesModule = {
    // بيانات الموديول
    data: {
        branches: [],
        currentBranch: null,
        systems: {
            saudi: {
                name: 'النظام السعودي',
                currency: 'SAR',
                insuranceRules: {
                    saudiEmployee: { rate: 0.0975, max: 45000 },
                    nonSaudiEmployee: { rate: 0, max: 0 },
                    employer: { rate: 0.1175, max: 45000 }
                },
                taxRate: 0
            },
            egypt: {
                name: 'النظام المصري',
                currency: 'EGP',
                insuranceRules: {
                    employee: { rate: 0.1125, min: 3500, max: 14500 },
                    employer: { rate: 0.1975, min: 3500, max: 14500 }
                },
                taxRules: {
                    freeAmount: 20000,
                    brackets: [
                        { from: 0, to: 40000, rate: 0 },
                        { from: 40001, to: 55000, rate: 0.10 },
                        { from: 55001, to: 70000, rate: 0.15 },
                        { from: 70001, to: 200000, rate: 0.20 },
                        { from: 200001, to: 400000, rate: 0.225 },
                        { from: 400001, to: 1200000, rate: 0.25 },
                        { from: 1200001, to: Infinity, rate: 0.275 }
                    ]
                }
            }
        }
    },
    
    // تهيئة الموديول
    init: function() {
        this.loadBranches();
        this.renderBranchesSection();
    },
    
    // الحصول على محتوى القسم
    getContent: function() {
        return `
            <div class="branches-section">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2><i class="fas fa-code-branch"></i> إدارة الفروع</h2>
                    <div class="d-flex gap-2">
                        <button class="btn btn-primary" onclick="window.branchesModule.showAddBranchModal()">
                            <i class="fas fa-plus"></i> إضافة فرع
                        </button>
                        <button class="btn btn-success" onclick="window.branchesModule.exportBranches()">
                            <i class="fas fa-download"></i> تصدير
                        </button>
                    </div>
                </div>
                
                <div class="row mb-4">
                    <div class="col-md-6">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-building"></i> الفروع الحالية</h5>
                            </div>
                            <div class="p-3">
                                <div id="branches-list">
                                    <!-- يتم تعبئته بالبيانات -->
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-chart-pie"></i> إحصائيات الفروع</h5>
                            </div>
                            <div class="p-3">
                                <div id="branches-stats">
                                    <!-- يتم تعبئته بالإحصائيات -->
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="data-table">
                    <div class="table-header">
                        <h5 class="mb-0"><i class="fas fa-users"></i> الموظفين حسب الفروع</h5>
                    </div>
                    <div class="p-3">
                        <div id="branches-employees">
                            <!-- يتم تعبئته ببيانات الموظفين -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // تحميل الفروع
    loadBranches: function() {
        // تحميل من localStorage أو استخدام البيانات الافتراضية
        const savedBranches = localStorage.getItem('salary_branches');
        
        if (savedBranches) {
            this.data.branches = JSON.parse(savedBranches);
        } else {
            // بيانات افتراضية
            this.data.branches = [
                {
                    id: 'BR001',
                    name: 'Modern IT',
                    system: 'saudi',
                    country: 'SA',
                    currency: 'SAR',
                    address: 'الرياض، السعودية',
                    manager: 'مدير الفرع',
                    phone: '+966112345678',
                    email: 'modernit@company.com',
                    status: 'active',
                    employeesCount: 0
                },
                {
                    id: 'BR002',
                    name: 'Pattern IT',
                    system: 'saudi',
                    country: 'SA',
                    currency: 'SAR',
                    address: 'جدة، السعودية',
                    manager: 'مدير الفرع',
                    phone: '+966112345679',
                    email: 'patternit@company.com',
                    status: 'active',
                    employeesCount: 0
                },
                {
                    id: 'BR003',
                    name: 'Experience ICT',
                    system: 'egypt',
                    country: 'EG',
                    currency: 'EGP',
                    address: 'القاهرة، مصر',
                    manager: 'مدير الفرع',
                    phone: '+201012345678',
                    email: 'experienceict@company.com',
                    status: 'active',
                    employeesCount: 0
                }
            ];
            
            this.saveBranches();
        }
        
        // حساب عدد الموظفين لكل فرع
        this.updateEmployeesCount();
    },
    
    // حفظ الفروع
    saveBranches: function() {
        localStorage.setItem('salary_branches', JSON.stringify(this.data.branches));
    },
    
    // تحديث عدد الموظفين
    updateEmployeesCount: function() {
        if (!window.employees || window.employees.length === 0) return;
        
        this.data.branches.forEach(branch => {
            branch.employeesCount = window.employees.filter(emp => 
                emp['الفرع'] === branch.name && emp['حالة الموظف'] === 'active'
            ).length;
        });
        
        this.saveBranches();
    },
    
    // عرض قسم الفروع
    renderBranchesSection: function() {
        this.updateEmployeesCount();
        
        // عرض قائمة الفروع
        this.renderBranchesList();
        
        // عرض الإحصائيات
        this.renderBranchesStats();
        
        // عرض الموظفين حسب الفروع
        this.renderBranchesEmployees();
    },
    
    // عرض قائمة الفروع
    renderBranchesList: function() {
        const branchesList = document.getElementById('branches-list');
        if (!branchesList) return;
        
        if (this.data.branches.length === 0) {
            branchesList.innerHTML = `
                <p class="text-muted text-center py-4">
                    <i class="fas fa-building fa-2x mb-2"></i><br>
                    لا توجد فروع
                </p>
            `;
            return;
        }
        
        let html = '';
        
        this.data.branches.forEach(branch => {
            const system = this.data.systems[branch.system];
            const systemBadge = branch.system === 'saudi' ? 
                '<span class="badge bg-success me-2">السعودي</span>' : 
                '<span class="badge bg-warning me-2">المصري</span>';
            
            const statusBadge = branch.status === 'active' ? 
                '<span class="badge bg-success">نشط</span>' : 
                '<span class="badge bg-secondary">غير نشط</span>';
            
            html += `
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h5 class="mb-1">
                                    ${branch.name}
                                    ${systemBadge}
                                    ${statusBadge}
                                </h5>
                                <p class="text-muted mb-1">
                                    <i class="fas fa-map-marker-alt"></i> ${branch.address}
                                </p>
                                <p class="mb-1">
                                    <i class="fas fa-users"></i> ${branch.employeesCount} موظف
                                    <span class="mx-2">•</span>
                                    <i class="fas fa-money-bill"></i> ${branch.currency}
                                </p>
                                <p class="mb-0">
                                    <i class="fas fa-user-tie"></i> ${branch.manager}
                                    <span class="mx-2">•</span>
                                    <i class="fas fa-phone"></i> ${branch.phone}
                                </p>
                            </div>
                            <div>
                                <button class="btn btn-sm btn-info" onclick="window.branchesModule.viewBranchDetails('${branch.id}')">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn btn-sm btn-warning" onclick="window.branchesModule.showEditBranchModal('${branch.id}')">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="window.branchesModule.deleteBranch('${branch.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        branchesList.innerHTML = html;
    },
    
    // عرض إحصائيات الفروع
    renderBranchesStats: function() {
        const branchesStats = document.getElementById('branches-stats');
        if (!branchesStats) return;
        
        const totalEmployees = this.data.branches.reduce((sum, branch) => sum + branch.employeesCount, 0);
        const saudiBranches = this.data.branches.filter(b => b.system === 'saudi');
        const egyptBranches = this.data.branches.filter(b => b.system === 'egypt');
        
        let html = `
            <div class="text-center mb-4">
                <h1 class="display-4">${totalEmployees}</h1>
                <p class="text-muted">إجمالي الموظفين</p>
            </div>
            
            <div class="row">
                <div class="col-6">
                    <div class="text-center">
                        <h3>${saudiBranches.length}</h3>
                        <p class="text-muted">فروع السعودية</p>
                    </div>
                </div>
                <div class="col-6">
                    <div class="text-center">
                        <h3>${egyptBranches.length}</h3>
                        <p class="text-muted">فروع مصر</p>
                    </div>
                </div>
            </div>
            
            <hr>
            
            <h6>توزيع الموظفين:</h6>
        `;
        
        this.data.branches.forEach(branch => {
            const percentage = totalEmployees > 0 ? Math.round((branch.employeesCount / totalEmployees) * 100) : 0;
            html += `
                <div class="mb-2">
                    <div class="d-flex justify-content-between">
                        <span>${branch.name}</span>
                        <span>${branch.employeesCount} (${percentage}%)</span>
                    </div>
                    <div class="progress" style="height: 8px;">
                        <div class="progress-bar" role="progressbar" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        });
        
        branchesStats.innerHTML = html;
    },
    
    // عرض الموظفين حسب الفروع
    renderBranchesEmployees: function() {
        const branchesEmployees = document.getElementById('branches-employees');
        if (!branchesEmployees) return;
        
        if (!window.employees || window.employees.length === 0) {
            branchesEmployees.innerHTML = `
                <p class="text-muted text-center py-4">
                    <i class="fas fa-users-slash fa-2x mb-2"></i><br>
                    لا توجد موظفين
                </p>
            `;
            return;
        }
        
        let html = '<div class="row">';
        
        this.data.branches.forEach(branch => {
            const branchEmployees = window.employees.filter(emp => 
                emp['الفرع'] === branch.name && emp['حالة الموظف'] === 'active'
            );
            
            if (branchEmployees.length === 0) return;
            
            html += `
                <div class="col-md-6">
                    <div class="card mb-3">
                        <div class="card-header">
                            <h6 class="mb-0">${branch.name} (${branchEmployees.length} موظف)</h6>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>اسم الموظف</th>
                                            <th>الراتب</th>
                                            <th>العملة</th>
                                        </tr>
                                    </thead>
                                    <tbody>
            `;
            
            branchEmployees.forEach(employee => {
                html += `
                    <tr>
                        <td>${employee['اسم الموظف']}</td>
                        <td>${window.utils.formatNumber(employee['الأجر الأساسي'] || 0)}</td>
                        <td>${employee['العمله'] || branch.currency}</td>
                    </tr>
                `;
            });
            
            html += `
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        branchesEmployees.innerHTML = html;
    },
    
    // عرض نافذة إضافة فرع
    showAddBranchModal: function() {
        const modalHTML = `
            <div class="modal fade show" id="addBranchModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title"><i class="fas fa-plus"></i> إضافة فرع جديد</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="window.branchesModule.closeModal()"></button>
                        </div>
                        <div class="modal-body">
                            <form id="addBranchForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">اسم الفرع *</label>
                                            <input type="text" class="form-control" name="name" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">النظام *</label>
                                            <select class="form-select" name="system" required onchange="window.branchesModule.updateSystemInfo(this)">
                                                <option value="">اختر النظام</option>
                                                <option value="saudi">النظام السعودي</option>
                                                <option value="egypt">النظام المصري</option>
                                            </select>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">العملة</label>
                                            <input type="text" class="form-control" id="branchCurrency" readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">البلد</label>
                                            <input type="text" class="form-control" id="branchCountry" readonly>
                                        </div>
                                    </div>
                                    
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">العنوان *</label>
                                            <input type="text" class="form-control" name="address" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">مدير الفرع</label>
                                            <input type="text" class="form-control" name="manager">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">الهاتف</label>
                                            <input type="tel" class="form-control" name="phone">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">البريد الإلكتروني</label>
                                            <input type="email" class="form-control" name="email">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="alert alert-info">
                                    <i class="fas fa-info-circle"></i>
                                    سيتم تطبيق قواعد النظام المحدد على جميع موظفي هذا الفرع
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="window.branchesModule.closeModal()">
                                إلغاء
                            </button>
                            <button type="button" class="btn btn-primary" onclick="window.branchesModule.saveNewBranch()">
                                <i class="fas fa-save"></i> حفظ الفرع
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
    
    // تحديث معلومات النظام
    updateSystemInfo: function(select) {
        const system = select.value;
        const currencyField = document.getElementById('branchCurrency');
        const countryField = document.getElementById('branchCountry');
        
        if (system === 'saudi') {
            if (currencyField) currencyField.value = 'SAR';
            if (countryField) countryField.value = 'السعودية';
        } else if (system === 'egypt') {
            if (currencyField) currencyField.value = 'EGP';
            if (countryField) countryField.value = 'مصر';
        }
    },
    
    // حفظ فرع جديد
    saveNewBranch: function() {
        const form = document.getElementById('addBranchForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const formData = new FormData(form);
        const branch = {};
        
        for (let [key, value] of formData.entries()) {
            branch[key] = value;
        }
        
        // إضافة بيانات إضافية
        branch.id = window.utils.generateId('BR');
        branch.status = 'active';
        branch.employeesCount = 0;
        
        // تحديد العملة والبلد حسب النظام
        if (branch.system === 'saudi') {
            branch.currency = 'SAR';
            branch.country = 'SA';
        } else if (branch.system === 'egypt') {
            branch.currency = 'EGP';
            branch.country = 'EG';
        }
        
        // إضافة إلى القائمة
        this.data.branches.push(branch);
        this.saveBranches();
        
        // تحديث العرض
        this.renderBranchesSection();
        
        // إغلاق النافذة
        this.closeModal();
        
        window.notifications.show(`تم إضافة الفرع ${branch.name} بنجاح`, 'success');
    },
    
    // عرض تفاصيل الفرع
    viewBranchDetails: function(branchId) {
        const branch = this.data.branches.find(b => b.id === branchId);
        if (!branch) {
            window.notifications.show('الفرع غير موجود', 'error');
            return;
        }
        
        const system = this.data.systems[branch.system];
        const branchEmployees = window.employees ? window.employees.filter(emp => 
            emp['الفرع'] === branch.name && emp['حالة الموظف'] === 'active'
        ) : [];
        
        const modalHTML = `
            <div class="modal fade show" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title">تفاصيل الفرع: ${branch.name}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>البيانات الأساسية</h6>
                                    <table class="table table-sm">
                                        <tr><td><strong>اسم الفرع:</strong></td><td>${branch.name}</td></tr>
                                        <tr><td><strong>النظام:</strong></td><td>${system.name}</td></tr>
                                        <tr><td><strong>البلد:</strong></td><td>${branch.country === 'SA' ? 'السعودية' : 'مصر'}</td></tr>
                                        <tr><td><strong>العملة:</strong></td><td>${branch.currency}</td></tr>
                                        <tr><td><strong>العنوان:</strong></td><td>${branch.address}</td></tr>
                                        <tr><td><strong>الحالة:</strong></td><td>${branch.status === 'active' ? 'نشط' : 'غير نشط'}</td></tr>
                                    </table>
                                </div>
                                
                                <div class="col-md-6">
                                    <h6>بيانات الاتصال</h6>
                                    <table class="table table-sm">
                                        <tr><td><strong>مدير الفرع:</strong></td><td>${branch.manager || 'غير محدد'}</td></tr>
                                        <tr><td><strong>الهاتف:</strong></td><td>${branch.phone || 'غير محدد'}</td></tr>
                                        <tr><td><strong>البريد الإلكتروني:</strong></td><td>${branch.email || 'غير محدد'}</td></tr>
                                        <tr><td><strong>عدد الموظفين:</strong></td><td>${branchEmployees.length} موظف</td></tr>
                                    </table>
                                </div>
                            </div>
                            
                            <div class="row mt-4">
                                <div class="col-md-12">
                                    <h6>قواعد النظام</h6>
                                    <div class="alert alert-info">
                                        ${this.renderSystemRules(branch.system)}
                                    </div>
                                </div>
                            </div>
                            
                            ${branchEmployees.length > 0 ? `
                                <div class="row mt-4">
                                    <div class="col-md-12">
                                        <h6>الموظفين في هذا الفرع</h6>
                                        <div class="table-responsive">
                                            <table class="table table-sm">
                                                <thead>
                                                    <tr>
                                                        <th>اسم الموظف</th>
                                                        <th>الجنسية</th>
                                                        <th>الراتب الأساسي</th>
                                                        <th>نوع العقد</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    ${branchEmployees.map(emp => `
                                                        <tr>
                                                            <td>${emp['اسم الموظف']}</td>
                                                            <td>${emp['الجنسية']}</td>
                                                            <td>${window.utils.formatNumber(emp['الأجر الأساسي'] || 0)} ${emp['العمله']}</td>
                                                            <td>${window.APP_CONFIG.contractTypes.find(c => c.id === emp['نوع العقد'])?.name || 'غير محدد'}</td>
                                                        </tr>
                                                    `).join('')}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">إغلاق</button>
                            <button class="btn btn-warning" onclick="window.branchesModule.showEditBranchModal('${branch.id}')">تعديل</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // عرض قواعد النظام
    renderSystemRules: function(systemType) {
        const system = this.data.systems[systemType];
        
        if (systemType === 'saudi') {
            return `
                <strong>النظام السعودي:</strong><br>
                - التأمينات للموظف السعودي: 9.75% (حد أقصى 45,000 ﷼)<br>
                - التأمينات للموظف غير السعودي: 0%<br>
                - التأمينات على الشركة: 11.75%<br>
                - الضرائب: 0%
            `;
        } else {
            return `
                <strong>النظام المصري:</strong><br>
                - التأمينات على الموظف: 11.25% (من 3,500 إلى 14,500 ج.م)<br>
                - التأمينات على الشركة: 19.75%<br>
                - الضرائب: حسب الشرائح مع إعفاء 20,000 ج.م سنوياً
            `;
        }
    },
    
    // عرض نافذة تعديل الفرع
    showEditBranchModal: function(branchId) {
        const branch = this.data.branches.find(b => b.id === branchId);
        if (!branch) {
            window.notifications.show('الفرع غير موجود', 'error');
            return;
        }
        
        this.data.currentBranch = branch;
        
        const modalHTML = `
            <div class="modal fade show" id="editBranchModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-warning text-white">
                            <h5 class="modal-title"><i class="fas fa-edit"></i> تعديل بيانات الفرع</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="window.branchesModule.closeModal()"></button>
                        </div>
                        <div class="modal-body">
                            <form id="editBranchForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">اسم الفرع *</label>
                                            <input type="text" class="form-control" name="name" value="${branch.name}" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">النظام *</label>
                                            <select class="form-select" name="system" required onchange="window.branchesModule.updateSystemInfo(this)" disabled>
                                                <option value="saudi" ${branch.system === 'saudi' ? 'selected' : ''}>النظام السعودي</option>
                                                <option value="egypt" ${branch.system === 'egypt' ? 'selected' : ''}>النظام المصري</option>
                                            </select>
                                            <small class="text-muted">لا يمكن تغيير النظام بعد إنشاء الفرع</small>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">العملة</label>
                                            <input type="text" class="form-control" value="${branch.currency}" readonly>
                                        </div>
                                    </div>
                                    
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">العنوان *</label>
                                            <input type="text" class="form-control" name="address" value="${branch.address}" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">مدير الفرع</label>
                                            <input type="text" class="form-control" name="manager" value="${branch.manager || ''}">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">الحالة</label>
                                            <select class="form-select" name="status">
                                                <option value="active" ${branch.status === 'active' ? 'selected' : ''}>نشط</option>
                                                <option value="inactive" ${branch.status !== 'active' ? 'selected' : ''}>غير نشط</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الهاتف</label>
                                            <input type="tel" class="form-control" name="phone" value="${branch.phone || ''}">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">البريد الإلكتروني</label>
                                            <input type="email" class="form-control" name="email" value="${branch.email || ''}">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="alert alert-warning">
                                    <i class="fas fa-exclamation-triangle"></i>
                                    تغيير بيانات الفرع قد يؤثر على حسابات الموظفين المرتبطين به
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="window.branchesModule.closeModal()">
                                إلغاء
                            </button>
                            <button type="button" class="btn btn-warning" onclick="window.branchesModule.saveBranchChanges()">
                                <i class="fas fa-save"></i> حفظ التعديلات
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
    
    // حفظ تغييرات الفرع
    saveBranchChanges: function() {
        const form = document.getElementById('editBranchForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        if (!this.data.currentBranch) {
            window.notifications.show('لم يتم تحديد فرع للتعديل', 'error');
            return;
        }
        
        const formData = new FormData(form);
        const branch = this.data.currentBranch;
        
        // تحديث البيانات
        for (let [key, value] of formData.entries()) {
            if (key !== 'system') { // لا يمكن تغيير النظام
                branch[key] = value;
            }
        }
        
        // حفظ التغييرات
        const index = this.data.branches.findIndex(b => b.id === branch.id);
        if (index !== -1) {
            this.data.branches[index] = branch;
            this.saveBranches();
        }
        
        // تحديث العرض
        this.renderBranchesSection();
        
        // إغلاق النافذة
        this.closeModal();
        
        window.notifications.show(`تم تعديل بيانات الفرع ${branch.name} بنجاح`, 'success');
    },
    
    // حذف الفرع
    deleteBranch: function(branchId) {
        const branch = this.data.branches.find(b => b.id === branchId);
        if (!branch) {
            window.notifications.show('الفرع غير موجود', 'error');
            return;
        }
        
        // التحقق من وجود موظفين في الفرع
        const branchEmployees = window.employees ? window.employees.filter(emp => 
            emp['الفرع'] === branch.name
        ) : [];
        
        if (branchEmployees.length > 0) {
            window.notifications.show(`لا يمكن حذف الفرع لأنه يحتوي على ${branchEmployees.length} موظف`, 'error');
            return;
        }
        
        if (confirm('هل أنت متأكد من حذف هذا الفرع؟ هذا الإجراء لا يمكن التراجع عنه.')) {
            const index = this.data.branches.findIndex(b => b.id === branchId);
            if (index !== -1) {
                this.data.branches.splice(index, 1);
                this.saveBranches();
                
                this.renderBranchesSection();
                window.notifications.show(`تم حذف الفرع ${branch.name}`, 'success');
            }
        }
    },
    
    // تصدير بيانات الفروع
    exportBranches: function() {
        if (this.data.branches.length === 0) {
            window.notifications.show('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        // إنشاء بيانات للتصدير
        const exportData = this.data.branches.map(branch => ({
            'اسم الفرع': branch.name,
            'النظام': branch.system === 'saudi' ? 'السعودي' : 'المصري',
            'البلد': branch.country === 'SA' ? 'السعودية' : 'مصر',
            'العملة': branch.currency,
            'العنوان': branch.address,
            'مدير الفرع': branch.manager,
            'الهاتف': branch.phone,
            'البريد الإلكتروني': branch.email,
            'الحالة': branch.status === 'active' ? 'نشط' : 'غير نشط',
            'عدد الموظفين': branch.employeesCount
        }));
        
        // إنشاء ملف Excel
        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "الفروع");
        
        // حفظ الملف
        const fileName = `الفروع_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        window.notifications.show('تم تصدير بيانات الفروع بنجاح', 'success');
    },
    
    // إغلاق النوافذ
    closeModal: function() {
        const modals = ['addBranchModal', 'editBranchModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (modal) modal.remove();
        });
        this.data.currentBranch = null;
    }
};