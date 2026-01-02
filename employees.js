/**
 * نظام إدارة الرواتب - موديول إدارة الموظفين
 * الإصدار 3.0.0
 */

window.employeesModule = {
    // =========== بيانات الموديول ===========
    config: {
        tableColumns: [
            { key: 'index', label: '#', width: '50px' },
            { key: 'name', label: 'اسم الموظف', width: '250px' },
            { key: 'idNumber', label: 'رقم الهوية', width: '130px' },
            { key: 'nationality', label: 'الجنسية', width: '100px' },
            { key: 'gender', label: 'الجنس', width: '80px' },
            { key: 'basicSalary', label: 'الراتب الأساسي', width: '120px' },
            { key: 'currency', label: 'العملة', width: '80px' },
            { key: 'branch', label: 'الفرع', width: '150px' },
            { key: 'status', label: 'الحالة', width: '100px' },
            { key: 'actions', label: 'الإجراءات', width: '180px' }
        ],
        nationalities: ['سعودي', 'مصري', 'يمني', 'سوداني', 'سوري', 'أردني', 'فلسطيني', 'لبناني', 'تونسي', 'جزائري', 'مغربي', 'أخرى'],
        genders: ['ذكر', 'أنثى'],
        pageSize: 20,
        currentPage: 1,
        totalPages: 1
    },
    
    state: {
        employees: [],
        filteredEmployees: [],
        searchQuery: '',
        filterBranch: 'all',
        filterStatus: 'all',
        currentEmployee: null,
        isLoading: false
    },
    
    // =========== تهيئة الموديول ===========
    init: async function() {
        try {
            console.log('👥 جاري تهيئة موديول الموظفين...');
            
            // تحميل بيانات الموظفين من قاعدة البيانات
            await this.loadEmployees();
            
            // تهيئة واجهة المستخدم
            this.initializeUI();
            
            // إعداد مستمعي الأحداث
            this.setupEventListeners();
            
            console.log('✅ موديول الموظفين جاهز للاستخدام');
            return true;
        } catch (error) {
            console.error('❌ خطأ في تهيئة موديول الموظفين:', error);
            throw error;
        }
    },
    
    // =========== الحصول على محتوى القسم ===========
    getContent: function() {
        return `
            <div class="module-container" id="employees-module">
                <!-- رأس الصفحة -->
                <div class="module-header">
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h2 class="module-title">
                                <i class="fas fa-users me-2 text-primary"></i>
                                إدارة الموظفين
                            </h2>
                            <p class="text-muted mb-0">إدارة بيانات الموظفين والرواتب الأساسية</p>
                        </div>
                        <div class="d-flex gap-2">
                            <button class="btn btn-primary" onclick="employeesModule.showAddEmployeeModal()">
                                <i class="fas fa-user-plus me-2"></i>إضافة موظف جديد
                            </button>
                            <button class="btn btn-outline-primary" onclick="employeesModule.exportData()">
                                <i class="fas fa-download me-2"></i>تصدير
                            </button>
                            <div class="dropdown">
                                <button class="btn btn-outline-secondary dropdown-toggle" type="button" 
                                        data-bs-toggle="dropdown" aria-expanded="false">
                                    <i class="fas fa-cog"></i>
                                </button>
                                <ul class="dropdown-menu">
                                    <li><a class="dropdown-item" href="#" onclick="employeesModule.importData()">
                                        <i class="fas fa-upload me-2"></i>استيراد من Excel
                                    </a></li>
                                    <li><a class="dropdown-item" href="#" onclick="employeesModule.printReport()">
                                        <i class="fas fa-print me-2"></i>طباعة التقرير
                                    </a></li>
                                    <li><hr class="dropdown-divider"></li>
                                    <li><a class="dropdown-item" href="#" onclick="employeesModule.syncWithDatabase()">
                                        <i class="fas fa-sync me-2"></i>مزامنة قاعدة البيانات
                                    </a></li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    <!-- أشرطة البحث والتصفية -->
                    <div class="row mb-4">
                        <div class="col-md-8">
                            <div class="input-group">
                                <span class="input-group-text">
                                    <i class="fas fa-search"></i>
                                </span>
                                <input type="text" class="form-control" id="employees-search" 
                                       placeholder="ابحث بالاسم أو رقم الهوية..." value="${this.state.searchQuery}">
                                <button class="btn btn-outline-secondary" type="button" onclick="employeesModule.clearSearch()">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <select class="form-select" id="filter-branch">
                                <option value="all">جميع الفروع</option>
                                <option value="Modern IT">Modern IT</option>
                                <option value="Pattern IT">Pattern IT</option>
                                <option value="Experience ICT">Experience ICT</option>
                            </select>
                        </div>
                        <div class="col-md-2">
                            <select class="form-select" id="filter-status">
                                <option value="all">جميع الحالات</option>
                                <option value="active">نشط</option>
                                <option value="inactive">غير نشط</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <!-- محتوى الصفحة -->
                <div class="module-content">
                    <!-- إحصائيات سريعة -->
                    <div class="row mb-4">
                        <div class="col-md-3">
                            <div class="card stat-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 class="text-muted mb-2">إجمالي الموظفين</h6>
                                            <h3 class="mb-0" id="total-employees">0</h3>
                                        </div>
                                        <div class="stat-icon bg-primary">
                                            <i class="fas fa-users"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card stat-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 class="text-muted mb-2">الموظفين النشطين</h6>
                                            <h3 class="mb-0" id="active-employees">0</h3>
                                        </div>
                                        <div class="stat-icon bg-success">
                                            <i class="fas fa-user-check"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card stat-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 class="text-muted mb-2">إجمالي الرواتب</h6>
                                            <h3 class="mb-0" id="total-salary">0 ﷼</h3>
                                        </div>
                                        <div class="stat-icon bg-warning">
                                            <i class="fas fa-money-bill-wave"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card stat-card">
                                <div class="card-body">
                                    <div class="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 class="text-muted mb-2">متوسط الراتب</h6>
                                            <h3 class="mb-0" id="average-salary">0 ﷼</h3>
                                        </div>
                                        <div class="stat-icon bg-info">
                                            <i class="fas fa-chart-line"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- جدول الموظفين -->
                    <div class="card">
                        <div class="card-header">
                            <h5 class="mb-0">
                                <i class="fas fa-list me-2"></i>
                                قائمة الموظفين
                                <span class="badge bg-primary ms-2" id="employees-count">0</span>
                            </h5>
                        </div>
                        <div class="card-body p-0">
                            <div class="table-responsive">
                                <table class="table table-hover table-striped mb-0">
                                    <thead class="table-light">
                                        <tr>
                                            ${this.config.tableColumns.map(col => 
                                                `<th style="width: ${col.width}">${col.label}</th>`
                                            ).join('')}
                                        </tr>
                                    </thead>
                                    <tbody id="employees-table-body">
                                        <!-- يتم تعبئته ديناميكياً -->
                                    </tbody>
                                </table>
                            </div>
                            
                            <!-- حالة عدم وجود بيانات -->
                            <div class="text-center py-5 d-none" id="no-data-message">
                                <i class="fas fa-users-slash fa-3x text-muted mb-3"></i>
                                <h5 class="text-muted">لا توجد بيانات للموظفين</h5>
                                <p class="text-muted">يمكنك إضافة موظفين من خلال زر "إضافة موظف جديد"</p>
                                <button class="btn btn-primary mt-3" onclick="employeesModule.showAddEmployeeModal()">
                                    <i class="fas fa-user-plus me-2"></i>إضافة أول موظف
                                </button>
                            </div>
                            
                            <!-- حالة التحميل -->
                            <div class="text-center py-5 d-none" id="loading-message">
                                <div class="spinner-border text-primary" role="status">
                                    <span class="visually-hidden">جاري التحميل...</span>
                                </div>
                                <p class="text-muted mt-3">جاري تحميل بيانات الموظفين...</p>
                            </div>
                            
                            <!-- الترقيم الصفحي -->
                            <div class="card-footer">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div class="text-muted">
                                        عرض <span id="start-row">0</span>-<span id="end-row">0</span> من 
                                        <span id="total-rows">0</span> موظف
                                    </div>
                                    <div>
                                        <nav aria-label="Page navigation">
                                            <ul class="pagination pagination-sm mb-0" id="pagination-controls">
                                                <!-- يتم تعبئته ديناميكياً -->
                                            </ul>
                                        </nav>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // =========== تهيئة واجهة المستخدم ===========
    afterRender: function() {
        this.initializeUI();
        this.setupEventListeners();
        this.renderTable();
        this.updateStatistics();
    },
    
    initializeUI: function() {
        // لا تحتاج إلى تنفيذ أي شيء إضافي هنا
        // لأن DOM يتم تحميله في afterRender
    },
    
    // =========== تحميل البيانات ===========
    async loadEmployees() {
        try {
            this.showLoading(true);
            
            // تحميل الموظفين من قاعدة البيانات
            this.state.employees = await window.database.getEmployees() || [];
            this.state.filteredEmployees = [...this.state.employees];
            
            console.log(`📊 تم تحميل ${this.state.employees.length} موظف`);
            
            this.showLoading(false);
            return this.state.employees;
        } catch (error) {
            console.error('❌ خطأ في تحميل الموظفين:', error);
            this.showLoading(false);
            App.showError('خطأ في تحميل البيانات', 'تعذر تحميل بيانات الموظفين');
            return [];
        }
    },
    
    // =========== معالجة البحث والتصفية ===========
    setupEventListeners: function() {
        // البحث
        const searchInput = document.getElementById('employees-search');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.state.searchQuery = e.target.value;
                this.applyFilters();
            }, 300));
        }
        
        // تصفية الفرع
        const filterBranch = document.getElementById('filter-branch');
        if (filterBranch) {
            filterBranch.value = this.state.filterBranch;
            filterBranch.addEventListener('change', (e) => {
                this.state.filterBranch = e.target.value;
                this.applyFilters();
            });
        }
        
        // تصفية الحالة
        const filterStatus = document.getElementById('filter-status');
        if (filterStatus) {
            filterStatus.value = this.state.filterStatus;
            filterStatus.addEventListener('change', (e) => {
                this.state.filterStatus = e.target.value;
                this.applyFilters();
            });
        }
    },
    
    applyFilters: function() {
        let filtered = [...this.state.employees];
        
        // تطبيق البحث
        if (this.state.searchQuery) {
            const query = this.state.searchQuery.toLowerCase();
            filtered = filtered.filter(employee => 
                employee.name?.toLowerCase().includes(query) ||
                employee.idNumber?.includes(query) ||
                employee.nationality?.toLowerCase().includes(query)
            );
        }
        
        // تطبيق تصفية الفرع
        if (this.state.filterBranch !== 'all') {
            filtered = filtered.filter(employee => 
                employee.branch === this.state.filterBranch
            );
        }
        
        // تطبيق تصفية الحالة
        if (this.state.filterStatus !== 'all') {
            filtered = filtered.filter(employee => 
                employee.status === this.state.filterStatus
            );
        }
        
        this.state.filteredEmployees = filtered;
        this.renderTable();
        this.updateStatistics();
    },
    
    clearSearch: function() {
        const searchInput = document.getElementById('employees-search');
        if (searchInput) {
            searchInput.value = '';
            this.state.searchQuery = '';
            this.applyFilters();
        }
    },
    
    // =========== عرض الجدول ===========
    renderTable: function() {
        const tbody = document.getElementById('employees-table-body');
        const noDataMessage = document.getElementById('no-data-message');
        const employeesCount = document.getElementById('employees-count');
        
        if (!tbody) return;
        
        // تحديث العدد
        if (employeesCount) {
            employeesCount.textContent = this.state.filteredEmployees.length;
        }
        
        // التحقق من وجود بيانات
        if (this.state.filteredEmployees.length === 0) {
            if (tbody) tbody.innerHTML = '';
            if (noDataMessage) noDataMessage.classList.remove('d-none');
            this.updatePagination();
            return;
        }
        
        if (noDataMessage) noDataMessage.classList.add('d-none');
        
        // تحديث الترقيم الصفحي
        this.updatePagination();
        
        // الحصول على البيانات للصفحة الحالية
        const startIndex = (this.config.currentPage - 1) * this.config.pageSize;
        const endIndex = startIndex + this.config.pageSize;
        const pageData = this.state.filteredEmployees.slice(startIndex, endIndex);
        
        // بناء الصفوف
        let tableHTML = '';
        
        pageData.forEach((employee, index) => {
            const actualIndex = startIndex + index + 1;
            const system = this.getSystemByBranch(employee.branch);
            const systemBadge = this.getSystemBadge(system);
            const statusBadge = this.getStatusBadge(employee.status);
            
            tableHTML += `
                <tr data-employee-id="${employee.id}">
                    <td>${actualIndex}</td>
                    <td>
                        <div class="d-flex align-items-center">
                            <div class="employee-avatar me-2">
                                <i class="fas fa-user-circle text-primary"></i>
                            </div>
                            <div>
                                <strong class="d-block">${employee.name || 'غير محدد'}</strong>
                                <small class="text-muted">${employee.position || 'غير محدد'}</small>
                            </div>
                        </div>
                    </td>
                    <td>${employee.idNumber || '-'}</td>
                    <td>${employee.nationality || '-'}</td>
                    <td>${employee.gender === 'ذكر' ? '♂' : '♀'} ${employee.gender || '-'}</td>
                    <td class="text-end fw-bold">
                        ${Utils.formatNumber(employee.basicSalary || 0)}
                    </td>
                    <td>
                        <span class="badge bg-light text-dark">${employee.currency || 'SAR'}</span>
                    </td>
                    <td>
                        ${employee.branch || '-'}
                        ${systemBadge}
                    </td>
                    <td>${statusBadge}</td>
                    <td>
                        <div class="btn-group btn-group-sm" role="group">
                            <button class="btn btn-outline-info" onclick="employeesModule.viewEmployee('${employee.id}')" 
                                    title="عرض التفاصيل">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-outline-warning" onclick="employeesModule.editEmployee('${employee.id}')" 
                                    title="تعديل">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-outline-danger" onclick="employeesModule.deleteEmployee('${employee.id}')" 
                                    title="حذف">
                                <i class="fas fa-trash"></i>
                            </button>
                            <div class="btn-group btn-group-sm" role="group">
                                <button type="button" class="btn btn-outline-secondary dropdown-toggle" 
                                        data-bs-toggle="dropdown" aria-expanded="false">
                                    <i class="fas fa-ellipsis-v"></i>
                                </button>
                                <ul class="dropdown-menu">
                                    <li><a class="dropdown-item" href="#" onclick="employeesModule.toggleStatus('${employee.id}')">
                                        <i class="fas fa-user-check me-2"></i>
                                        ${employee.status === 'active' ? 'تعطيل' : 'تفعيل'}
                                    </a></li>
                                    <li><a class="dropdown-item" href="#" onclick="employeesModule.calculateSalary('${employee.id}')">
                                        <i class="fas fa-calculator me-2"></i>
                                        حساب الراتب
                                    </a></li>
                                    <li><hr class="dropdown-divider"></li>
                                    <li><a class="dropdown-item" href="#" onclick="employeesModule.sendSalaryDetails('${employee.id}')">
                                        <i class="fas fa-paper-plane me-2"></i>
                                        إرسال تفاصيل الراتب
                                    </a></li>
                                </ul>
                            </div>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        tbody.innerHTML = tableHTML;
        
        // تحديث أرقام الصفوف
        this.updateRowNumbers();
    },
    
    updatePagination: function() {
        const totalRows = this.state.filteredEmployees.length;
        this.config.totalPages = Math.ceil(totalRows / this.config.pageSize);
        
        const paginationControls = document.getElementById('pagination-controls');
        const startRow = document.getElementById('start-row');
        const endRow = document.getElementById('end-row');
        const totalRowsSpan = document.getElementById('total-rows');
        
        if (totalRowsSpan) {
            totalRowsSpan.textContent = totalRows;
        }
        
        if (startRow && endRow) {
            const startIndex = (this.config.currentPage - 1) * this.config.pageSize + 1;
            const endIndex = Math.min(startIndex + this.config.pageSize - 1, totalRows);
            startRow.textContent = totalRows > 0 ? startIndex : 0;
            endRow.textContent = totalRows > 0 ? endIndex : 0;
        }
        
        if (paginationControls) {
            if (this.config.totalPages <= 1) {
                paginationControls.innerHTML = '';
                return;
            }
            
            let paginationHTML = '';
            
            // زر السابق
            paginationHTML += `
                <li class="page-item ${this.config.currentPage === 1 ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="employeesModule.changePage(${this.config.currentPage - 1})">
                        <i class="fas fa-chevron-right"></i>
                    </a>
                </li>
            `;
            
            // أرقام الصفحات
            const maxVisiblePages = 5;
            let startPage = Math.max(1, this.config.currentPage - Math.floor(maxVisiblePages / 2));
            let endPage = Math.min(this.config.totalPages, startPage + maxVisiblePages - 1);
            
            if (endPage - startPage + 1 < maxVisiblePages) {
                startPage = Math.max(1, endPage - maxVisiblePages + 1);
            }
            
            for (let i = startPage; i <= endPage; i++) {
                paginationHTML += `
                    <li class="page-item ${i === this.config.currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" onclick="employeesModule.changePage(${i})">${i}</a>
                    </li>
                `;
            }
            
            // زر التالي
            paginationHTML += `
                <li class="page-item ${this.config.currentPage === this.config.totalPages ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="employeesModule.changePage(${this.config.currentPage + 1})">
                        <i class="fas fa-chevron-left"></i>
                    </a>
                </li>
            `;
            
            paginationControls.innerHTML = paginationHTML;
        }
    },
    
    changePage: function(pageNumber) {
        if (pageNumber < 1 || pageNumber > this.config.totalPages) return;
        
        this.config.currentPage = pageNumber;
        this.renderTable();
    },
    
    updateRowNumbers: function() {
        // يتم تحديثها في renderTable
    },
    
    // =========== تحديث الإحصائيات ===========
    updateStatistics: function() {
        const totalEmployees = this.state.filteredEmployees.length;
        const activeEmployees = this.state.filteredEmployees.filter(emp => emp.status === 'active').length;
        
        // حساب إجمالي ومتوسط الرواتب
        let totalSalary = 0;
        let activeSalarySum = 0;
        let activeCount = 0;
        
        this.state.filteredEmployees.forEach(employee => {
            if (employee.basicSalary) {
                totalSalary += employee.basicSalary;
                if (employee.status === 'active') {
                    activeSalarySum += employee.basicSalary;
                    activeCount++;
                }
            }
        });
        
        const averageSalary = activeCount > 0 ? activeSalarySum / activeCount : 0;
        
        // تحديث العناصر
        const totalEmployeesEl = document.getElementById('total-employees');
        const activeEmployeesEl = document.getElementById('active-employees');
        const totalSalaryEl = document.getElementById('total-salary');
        const averageSalaryEl = document.getElementById('average-salary');
        
        if (totalEmployeesEl) totalEmployeesEl.textContent = totalEmployees;
        if (activeEmployeesEl) activeEmployeesEl.textContent = activeEmployees;
        if (totalSalaryEl) totalSalaryEl.textContent = Utils.formatCurrency(totalSalary, 'SAR');
        if (averageSalaryEl) averageSalaryEl.textContent = Utils.formatCurrency(averageSalary, 'SAR');
    },
    
    // =========== عرض الموظف ===========
    viewEmployee: async function(employeeId) {
        try {
            const employee = this.state.employees.find(emp => emp.id === employeeId);
            if (!employee) {
                App.showNotification('الموظف غير موجود', 'error');
                return;
            }
            
            this.state.currentEmployee = employee;
            this.showEmployeeModal('view');
        } catch (error) {
            console.error('❌ خطأ في عرض الموظف:', error);
            App.showError('خطأ في النظام', 'تعذر عرض بيانات الموظف');
        }
    },
    
    // =========== إضافة موظف ===========
    showAddEmployeeModal: function() {
        this.state.currentEmployee = null;
        this.showEmployeeModal('add');
    },
    
    // =========== تعديل موظف ===========
    editEmployee: async function(employeeId) {
        try {
            const employee = this.state.employees.find(emp => emp.id === employeeId);
            if (!employee) {
                App.showNotification('الموظف غير موجود', 'error');
                return;
            }
            
            this.state.currentEmployee = employee;
            this.showEmployeeModal('edit');
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات الموظف:', error);
            App.showError('خطأ في النظام', 'تعذر تحميل بيانات الموظف');
        }
    },
    
    // =========== عرض نافذة الموظف ===========
    showEmployeeModal: function(mode = 'view') {
        const employee = this.state.currentEmployee;
        const isEdit = mode === 'edit';
        const isAdd = mode === 'add';
        const isView = mode === 'view';
        
        const modalTitle = isAdd ? 'إضافة موظف جديد' : 
                          isEdit ? 'تعديل بيانات الموظف' : 'تفاصيل الموظف';
        
        const modalIcon = isAdd ? 'fa-user-plus' : 
                         isEdit ? 'fa-edit' : 'fa-eye';
        
        const modalColor = isAdd ? 'primary' : 
                          isEdit ? 'warning' : 'info';
        
        let modalHTML = `
            <div class="modal fade" id="employeeModal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-${modalColor} text-white">
                            <h5 class="modal-title">
                                <i class="fas ${modalIcon} me-2"></i>
                                ${modalTitle}
                            </h5>
                            <button type="button" class="btn-close btn-close-white" 
                                    data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="employeeForm" ${isView ? 'onsubmit="return false;"' : ''}>
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">اسم الموظف <span class="text-danger">*</span></label>
                                            <input type="text" class="form-control" name="name" 
                                                   value="${employee?.name || ''}" 
                                                   ${isView ? 'readonly' : ''} required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">رقم الهوية <span class="text-danger">*</span></label>
                                            <input type="text" class="form-control" name="idNumber" 
                                                   value="${employee?.idNumber || ''}" 
                                                   ${isView ? 'readonly' : ''} required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">الجنسية <span class="text-danger">*</span></label>
                                            ${isView ? 
                                                `<input type="text" class="form-control" value="${employee?.nationality || ''}" readonly>` :
                                                `<select class="form-select" name="nationality" required>
                                                    <option value="">اختر الجنسية</option>
                                                    ${this.config.nationalities.map(nat => 
                                                        `<option value="${nat}" ${employee?.nationality === nat ? 'selected' : ''}>${nat}</option>`
                                                    ).join('')}
                                                </select>`
                                            }
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">الجنس</label>
                                            ${isView ? 
                                                `<input type="text" class="form-control" value="${employee?.gender || ''}" readonly>` :
                                                `<select class="form-select" name="gender">
                                                    <option value="">اختر الجنس</option>
                                                    ${this.config.genders.map(gender => 
                                                        `<option value="${gender}" ${employee?.gender === gender ? 'selected' : ''}>${gender}</option>`
                                                    ).join('')}
                                                </select>`
                                            }
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">تاريخ الميلاد</label>
                                            <input type="date" class="form-control" name="birthDate" 
                                                   value="${employee?.birthDate || ''}" 
                                                   ${isView ? 'readonly' : ''}>
                                        </div>
                                    </div>
                                    
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الفرع <span class="text-danger">*</span></label>
                                            ${isView ? 
                                                `<input type="text" class="form-control" value="${employee?.branch || ''}" readonly>` :
                                                `<select class="form-select" name="branch" required 
                                                        onchange="employeesModule.updateBranchInfo(this)">
                                                    <option value="">اختر الفرع</option>
                                                    ${APP_CONFIG.systems.saudi.branches.map(branch => 
                                                        `<option value="${branch}" ${employee?.branch === branch ? 'selected' : ''}>
                                                            ${branch} (السعودية)
                                                        </option>`
                                                    ).join('')}
                                                    ${APP_CONFIG.systems.egypt.branches.map(branch => 
                                                        `<option value="${branch}" ${employee?.branch === branch ? 'selected' : ''}>
                                                            ${branch} (مصر)
                                                        </option>`
                                                    ).join('')}
                                                </select>`
                                            }
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">نظام العمل</label>
                                            <input type="text" class="form-control" id="systemDisplay" 
                                                   value="${this.getSystemName(employee?.branch)}" readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">العملة</label>
                                            <input type="text" class="form-control" id="currencyDisplay" 
                                                   value="${employee?.currency || 'SAR'}" readonly>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">نوع العقد <span class="text-danger">*</span></label>
                                            ${isView ? 
                                                `<input type="text" class="form-control" value="${this.getContractName(employee?.contractType)}" readonly>` :
                                                `<select class="form-select" name="contractType" required>
                                                    <option value="">اختر نوع العقد</option>
                                                    ${APP_CONFIG.contractTypes.map(contract => 
                                                        `<option value="${contract.id}" ${employee?.contractType === contract.id ? 'selected' : ''}>
                                                            ${contract.name}
                                                        </option>`
                                                    ).join('')}
                                                </select>`
                                            }
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">تاريخ الالتحاق</label>
                                            <input type="date" class="form-control" name="joinDate" 
                                                   value="${employee?.joinDate || new Date().toISOString().split('T')[0]}" 
                                                   ${isView ? 'readonly' : ''}>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الراتب الأساسي <span class="text-danger">*</span></label>
                                            <div class="input-group">
                                                <input type="number" class="form-control" name="basicSalary" 
                                                       step="0.01" min="0" value="${employee?.basicSalary || 0}" 
                                                       ${isView ? 'readonly' : ''} required>
                                                <span class="input-group-text" id="salaryCurrency">${employee?.currency || 'SAR'}</span>
                                            </div>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">بدل السكن</label>
                                            <div class="input-group">
                                                <input type="number" class="form-control" name="housingAllowance" 
                                                       step="0.01" min="0" value="${employee?.housingAllowance || 0}" 
                                                       ${isView ? 'readonly' : ''}>
                                                <span class="input-group-text">${employee?.currency || 'SAR'}</span>
                                            </div>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">بدلات أخرى</label>
                                            <div class="input-group">
                                                <input type="number" class="form-control" name="otherAllowances" 
                                                       step="0.01" min="0" value="${employee?.otherAllowances || 0}" 
                                                       ${isView ? 'readonly' : ''}>
                                                <span class="input-group-text">${employee?.currency || 'SAR'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">نوع الراتب <span class="text-danger">*</span></label>
                                            ${isView ? 
                                                `<input type="text" class="form-control" value="${this.getSalaryTypeName(employee?.salaryType)}" readonly>` :
                                                `<select class="form-select" name="salaryType" required>
                                                    <option value="">اختر نوع الراتب</option>
                                                    ${APP_CONFIG.salaryTypes.map(type => 
                                                        `<option value="${type.id}" ${employee?.salaryType === type.id ? 'selected' : ''}>
                                                            ${type.name}
                                                        </option>`
                                                    ).join('')}
                                                </select>`
                                            }
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">المستوى الوظيفي</label>
                                            <input type="text" class="form-control" name="position" 
                                                   value="${employee?.position || ''}" 
                                                   ${isView ? 'readonly' : ''}>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">البريد الإلكتروني</label>
                                            <input type="email" class="form-control" name="email" 
                                                   value="${employee?.email || ''}" 
                                                   ${isView ? 'readonly' : ''}>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">رقم الهاتف</label>
                                            <input type="tel" class="form-control" name="phone" 
                                                   value="${employee?.phone || ''}" 
                                                   ${isView ? 'readonly' : ''}>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">حالة الموظف</label>
                                            ${isView ? 
                                                `<input type="text" class="form-control" value="${employee?.status === 'active' ? 'نشط' : 'غير نشط'}" readonly>` :
                                                `<select class="form-select" name="status">
                                                    <option value="active" ${employee?.status === 'active' ? 'selected' : ''}>نشط</option>
                                                    <option value="inactive" ${employee?.status !== 'active' ? 'selected' : ''}>غير نشط</option>
                                                </select>`
                                            }
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">ملاحظات</label>
                                            <textarea class="form-control" name="notes" rows="2" 
                                                      ${isView ? 'readonly' : ''}>${employee?.notes || ''}</textarea>
                                        </div>
                                    </div>
                                </div>
                                
                                ${isView ? `
                                    <div class="alert alert-info">
                                        <i class="fas fa-info-circle me-2"></i>
                                        للقيام بأي تعديلات، يرجى استخدام زر "تعديل"
                                    </div>
                                ` : `
                                    <div class="alert alert-warning">
                                        <i class="fas fa-exclamation-triangle me-2"></i>
                                        الحقول المميزة بـ <span class="text-danger">*</span> إلزامية
                                    </div>
                                `}
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                ${isView ? 'إغلاق' : 'إلغاء'}
                            </button>
                            ${!isView ? `
                                <button type="button" class="btn btn-${isAdd ? 'primary' : 'warning'}" 
                                        onclick="employeesModule.saveEmployee()">
                                    <i class="fas fa-save me-2"></i>
                                    ${isAdd ? 'حفظ الموظف' : 'حفظ التعديلات'}
                                </button>
                            ` : `
                                <button type="button" class="btn btn-warning" 
                                        onclick="employeesModule.editEmployee('${employee?.id}')">
                                    <i class="fas fa-edit me-2"></i>
                                    تعديل البيانات
                                </button>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // إضافة المودال إلى DOM
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // عرض المودال
        const modal = new bootstrap.Modal(document.getElementById('employeeModal'));
        modal.show();
        
        // إضافة مستمع حدث لإزالة المودال عند الإخفاء
        modal._element.addEventListener('hidden.bs.modal', () => {
            document.getElementById('employeeModal').remove();
        });
        
        // تحديث معلومات الفرع إذا كان في وضع الإضافة أو التعديل
        if (!isView && employee?.branch) {
            setTimeout(() => {
                this.updateBranchInfo(document.querySelector('select[name="branch"]'));
            }, 100);
        }
    },
    
    // =========== تحديث معلومات الفرع ===========
    updateBranchInfo: function(selectElement) {
        const branch = selectElement.value;
        const systemDisplay = document.getElementById('systemDisplay');
        const currencyDisplay = document.getElementById('currencyDisplay');
        const salaryCurrency = document.getElementById('salaryCurrency');
        
        let system = '';
        let currency = 'SAR';
        
        if (branch) {
            const systemConfig = CONFIG.getSystemByBranch(branch);
            system = systemConfig?.name || 'غير محدد';
            currency = systemConfig?.currency || 'SAR';
        }
        
        if (systemDisplay) systemDisplay.value = system;
        if (currencyDisplay) currencyDisplay.value = currency;
        if (salaryCurrency) salaryCurrency.textContent = currency;
    },
    
    // =========== حفظ الموظف ===========
    async saveEmployee() {
        try {
            const form = document.getElementById('employeeForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            const formData = new FormData(form);
            const employeeData = {};
            
            // جمع البيانات من النموذج
            for (const [key, value] of formData.entries()) {
                if (value !== '') {
                    // تحويل القيم الرقمية
                    if (['basicSalary', 'housingAllowance', 'otherAllowances'].includes(key)) {
                        employeeData[key] = parseFloat(value) || 0;
                    } else if (['birthDate', 'joinDate'].includes(key) && value) {
                        employeeData[key] = value;
                    } else {
                        employeeData[key] = value;
                    }
                }
            }
            
            // الحصول على معلومات النظام من الفرع
            const branch = employeeData.branch;
            const systemConfig = CONFIG.getSystemByBranch(branch);
            
            employeeData.system = systemConfig?.id || 'saudi';
            employeeData.currency = systemConfig?.currency || 'SAR';
            employeeData.country = systemConfig?.country || 'SA';
            
            // حساب إجمالي الراتب
            employeeData.totalSalary = (employeeData.basicSalary || 0) + 
                                     (employeeData.housingAllowance || 0) + 
                                     (employeeData.otherAllowances || 0);
            
            // حساب الأجر الخاضع للتأمين
            employeeData.insurableSalary = this.calculateInsurableSalary(employeeData);
            
            // حساب التاريخ الحالي
            employeeData.updatedAt = new Date().toISOString();
            
            let isNew = false;
            let employeeId;
            
            if (this.state.currentEmployee) {
                // تحديث موظف موجود
                employeeId = this.state.currentEmployee.id;
                employeeData.id = employeeId;
                employeeData.createdAt = this.state.currentEmployee.createdAt || new Date().toISOString();
                
                await window.database.saveEmployee(employeeData);
                App.showNotification('تم تحديث بيانات الموظف بنجاح', 'success');
            } else {
                // إضافة موظف جديد
                isNew = true;
                employeeData.id = Utils.generateId('EMP_');
                employeeData.createdAt = new Date().toISOString();
                employeeData.status = employeeData.status || 'active';
                
                employeeId = await window.database.saveEmployee(employeeData);
                App.showNotification('تم إضافة الموظف بنجاح', 'success');
            }
            
            // تحديث القائمة المحلية
            await this.loadEmployees();
            this.applyFilters();
            
            // إغلاق المودال
            bootstrap.Modal.getInstance(document.getElementById('employeeModal')).hide();
            
        } catch (error) {
            console.error('❌ خطأ في حفظ الموظف:', error);
            App.showError('خطأ في النظام', 'تعذر حفظ بيانات الموظف');
        }
    },
    
    // =========== حذف الموظف ===========
    async deleteEmployee(employeeId) {
        try {
            App.showConfirm(
                'تأكيد الحذف',
                'هل أنت متأكد من حذف هذا الموظف؟ هذا الإجراء لا يمكن التراجع عنه.',
                async () => {
                    const employee = this.state.employees.find(emp => emp.id === employeeId);
                    if (!employee) {
                        App.showNotification('الموظف غير موجود', 'error');
                        return;
                    }
                    
                    // يمكنك إما حذف الموظف نهائياً أو تعطيله
                    // هنا سأقوم بتعطيله بدلاً من الحذف
                    employee.status = 'inactive';
                    employee.updatedAt = new Date().toISOString();
                    
                    await window.database.saveEmployee(employee);
                    await this.loadEmployees();
                    this.applyFilters();
                    
                    App.showNotification('تم تعطيل الموظف بنجاح', 'success');
                }
            );
        } catch (error) {
            console.error('❌ خطأ في حذف الموظف:', error);
            App.showError('خطأ في النظام', 'تعذر حذف الموظف');
        }
    },
    
    // =========== تبديل حالة الموظف ===========
    async toggleStatus(employeeId) {
        try {
            const employee = this.state.employees.find(emp => emp.id === employeeId);
            if (!employee) {
                App.showNotification('الموظف غير موجود', 'error');
                return;
            }
            
            const newStatus = employee.status === 'active' ? 'inactive' : 'active';
            const statusText = newStatus === 'active' ? 'تفعيل' : 'تعطيل';
            
            App.showConfirm(
                'تأكيد تغيير الحالة',
                `هل أنت متأكد من ${statusText} الموظف "${employee.name}"؟`,
                async () => {
                    employee.status = newStatus;
                    employee.updatedAt = new Date().toISOString();
                    
                    await window.database.saveEmployee(employee);
                    await this.loadEmployees();
                    this.applyFilters();
                    
                    App.showNotification(`تم ${statusText} الموظف بنجاح`, 'success');
                }
            );
        } catch (error) {
            console.error('❌ خطأ في تغيير حالة الموظف:', error);
            App.showError('خطأ في النظام', 'تعذر تغيير حالة الموظف');
        }
    },
    
    // =========== وظائف مساعدة ===========
    calculateInsurableSalary: function(employeeData) {
        const system = employeeData.system;
        const basicSalary = employeeData.basicSalary || 0;
        const housingAllowance = employeeData.housingAllowance || 0;
        
        if (system === 'egypt') {
            // النظام المصري: حد أدنى 3500، حد أقصى 14500
            const insurable = basicSalary;
            return Math.min(Math.max(insurable, 3500), 14500);
        } else {
            // النظام السعودي: حد أقصى 45000 (الراتب الأساسي + السكن)
            const insurable = basicSalary + housingAllowance;
            return Math.min(insurable, 45000);
        }
    },
    
    getSystemByBranch: function(branch) {
        if (!branch) return 'unknown';
        
        if (APP_CONFIG.systems.saudi.branches.includes(branch)) {
            return 'saudi';
        } else if (APP_CONFIG.systems.egypt.branches.includes(branch)) {
            return 'egypt';
        }
        
        return 'unknown';
    },
    
    getSystemName: function(branch) {
        const system = this.getSystemByBranch(branch);
        return APP_CONFIG.systems[system]?.name || 'غير محدد';
    },
    
    getSystemBadge: function(system) {
        if (system === 'saudi') {
            return '<span class="badge bg-warning text-dark ms-1">السعودي</span>';
        } else if (system === 'egypt') {
            return '<span class="badge bg-info text-dark ms-1">المصري</span>';
        }
        return '';
    },
    
    getStatusBadge: function(status) {
        if (status === 'active') {
            return '<span class="badge bg-success">نشط</span>';
        } else {
            return '<span class="badge bg-secondary">غير نشط</span>';
        }
    },
    
    getContractName: function(contractType) {
        if (!contractType) return 'غير محدد';
        const contract = APP_CONFIG.contractTypes.find(c => c.id === contractType);
        return contract?.name || contractType;
    },
    
    getSalaryTypeName: function(salaryType) {
        if (!salaryType) return 'غير محدد';
        const type = APP_CONFIG.salaryTypes.find(s => s.id === salaryType);
        return type?.name || salaryType;
    },
    
    showLoading: function(show) {
        const loadingMessage = document.getElementById('loading-message');
        const noDataMessage = document.getElementById('no-data-message');
        const tbody = document.getElementById('employees-table-body');
        
        if (loadingMessage) {
            loadingMessage.classList.toggle('d-none', !show);
        }
        
        if (tbody) {
            tbody.innerHTML = '';
        }
        
        if (noDataMessage && show) {
            noDataMessage.classList.add('d-none');
        }
        
        this.state.isLoading = show;
    },
    
    // =========== وظائف إضافية ===========
    async syncWithDatabase() {
        try {
            App.showLoading('جاري مزامنة البيانات...');
            
            // إعادة تحميل البيانات من قاعدة البيانات
            await this.loadEmployees();
            this.applyFilters();
            
            App.hideLoading();
            App.showNotification('تمت مزامنة البيانات بنجاح', 'success');
        } catch (error) {
            console.error('❌ خطأ في المزامنة:', error);
            App.hideLoading();
            App.showError('خطأ في النظام', 'تعذر مزامنة البيانات');
        }
    },
    
    async exportData() {
        try {
            if (this.state.filteredEmployees.length === 0) {
                App.showNotification('لا توجد بيانات للتصدير', 'warning');
                return;
            }
            
            App.showLoading('جاري تحضير البيانات للتصدير...');
            
            // تحضير البيانات للتصدير
            const exportData = this.state.filteredEmployees.map(emp => ({
                'اسم الموظف': emp.name,
                'رقم الهوية': emp.idNumber,
                'الجنسية': emp.nationality,
                'الجنس': emp.gender,
                'الراتب الأساسي': emp.basicSalary,
                'بدل السكن': emp.housingAllowance,
                'بدلات أخرى': emp.otherAllowances,
                'إجمالي الراتب': emp.totalSalary,
                'الأجر الخاضع للتأمين': emp.insurableSalary,
                'العملة': emp.currency,
                'الفرع': emp.branch,
                'نظام العمل': this.getSystemName(emp.branch),
                'نوع العقد': this.getContractName(emp.contractType),
                'نوع الراتب': this.getSalaryTypeName(emp.salaryType),
                'المستوى الوظيفي': emp.position,
                'البريد الإلكتروني': emp.email,
                'رقم الهاتف': emp.phone,
                'حالة الموظف': emp.status === 'active' ? 'نشط' : 'غير نشط',
                'تاريخ الالتحاق': emp.joinDate,
                'تاريخ الميلاد': emp.birthDate
            }));
            
            // إنشاء ملف Excel
            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "الموظفين");
            
            // حفظ الملف
            const fileName = `الموظفين_${new Date().toISOString().split('T')[0]}.xlsx`;
            XLSX.writeFile(wb, fileName);
            
            App.hideLoading();
            App.showNotification('تم تصدير البيانات بنجاح', 'success');
        } catch (error) {
            console.error('❌ خطأ في التصدير:', error);
            App.hideLoading();
            App.showError('خطأ في النظام', 'تعذر تصدير البيانات');
        }
    },
    
    async importData() {
        try {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.xlsx,.xls,.csv';
            
            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                
                App.showLoading('جاري استيراد البيانات...');
                
                try {
                    const data = await Utils.readExcelFile(file);
                    
                    if (!data || data.length === 0) {
                        throw new Error('الملف لا يحتوي على بيانات');
                    }
                    
                    App.showConfirm(
                        'تأكيد الاستيراد',
                        `تم العثور على ${data.length} سجل. هل تريد استيرادها؟`,
                        async () => {
                            const importedEmployees = data.map((item, index) => {
                                const employee = {
                                    id: Utils.generateId('IMP_'),
                                    name: item['اسم الموظف'] || `مستورد ${index + 1}`,
                                    idNumber: item['رقم الهوية'] || `IMP_${Date.now()}_${index}`,
                                    nationality: item['الجنسية'] || 'غير محدد',
                                    gender: item['الجنس'] || 'ذكر',
                                    basicSalary: parseFloat(item['الراتب الأساسي']) || 0,
                                    housingAllowance: parseFloat(item['بدل السكن']) || 0,
                                    otherAllowances: parseFloat(item['بدلات أخرى']) || 0,
                                    branch: item['الفرع'] || 'Modern IT',
                                    contractType: 'full_office',
                                    salaryType: 'gross',
                                    position: item['المستوى الوظيفي'] || '',
                                    email: item['البريد الإلكتروني'] || '',
                                    phone: item['رقم الهاتف'] || '',
                                    status: 'active',
                                    joinDate: item['تاريخ الالتحاق'] || new Date().toISOString().split('T')[0],
                                    birthDate: item['تاريخ الميلاد'] || '',
                                    notes: 'مستورد من ملف Excel',
                                    createdAt: new Date().toISOString(),
                                    updatedAt: new Date().toISOString()
                                };
                                
                                // تحديد النظام والعملة من الفرع
                                const branch = employee.branch;
                                const systemConfig = CONFIG.getSystemByBranch(branch);
                                
                                employee.system = systemConfig?.id || 'saudi';
                                employee.currency = systemConfig?.currency || 'SAR';
                                employee.country = systemConfig?.country || 'SA';
                                
                                // حساب القيم المشتقة
                                employee.totalSalary = employee.basicSalary + 
                                                     employee.housingAllowance + 
                                                     employee.otherAllowances;
                                
                                employee.insurableSalary = this.calculateInsurableSalary(employee);
                                
                                return employee;
                            });
                            
                            // حفظ الموظفين المستوردين
                            for (const employee of importedEmployees) {
                                await window.database.saveEmployee(employee);
                            }
                            
                            // تحديث القائمة
                            await this.loadEmployees();
                            this.applyFilters();
                            
                            App.hideLoading();
                            App.showNotification(`تم استيراد ${importedEmployees.length} موظف بنجاح`, 'success');
                        },
                        () => {
                            App.hideLoading();
                        }
                    );
                } catch (error) {
                    console.error('❌ خطأ في استيراد البيانات:', error);
                    App.hideLoading();
                    App.showError('خطأ في الاستيراد', error.message);
                }
            };
            
            input.click();
        } catch (error) {
            console.error('❌ خطأ في استيراد البيانات:', error);
            App.showError('خطأ في النظام', 'تعذر استيراد البيانات');
        }
    },
    
    async printReport() {
        try {
            if (this.state.filteredEmployees.length === 0) {
                App.showNotification('لا توجد بيانات للطباعة', 'warning');
                return;
            }
            
            // تحضير البيانات للطباعة
            const printData = this.state.filteredEmployees.map(emp => ({
                name: emp.name,
                idNumber: emp.idNumber,
                nationality: emp.nationality,
                basicSalary: Utils.formatCurrency(emp.basicSalary, emp.currency),
                branch: emp.branch,
                status: emp.status === 'active' ? 'نشط' : 'غير نشط'
            }));
            
            // إنشاء نافذة طباعة
            const printWindow = window.open('', '_blank');
            printWindow.document.write(`
                <!DOCTYPE html>
                <html dir="rtl" lang="ar">
                <head>
                    <meta charset="UTF-8">
                    <title>تقرير الموظفين</title>
                    <style>
                        body { font-family: 'Cairo', sans-serif; padding: 20px; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .header h2 { color: #2c3e50; }
                        .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                        .table th { background-color: #f8f9fa; font-weight: bold; }
                        .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
                        @media print {
                            body { padding: 0; }
                            .no-print { display: none; }
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h2>تقرير الموظفين</h2>
                        <p>شركة نمط لتقنية المعلومات</p>
                        <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}</p>
                        <p>عدد الموظفين: ${this.state.filteredEmployees.length}</p>
                    </div>
                    
                    <table class="table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>اسم الموظف</th>
                                <th>رقم الهوية</th>
                                <th>الجنسية</th>
                                <th>الراتب الأساسي</th>
                                <th>الفرع</th>
                                <th>الحالة</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${printData.map((emp, index) => `
                                <tr>
                                    <td>${index + 1}</td>
                                    <td>${emp.name}</td>
                                    <td>${emp.idNumber}</td>
                                    <td>${emp.nationality}</td>
                                    <td>${emp.basicSalary}</td>
                                    <td>${emp.branch}</td>
                                    <td>${emp.status}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    
                    <div class="footer">
                        <p>تم إنشاء التقرير بواسطة نظام إدارة الرواتب</p>
                        <p>الإصدار ${APP_CONFIG.version}</p>
                    </div>
                    
                    <div class="no-print" style="margin-top: 20px; text-align: center;">
                        <button onclick="window.print()" style="padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer;">
                            طباعة التقرير
                        </button>
                        <button onclick="window.close()" style="padding: 10px 20px; background: #6c757d; color: white; border: none; cursor: pointer; margin-right: 10px;">
                            إغلاق
                        </button>
                    </div>
                </body>
                </html>
            `);
            
            printWindow.document.close();
            
        } catch (error) {
            console.error('❌ خطأ في إنشاء التقرير:', error);
            App.showError('خطأ في النظام', 'تعذر إنشاء التقرير');
        }
    },
    
    async calculateSalary(employeeId) {
        try {
            const employee = this.state.employees.find(emp => emp.id === employeeId);
            if (!employee) {
                App.showNotification('الموظف غير موجود', 'error');
                return;
            }
        
            // تحميل موديول الرواتب إذا كان متاحاً
            if (window.payrollModule) {
                window.payrollModule.calculateEmployeeSalary(employee);
            } else {
                App.showNotification('موديول الرواتب غير متاح حالياً', 'warning');
            }
        } catch (error) {
            console.error('❌ خطأ في حساب الراتب:', error);
            App.showError('خطأ في النظام', 'تعذر حساب الراتب');
        }
    },
    
    async sendSalaryDetails(employeeId) {
        try {
            const employee = this.state.employees.find(emp => emp.id === employeeId);
            if (!employee) {
                App.showNotification('الموظف غير موجود', 'error');
                return;
            }
            
            // هنا سيتم تنفيذ إرسال تفاصيل الراتب
            // (سيتم تنفيذها في موديول الإرسال)
            App.showNotification('سيتم تنفيذ هذه الميزة في موديول إرسال الرواتب', 'info');
        } catch (error) {
            console.error('❌ خطأ في إرسال تفاصيل الراتب:', error);
            App.showError('خطأ في النظام', 'تعذر إرسال تفاصيل الراتب');
        }
    }
};

// تسجيل الموديول
if (window.AppState) {
    window.AppState.modules.employees = window.employeesModule;
    console.log('✅ تم تسجيل موديول الموظفين');
}