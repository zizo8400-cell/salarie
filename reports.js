// modules/reports.js - التقارير والإحصائيات
window.reportsModule = {
    // بيانات الموديول
    data: {
        reports: [],
        reportTypes: [
            { id: 'payroll_summary', name: 'ملخص الرواتب', icon: 'fa-file-invoice-dollar' },
            { id: 'employee_details', name: 'تفاصيل الموظفين', icon: 'fa-user-tie' },
            { id: 'branch_analysis', name: 'تحليل الفروع', icon: 'fa-chart-pie' },
            { id: 'monthly_comparison', name: 'مقارنة شهرية', icon: 'fa-chart-line' },
            { id: 'tax_report', name: 'تقرير الضرائب', icon: 'fa-percentage' },
            { id: 'insurance_report', name: 'تقرير التأمينات', icon: 'fa-shield-alt' }
        ]
    },
    
    // تهيئة الموديول
    init: function() {
        this.loadReports();
        this.renderReportsSection();
    },
    
    // الحصول على محتوى القسم
    getContent: function() {
        return `
            <div class="reports-section">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2><i class="fas fa-chart-bar"></i> التقارير والإحصائيات</h2>
                    <div class="d-flex gap-2">
                        <button class="btn btn-primary" onclick="window.reportsModule.generateReport()">
                            <i class="fas fa-plus"></i> إنشاء تقرير
                        </button>
                        <button class="btn btn-success" onclick="window.reportsModule.exportAllReports()">
                            <i class="fas fa-download"></i> تصدير الكل
                        </button>
                    </div>
                </div>
                
                <div class="row mb-4">
                    <div class="col-md-3">
                        <div class="card text-center">
                            <div class="card-body">
                                <i class="fas fa-users fa-3x text-primary mb-3"></i>
                                <h3 id="total-employees-count">0</h3>
                                <p class="text-muted">إجمالي الموظفين</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-3">
                        <div class="card text-center">
                            <div class="card-body">
                                <i class="fas fa-money-bill-wave fa-3x text-success mb-3"></i>
                                <h3 id="total-monthly-salary">0</h3>
                                <p class="text-muted">إجمالي الرواتب الشهرية</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-3">
                        <div class="card text-center">
                            <div class="card-body">
                                <i class="fas fa-building fa-3x text-warning mb-3"></i>
                                <h3 id="total-branches-count">0</h3>
                                <p class="text-muted">عدد الفروع</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-3">
                        <div class="card text-center">
                            <div class="card-body">
                                <i class="fas fa-calculator fa-3x text-info mb-3"></i>
                                <h3 id="average-salary-report">0</h3>
                                <p class="text-muted">متوسط الراتب</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="row mb-4">
                    <div class="col-md-8">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-chart-line"></i> التوزيع الجغرافي للموظفين</h5>
                            </div>
                            <div class="p-3">
                                <canvas id="employeesByBranchChart"></canvas>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-4">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-chart-pie"></i> توزيع الرواتب</h5>
                            </div>
                            <div class="p-3">
                                <canvas id="salaryDistributionChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="data-table">
                    <div class="table-header">
                        <h5 class="mb-0"><i class="fas fa-file-alt"></i> التقارير المحفوظة</h5>
                    </div>
                    <div class="p-3">
                        <div id="saved-reports-list">
                            <!-- يتم تعبئته بالتقارير -->
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // تحميل التقارير
    loadReports: function() {
        const savedReports = localStorage.getItem('salary_reports');
        if (savedReports) {
            this.data.reports = JSON.parse(savedReports);
        }
    },
    
    // حفظ التقارير
    saveReports: function() {
        localStorage.setItem('salary_reports', JSON.stringify(this.data.reports));
    },
    
    // عرض قسم التقارير
    renderReportsSection: function() {
        this.updateStatistics();
        this.renderCharts();
        this.renderSavedReports();
    },
    
    // تحديث الإحصائيات
    updateStatistics: function() {
        // حساب الإحصائيات
        const totalEmployees = window.employees ? window.employees.length : 0;
        const totalBranches = window.branchesModule?.data.branches.length || 3;
        
        let totalMonthlySalary = 0;
        let averageSalary = 0;
        
        if (window.employees && window.employees.length > 0) {
            window.employees.forEach(employee => {
                if (employee['حالة الموظف'] === 'active') {
                    const basic = parseFloat(employee['الأجر الأساسي']) || 0;
                    const housing = parseFloat(employee['السكن']) || 0;
                    const other = parseFloat(employee['البدلات الأخرى']) || 0;
                    totalMonthlySalary += basic + housing + other;
                }
            });
            averageSalary = totalEmployees > 0 ? totalMonthlySalary / totalEmployees : 0;
        }
        
        // تحديث العرض
        const totalEmployeesEl = document.getElementById('total-employees-count');
        const totalSalaryEl = document.getElementById('total-monthly-salary');
        const totalBranchesEl = document.getElementById('total-branches-count');
        const averageSalaryEl = document.getElementById('average-salary-report');
        
        if (totalEmployeesEl) totalEmployeesEl.textContent = totalEmployees;
        if (totalSalaryEl) totalSalaryEl.textContent = window.utils.formatNumber(totalMonthlySalary);
        if (totalBranchesEl) totalBranchesEl.textContent = totalBranches;
        if (averageSalaryEl) averageSalaryEl.textContent = window.utils.formatNumber(averageSalary);
    },
    
    // عرض الرسوم البيانية
    renderCharts: function() {
        this.renderEmployeesByBranchChart();
        this.renderSalaryDistributionChart();
    },
    
    // رسم بياني للموظفين حسب الفرع
    renderEmployeesByBranchChart: function() {
        const canvas = document.getElementById('employeesByBranchChart');
        if (!canvas) return;
        
        if (!window.employees || window.employees.length === 0) {
            canvas.innerHTML = '<p class="text-muted text-center py-4">لا توجد بيانات للعرض</p>';
            return;
        }
        
        // تجميع البيانات حسب الفرع
        const branches = {};
        window.employees.forEach(employee => {
            if (employee['حالة الموظف'] === 'active') {
                const branch = employee['الفرع'] || 'غير محدد';
                branches[branch] = (branches[branch] || 0) + 1;
            }
        });
        
        const labels = Object.keys(branches);
        const data = Object.values(branches);
        
        // تدمير الرسم البياني السابق إذا كان موجودًا
        if (this.employeesChart) {
            this.employeesChart.destroy();
        }
        
        this.employeesChart = new Chart(canvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'عدد الموظفين',
                    data: data,
                    backgroundColor: [
                        'rgba(54, 162, 235, 0.8)',
                        'rgba(255, 99, 132, 0.8)',
                        'rgba(255, 206, 86, 0.8)',
                        'rgba(75, 192, 192, 0.8)',
                        'rgba(153, 102, 255, 0.8)'
                    ],
                    borderColor: [
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 99, 132, 1)',
                        'rgba(255, 206, 86, 1)',
                        'rgba(75, 192, 192, 1)',
                        'rgba(153, 102, 255, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'عدد الموظفين حسب الفرع',
                        font: {
                            size: 16
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },
    
    // رسم بياني لتوزيع الرواتب
    renderSalaryDistributionChart: function() {
        const canvas = document.getElementById('salaryDistributionChart');
        if (!canvas) return;
        
        if (!window.employees || window.employees.length === 0) {
            canvas.innerHTML = '<p class="text-muted text-center py-4">لا توجد بيانات للعرض</p>';
            return;
        }
        
        // تجميع الرواتب في فئات
        const salaryRanges = {
            'أقل من 5000': 0,
            '5000 - 10000': 0,
            '10000 - 15000': 0,
            '15000 - 20000': 0,
            'أكثر من 20000': 0
        };
        
        window.employees.forEach(employee => {
            if (employee['حالة الموظف'] === 'active') {
                const basic = parseFloat(employee['الأجر الأساسي']) || 0;
                const housing = parseFloat(employee['السكن']) || 0;
                const other = parseFloat(employee['البدلات الأخرى']) || 0;
                const total = basic + housing + other;
                
                if (total < 5000) {
                    salaryRanges['أقل من 5000']++;
                } else if (total <= 10000) {
                    salaryRanges['5000 - 10000']++;
                } else if (total <= 15000) {
                    salaryRanges['10000 - 15000']++;
                } else if (total <= 20000) {
                    salaryRanges['15000 - 20000']++;
                } else {
                    salaryRanges['أكثر من 20000']++;
                }
            }
        });
        
        const labels = Object.keys(salaryRanges);
        const data = Object.values(salaryRanges);
        
        // تدمير الرسم البياني السابق إذا كان موجودًا
        if (this.salaryChart) {
            this.salaryChart.destroy();
        }
        
        this.salaryChart = new Chart(canvas.getContext('2d'), {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.8)',
                        'rgba(54, 162, 235, 0.8)',
                        'rgba(255, 206, 86, 0.8)',
                        'rgba(75, 192, 192, 0.8)',
                        'rgba(153, 102, 255, 0.8)'
                    ],
                    borderColor: [
                        'rgba(255, 99, 132, 1)',
                        'rgba(54, 162, 235, 1)',
                        'rgba(255, 206, 86, 1)',
                        'rgba(75, 192, 192, 1)',
                        'rgba(153, 102, 255, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    title: {
                        display: true,
                        text: 'توزيع الرواتب',
                        font: {
                            size: 16
                        }
                    }
                }
            }
        });
    },
    
    // عرض التقارير المحفوظة
    renderSavedReports: function() {
        const reportsList = document.getElementById('saved-reports-list');
        if (!reportsList) return;
        
        if (this.data.reports.length === 0) {
            reportsList.innerHTML = `
                <p class="text-muted text-center py-4">
                    <i class="fas fa-file-alt fa-2x mb-2"></i><br>
                    لا توجد تقارير محفوظة
                </p>
            `;
            return;
        }
        
        let html = '<div class="row">';
        
        this.data.reports.forEach((report, index) => {
            const reportType = this.data.reportTypes.find(t => t.id === report.type);
            
            html += `
                <div class="col-md-4 mb-3">
                    <div class="card h-100">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h5 class="card-title">${report.title}</h5>
                                    <h6 class="card-subtitle mb-2 text-muted">
                                        <i class="fas ${reportType?.icon || 'fa-file'}"></i>
                                        ${reportType?.name || 'تقرير'}
                                    </h6>
                                </div>
                                <span class="badge bg-secondary">${report.date}</span>
                            </div>
                            <p class="card-text">${report.description || 'لا يوجد وصف'}</p>
                            <div class="mt-3">
                                <small class="text-muted">
                                    <i class="fas fa-calendar"></i> ${report.period || 'غير محدد'}
                                </small>
                            </div>
                        </div>
                        <div class="card-footer bg-transparent">
                            <button class="btn btn-sm btn-primary me-2" onclick="window.reportsModule.viewReport(${index})">
                                <i class="fas fa-eye"></i> عرض
                            </button>
                            <button class="btn btn-sm btn-success me-2" onclick="window.reportsModule.exportReport(${index})">
                                <i class="fas fa-download"></i> تصدير
                            </button>
                            <button class="btn btn-sm btn-danger float-end" onclick="window.reportsModule.deleteReport(${index})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        reportsList.innerHTML = html;
    },
    
    // إنشاء تقرير جديد
    generateReport: function() {
        const modalHTML = `
            <div class="modal fade show" id="generateReportModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">إنشاء تقرير جديد</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="window.reportsModule.closeModal()"></button>
                        </div>
                        <div class="modal-body">
                            <form id="reportForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">نوع التقرير *</label>
                                            <select class="form-select" id="report-type" required>
                                                <option value="">اختر نوع التقرير</option>
                                                ${this.data.reportTypes.map(type => 
                                                    `<option value="${type.id}">${type.name}</option>`
                                                ).join('')}
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">الفترة الزمنية</label>
                                            <select class="form-select" id="report-period">
                                                <option value="هذا الشهر">هذا الشهر</option>
                                                <option value="الشهر الماضي">الشهر الماضي</option>
                                                <option value="هذا الربع">هذا الربع</option>
                                                <option value="هذه السنة">هذه السنة</option>
                                                <option value="مخصص">مخصص</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row" id="custom-period" style="display: none;">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">من تاريخ</label>
                                            <input type="date" class="form-control" id="report-from">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">إلى تاريخ</label>
                                            <input type="date" class="form-control" id="report-to">
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-8">
                                        <div class="mb-3">
                                            <label class="form-label">عنوان التقرير *</label>
                                            <input type="text" class="form-control" id="report-title" required>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="mb-3">
                                            <label class="form-label">التنسيق</label>
                                            <select class="form-select" id="report-format">
                                                <option value="html">HTML (عرض)</option>
                                                <option value="excel">Excel</option>
                                                <option value="pdf">PDF</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">الوصف</label>
                                    <textarea class="form-control" id="report-description" rows="3" placeholder="وصف مختصر للتقرير"></textarea>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">خيارات إضافية</label>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="include-details" checked>
                                        <label class="form-check-label" for="include-details">
                                            تضمين التفاصيل
                                        </label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="include-charts" checked>
                                        <label class="form-check-label" for="include-charts">
                                            تضمين الرسوم البيانية
                                        </label>
                                    </div>
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" id="save-report" checked>
                                        <label class="form-check-label" for="save-report">
                                            حفظ التقرير
                                        </label>
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="window.reportsModule.closeModal()">إلغاء</button>
                            <button class="btn btn-primary" onclick="window.reportsModule.previewReport()">معاينة</button>
                            <button class="btn btn-success" onclick="window.reportsModule.createReport()">إنشاء</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
        
        // إعداد مستمع للفترة المخصصة
        document.getElementById('report-period').addEventListener('change', function() {
            const customPeriod = document.getElementById('custom-period');
            customPeriod.style.display = this.value === 'مخصص' ? 'block' : 'none';
        });
    },
    
    // معاينة التقرير
    previewReport: function() {
        const reportType = document.getElementById('report-type').value;
        if (!reportType) {
            window.notifications.show('الرجاء اختيار نوع التقرير', 'error');
            return;
        }
        
        const title = document.getElementById('report-title').value || 'تقرير بدون عنوان';
        const period = document.getElementById('report-period').value;
        
        // توليد معاينة سريعة
        let previewContent = '';
        
        switch (reportType) {
            case 'payroll_summary':
                previewContent = this.generatePayrollSummaryPreview(period);
                break;
            case 'employee_details':
                previewContent = this.generateEmployeeDetailsPreview(period);
                break;
            case 'branch_analysis':
                previewContent = this.generateBranchAnalysisPreview(period);
                break;
            default:
                previewContent = '<p>معاينة غير متاحة لهذا النوع من التقارير</p>';
        }
        
        const previewModal = `
            <div class="modal fade show" id="previewReportModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title">معاينة التقرير: ${title}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="report-preview">
                                <div class="report-header text-center mb-4">
                                    <h3>${title}</h3>
                                    <p class="text-muted">الفترة: ${period}</p>
                                    <p>تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}</p>
                                </div>
                                <hr>
                                <div class="report-content">
                                    ${previewContent}
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">إغلاق</button>
                            <button class="btn btn-primary" onclick="window.reportsModule.createReport()">إنشاء التقرير</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = previewModal;
        document.body.appendChild(modalDiv);
    },
    
    // إنشاء تقرير ملخص الرواتب
    generatePayrollSummaryPreview: function(period) {
        if (!window.employees || window.employees.length === 0) {
            return '<p class="text-center text-muted">لا توجد بيانات للعرض</p>';
        }
        
        let html = `
            <div class="row mb-4">
                <div class="col-md-4">
                    <div class="card text-center">
                        <div class="card-body">
                            <h4>${window.employees.length}</h4>
                            <p class="text-muted">إجمالي الموظفين</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center">
                        <div class="card-body">
                            <h4>${this.getTotalSalary()}</h4>
                            <p class="text-muted">إجمالي الرواتب</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center">
                        <div class="card-body">
                            <h4>${this.getAverageSalary()}</h4>
                            <p class="text-muted">متوسط الراتب</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <h5>تفاصيل الرواتب حسب الفرع</h5>
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>الفرع</th>
                            <th>عدد الموظفين</th>
                            <th>إجمالي الرواتب</th>
                            <th>متوسط الراتب</th>
                            <th>النسبة</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        // تجميع البيانات حسب الفرع
        const branchData = {};
        window.employees.forEach(employee => {
            if (employee['حالة الموظف'] === 'active') {
                const branch = employee['الفرع'] || 'غير محدد';
                const salary = this.calculateEmployeeSalary(employee);
                
                if (!branchData[branch]) {
                    branchData[branch] = {
                        employees: 0,
                        totalSalary: 0,
                        avgSalary: 0
                    };
                }
                
                branchData[branch].employees++;
                branchData[branch].totalSalary += salary.netSalary;
            }
        });
        
        const totalAllSalaries = Object.values(branchData).reduce((sum, data) => sum + data.totalSalary, 0);
        
        Object.keys(branchData).forEach(branch => {
            const data = branchData[branch];
            data.avgSalary = data.employees > 0 ? data.totalSalary / data.employees : 0;
            const percentage = totalAllSalaries > 0 ? (data.totalSalary / totalAllSalaries * 100).toFixed(1) : 0;
            
            html += `
                <tr>
                    <td>${branch}</td>
                    <td>${data.employees}</td>
                    <td>${window.utils.formatNumber(data.totalSalary)}</td>
                    <td>${window.utils.formatNumber(data.avgSalary)}</td>
                    <td>${percentage}%</td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        return html;
    },
    
    // إنشاء تقرير تفاصيل الموظفين
    generateEmployeeDetailsPreview: function(period) {
        if (!window.employees || window.employees.length === 0) {
            return '<p class="text-center text-muted">لا توجد بيانات للعرض</p>';
        }
        
        let html = `
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>اسم الموظف</th>
                            <th>الفرع</th>
                            <th>الجنسية</th>
                            <th>الراتب الأساسي</th>
                            <th>بدل السكن</th>
                            <th>بدلات أخرى</th>
                            <th>الإجمالي</th>
                            <th>الحالة</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        window.employees.forEach(employee => {
            const basic = parseFloat(employee['الأجر الأساسي']) || 0;
            const housing = parseFloat(employee['السكن']) || 0;
            const other = parseFloat(employee['البدلات الأخرى']) || 0;
            const total = basic + housing + other;
            
            html += `
                <tr>
                    <td>${employee['اسم الموظف'] || ''}</td>
                    <td>${employee['الفرع'] || ''}</td>
                    <td>${employee['الجنسية'] || ''}</td>
                    <td>${window.utils.formatNumber(basic)}</td>
                    <td>${window.utils.formatNumber(housing)}</td>
                    <td>${window.utils.formatNumber(other)}</td>
                    <td>${window.utils.formatNumber(total)}</td>
                    <td><span class="badge ${employee['حالة الموظف'] === 'active' ? 'bg-success' : 'bg-secondary'}">${employee['حالة الموظف'] === 'active' ? 'نشط' : 'غير نشط'}</span></td>
                </tr>
            `;
        });
        
        html += `
                    </tbody>
                </table>
            </div>
        `;
        
        return html;
    },
    
    // إنشاء تقرير تحليل الفروع
    generateBranchAnalysisPreview: function(period) {
        const branches = window.branchesModule?.data.branches || [];
        if (branches.length === 0) {
            return '<p class="text-center text-muted">لا توجد بيانات للعرض</p>';
        }
        
        let html = '<div class="row">';
        
        branches.forEach(branch => {
            const branchEmployees = window.employees ? 
                window.employees.filter(emp => emp['الفرع'] === branch.name && emp['حالة الموظف'] === 'active') : [];
            
            let totalSalary = 0;
            branchEmployees.forEach(employee => {
                const salary = this.calculateEmployeeSalary(employee);
                totalSalary += salary.netSalary;
            });
            
            const avgSalary = branchEmployees.length > 0 ? totalSalary / branchEmployees.length : 0;
            
            html += `
                <div class="col-md-4 mb-3">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="card-title">${branch.name}</h5>
                            <p class="text-muted">${branch.address}</p>
                            <div class="mt-3">
                                <p><i class="fas fa-users"></i> عدد الموظفين: <strong>${branchEmployees.length}</strong></p>
                                <p><i class="fas fa-money-bill"></i> إجمالي الرواتب: <strong>${window.utils.formatNumber(totalSalary)} ${branch.currency}</strong></p>
                                <p><i class="fas fa-calculator"></i> متوسط الراتب: <strong>${window.utils.formatNumber(avgSalary)} ${branch.currency}</strong></p>
                                <p><i class="fas fa-phone"></i> ${branch.phone || 'لا يوجد'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        return html;
    },
    
    // إنشاء التقرير النهائي
    createReport: function() {
        const reportType = document.getElementById('report-type').value;
        const title = document.getElementById('report-title').value;
        const period = document.getElementById('report-period').value;
        const description = document.getElementById('report-description').value;
        const format = document.getElementById('report-format').value;
        const saveReport = document.getElementById('save-report')?.checked || false;
        
        if (!reportType || !title) {
            window.notifications.show('الرجاء إدخال بيانات التقرير', 'error');
            return;
        }
        
        // إنشاء التقرير
        const report = {
            id: window.utils.generateId('REP'),
            type: reportType,
            title: title,
            description: description,
            period: period,
            date: new Date().toLocaleDateString('ar-SA'),
            createdAt: new Date().toISOString(),
            data: this.getReportData(reportType, period)
        };
        
        // حفظ التقرير
        if (saveReport) {
            this.data.reports.push(report);
            this.saveReports();
        }
        
        // تصدير التقرير
        this.exportReportInFormat(report, format);
        
        // إغلاق النوافذ
        this.closeModal();
        const previewModal = document.getElementById('previewReportModal');
        if (previewModal) previewModal.remove();
        
        window.notifications.show(`تم إنشاء التقرير "${title}" بنجاح`, 'success');
    },
    
    // تصدير التقرير بالتنسيق المطلوب
    exportReportInFormat: function(report, format) {
        switch (format) {
            case 'excel':
                this.exportReportToExcel(report);
                break;
            case 'pdf':
                this.exportReportToPDF(report);
                break;
            default:
                this.viewReportInModal(report);
        }
    },
    
    // تصدير التقرير إلى Excel
    exportReportToExcel: function(report) {
        let data = [];
        
        switch (report.type) {
            case 'employee_details':
                if (window.employees && window.employees.length > 0) {
                    data = window.employees.map(employee => ({
                        'اسم الموظف': employee['اسم الموظف'] || '',
                        'رقم الهوية': employee['رقم الهوية'] || '',
                        'الجنسية': employee['الجنسية'] || '',
                        'الفرع': employee['الفرع'] || '',
                        'الراتب الأساسي': employee['الأجر الأساسي'] || 0,
                        'بدل السكن': employee['السكن'] || 0,
                        'بدلات أخرى': employee['البدلات الأخرى'] || 0,
                        'إجمالي المستحقات': (parseFloat(employee['الأجر الأساسي'] || 0) + 
                                            parseFloat(employee['السكن'] || 0) + 
                                            parseFloat(employee['البدلات الأخرى'] || 0)),
                        'العملة': employee['العمله'] || '',
                        'الحالة': employee['حالة الموظف'] === 'active' ? 'نشط' : 'غير نشط'
                    }));
                }
                break;
                
            case 'payroll_summary':
                // تجميع البيانات حسب الفرع
                const branchSummary = {};
                if (window.employees && window.employees.length > 0) {
                    window.employees.forEach(employee => {
                        if (employee['حالة الموظف'] === 'active') {
                            const branch = employee['الفرع'] || 'غير محدد';
                            const salary = this.calculateEmployeeSalary(employee);
                            
                            if (!branchSummary[branch]) {
                                branchSummary[branch] = {
                                    employees: 0,
                                    totalSalary: 0
                                };
                            }
                            
                            branchSummary[branch].employees++;
                            branchSummary[branch].totalSalary += salary.netSalary;
                        }
                    });
                    
                    data = Object.keys(branchSummary).map(branch => ({
                        'الفرع': branch,
                        'عدد الموظفين': branchSummary[branch].employees,
                        'إجمالي الرواتب': branchSummary[branch].totalSalary,
                        'متوسط الراتب': branchSummary[branch].employees > 0 ? 
                            branchSummary[branch].totalSalary / branchSummary[branch].employees : 0
                    }));
                }
                break;
        }
        
        if (data.length === 0) {
            window.notifications.show('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        // إنشاء ملف Excel
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, report.title.substring(0, 31));
        
        // حفظ الملف
        const fileName = `${report.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        window.notifications.show('تم تصدير التقرير إلى Excel', 'success');
    },
    
    // تصدير التقرير إلى PDF
    exportReportToPDF: function(report) {
        window.notifications.show('جار إنشاء ملف PDF...', 'info');
        
        // محاكاة إنشاء PDF
        setTimeout(() => {
            window.notifications.show('ميزة PDF قيد التطوير - تم التصدير إلى Excel بدلاً منه', 'info');
            this.exportReportToExcel(report);
        }, 1000);
    },
    
    // عرض التقرير في نافذة
    viewReportInModal: function(report) {
        let content = '';
        
        switch (report.type) {
            case 'payroll_summary':
                content = this.generatePayrollSummaryPreview(report.period);
                break;
            case 'employee_details':
                content = this.generateEmployeeDetailsPreview(report.period);
                break;
            case 'branch_analysis':
                content = this.generateBranchAnalysisPreview(report.period);
                break;
            default:
                content = '<p>هذا التقرير غير متاح للعرض</p>';
        }
        
        const modalHTML = `
            <div class="modal fade show" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header bg-info text-white">
                            <h5 class="modal-title">${report.title}</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="this.closest('.modal').remove()"></button>
                        </div>
                        <div class="modal-body">
                            <div class="report-header text-center mb-4">
                                <h3>${report.title}</h3>
                                <p class="text-muted">${report.description}</p>
                                <p>الفترة: ${report.period} | تاريخ الإنشاء: ${report.date}</p>
                            </div>
                            <hr>
                            <div class="report-content">
                                ${content}
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">إغلاق</button>
                            <button class="btn btn-success" onclick="window.reportsModule.exportReportInFormat(${JSON.stringify(report)}, 'excel')">تصدير Excel</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // عرض التقرير
    viewReport: function(index) {
        if (this.data.reports[index]) {
            this.viewReportInModal(this.data.reports[index]);
        }
    },
    
    // تصدير التقرير
    exportReport: function(index) {
        if (this.data.reports[index]) {
            this.exportReportToExcel(this.data.reports[index]);
        }
    },
    
    // حذف التقرير
    deleteReport: function(index) {
        if (confirm('هل أنت متأكد من حذف هذا التقرير؟')) {
            this.data.reports.splice(index, 1);
            this.saveReports();
            this.renderSavedReports();
            window.notifications.show('تم حذف التقرير', 'success');
        }
    },
    
    // تصدير جميع التقارير
    exportAllReports: function() {
        if (this.data.reports.length === 0) {
            window.notifications.show('لا توجد تقارير للتصدير', 'warning');
            return;
        }
        
        // إنشاء ملف ZIP يحتوي على جميع التقارير
        window.notifications.show('جار تجميع جميع التقارير...', 'info');
        
        setTimeout(() => {
            // تصدير تقرير واحد كملف Excel يحتوي على جميع البيانات
            const allData = this.data.reports.map(report => ({
                'عنوان التقرير': report.title,
                'النوع': report.type,
                'الوصف': report.description,
                'الفترة': report.period,
                'تاريخ الإنشاء': report.date
            }));
            
            const ws = XLSX.utils.json_to_sheet(allData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "جميع التقارير");
            
            const fileName = `جميع_التقارير_${new Date().toISOString().split('T')[0]}.xlsx`;
            XLSX.writeFile(wb, fileName);
            
            window.notifications.show('تم تصدير جميع التقارير', 'success');
        }, 1000);
    },
    
    // الحصول على بيانات التقرير
    getReportData: function(type, period) {
        // هذه دالة مساعدة لجمع بيانات التقرير
        return {
            type: type,
            period: period,
            generatedAt: new Date().toISOString()
        };
    },
    
    // حساب راتب الموظف
    calculateEmployeeSalary: function(employee) {
        // استخدام دالة حساب الراتب من payrollModule إذا كانت متاحة
        if (window.payrollModule?.calculateEmployeeSalary) {
            return window.payrollModule.calculateEmployeeSalary(employee);
        }
        
        // حساب بديل إذا لم يكن payrollModule متاحًا
        const basic = parseFloat(employee['الأجر الأساسي']) || 0;
        const housing = parseFloat(employee['السكن']) || 0;
        const other = parseFloat(employee['البدلات الأخرى']) || 0;
        const gross = basic + housing + other;
        
        // حساب تقديري للتأمينات والضرائب
        let insurance = 0;
        let tax = 0;
        
        if (employee['الفرع'] === 'Experience ICT') {
            // النظام المصري: تقدير 11.25% تأمينات
            insurance = basic * 0.1125;
            
            // تقدير ضريبي مبسط
            if (gross > 4167) { // 50000 سنوياً
                tax = gross * 0.10;
            }
        } else if (employee['الجنسية'] === 'سعودي') {
            // النظام السعودي للموظف السعودي: 9.75%
            insurance = Math.min(basic, 45000) * 0.0975;
        }
        
        const net = gross - insurance - tax;
        
        return {
            basicSalary: basic,
            housing: housing,
            otherAllowances: other,
            grossSalary: gross,
            insurance: insurance,
            tax: tax,
            netSalary: net
        };
    },
    
    // الحصول على إجمالي الرواتب
    getTotalSalary: function() {
        let total = 0;
        if (window.employees && window.employees.length > 0) {
            window.employees.forEach(employee => {
                if (employee['حالة الموظف'] === 'active') {
                    const salary = this.calculateEmployeeSalary(employee);
                    total += salary.netSalary;
                }
            });
        }
        return window.utils.formatNumber(total);
    },
    
    // الحصول على متوسط الراتب
    getAverageSalary: function() {
        const totalEmployees = window.employees ? window.employees.filter(emp => emp['حالة الموظف'] === 'active').length : 0;
        if (totalEmployees === 0) return '0';
        
        let totalSalary = 0;
        window.employees.forEach(employee => {
            if (employee['حالة الموظف'] === 'active') {
                const salary = this.calculateEmployeeSalary(employee);
                totalSalary += salary.netSalary;
            }
        });
        
        return window.utils.formatNumber(totalSalary / totalEmployees);
    },
    
    // إغلاق النوافذ
    closeModal: function() {
        const modal = document.getElementById('generateReportModal');
        if (modal) modal.remove();
    }
};