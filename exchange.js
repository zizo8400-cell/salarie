// modules/exchange.js - إدارة أسعار الصرف
window.exchangeModule = {
    // بيانات الموديول
    data: {
        exchangeRates: {},
        rateHistory: [],
        currencies: [
            { code: 'USD', name: 'الدولار الأمريكي', symbol: '$' },
            { code: 'SAR', name: 'الريال السعودي', symbol: '﷼' },
            { code: 'EGP', name: 'الجنيه المصري', symbol: 'ج.م' }
        ]
    },
    
    // تهيئة الموديول
    init: function() {
        this.loadExchangeRates();
        this.renderExchangeSection();
        this.setupAutoUpdate();
    },
    
    // الحصول على محتوى القسم
    getContent: function() {
        return `
            <div class="exchange-section">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2><i class="fas fa-exchange-alt"></i> إدارة أسعار الصرف</h2>
                    <div class="d-flex gap-2">
                        <button class="btn btn-primary" onclick="window.exchangeModule.showUpdateRatesModal()">
                            <i class="fas fa-edit"></i> تحديث الأسعار
                        </button>
                        <button class="btn btn-success" onclick="window.exchangeModule.fetchLatestRates()">
                            <i class="fas fa-sync"></i> جلب الأسعار
                        </button>
                        <button class="btn btn-info" onclick="window.exchangeModule.exportRates()">
                            <i class="fas fa-download"></i> تصدير
                        </button>
                    </div>
                </div>
                
                <div class="row mb-4">
                    <div class="col-md-4">
                        <div class="card text-center">
                            <div class="card-body">
                                <h1 class="display-4">${this.data.exchangeRates.USD?.EGP || '45.80'}</h1>
                                <p class="text-muted">الدولار الأمريكي</p>
                                <small>1$ = ${this.data.exchangeRates.USD?.EGP || '45.80'} ج.م</small>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-4">
                        <div class="card text-center">
                            <div class="card-body">
                                <h1 class="display-4">${this.data.exchangeRates.SAR?.EGP || '12.20'}</h1>
                                <p class="text-muted">الريال السعودي</p>
                                <small>1﷼ = ${this.data.exchangeRates.SAR?.EGP || '12.20'} ج.م</small>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-4">
                        <div class="card text-center">
                            <div class="card-body">
                                <h1 class="display-4">${this.data.exchangeRates.USD?.SAR || '3.75'}</h1>
                                <p class="text-muted">الدولار مقابل الريال</p>
                                <small>1$ = ${this.data.exchangeRates.USD?.SAR || '3.75'} ﷼</small>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="data-table">
                    <div class="table-header">
                        <h5 class="mb-0"><i class="fas fa-table"></i> جدول التحويلات</h5>
                    </div>
                    <div class="p-3">
                        <div class="table-responsive">
                            <table class="table table-bordered text-center">
                                <thead>
                                    <tr>
                                        <th>من/إلى</th>
                                        <th>الدولار ($)</th>
                                        <th>الريال (﷼)</th>
                                        <th>المصري (ج.م)</th>
                                    </tr>
                                </thead>
                                <tbody id="exchange-table">
                                    <!-- يتم تعبئته بالبيانات -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                
                <div class="row mt-4">
                    <div class="col-md-6">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-calculator"></i> حاسبة التحويل</h5>
                            </div>
                            <div class="p-3">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">المبلغ</label>
                                            <input type="number" class="form-control" id="convert-amount" value="100" step="0.01">
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">من العملة</label>
                                            <select class="form-select" id="convert-from">
                                                <option value="USD">الدولار ($)</option>
                                                <option value="SAR">الريال (﷼)</option>
                                                <option value="EGP">المصري (ج.م)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">إلى العملة</label>
                                            <select class="form-select" id="convert-to">
                                                <option value="EGP">المصري (ج.م)</option>
                                                <option value="SAR">الريال (﷼)</option>
                                                <option value="USD">الدولار ($)</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">&nbsp;</label>
                                            <button class="btn btn-primary w-100" onclick="window.exchangeModule.convertCurrency()">
                                                <i class="fas fa-exchange-alt"></i> تحويل
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="alert alert-success mt-3" id="conversion-result" style="display: none;">
                                    <!-- نتيجة التحويل -->
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6">
                        <div class="data-table">
                            <div class="table-header">
                                <h5 class="mb-0"><i class="fas fa-history"></i> سجل التحديثات</h5>
                            </div>
                            <div class="p-3">
                                <div id="rate-history">
                                    <!-- يتم تعبئته بالسجل -->
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },
    
    // تحميل أسعار الصرف
    loadExchangeRates: function() {
        const savedRates = localStorage.getItem('salary_exchange_rates');
        const savedHistory = localStorage.getItem('salary_rate_history');
        
        if (savedRates) {
            this.data.exchangeRates = JSON.parse(savedRates);
        } else {
            this.data.exchangeRates = window.APP_CONFIG.defaultExchangeRates;
        }
        
        if (savedHistory) {
            this.data.rateHistory = JSON.parse(savedHistory);
        }
        
        window.exchangeRates = this.data.exchangeRates;
    },
    
    // حفظ أسعار الصرف
    saveExchangeRates: function() {
        localStorage.setItem('salary_exchange_rates', JSON.stringify(this.data.exchangeRates));
        localStorage.setItem('salary_rate_history', JSON.stringify(this.data.rateHistory));
        
        window.exchangeRates = this.data.exchangeRates;
        window.notifications.show('تم حفظ أسعار الصرف', 'success');
    },
    
    // عرض قسم الصرف
    renderExchangeSection: function() {
        this.renderExchangeTable();
        this.renderRateHistory();
    },
    
    // عرض جدول التحويلات
    renderExchangeTable: function() {
        const table = document.getElementById('exchange-table');
        if (!table) return;
        
        const currencies = this.data.currencies;
        let html = '';
        
        currencies.forEach(fromCurrency => {
            html += `<tr><th>${fromCurrency.name}</th>`;
            
            currencies.forEach(toCurrency => {
                if (fromCurrency.code === toCurrency.code) {
                    html += `<td>1.00</td>`;
                } else {
                    const rate = this.data.exchangeRates[fromCurrency.code]?.[toCurrency.code] || 'غير محدد';
                    html += `<td>${rate}</td>`;
                }
            });
            
            html += `</tr>`;
        });
        
        table.innerHTML = html;
    },
    
    // عرض سجل التحديثات
    renderRateHistory: function() {
        const history = document.getElementById('rate-history');
        if (!history) return;
        
        if (this.data.rateHistory.length === 0) {
            history.innerHTML = `
                <p class="text-muted text-center py-4">
                    <i class="fas fa-history fa-2x mb-2"></i><br>
                    لا توجد تحديثات سابقة
                </p>
            `;
            return;
        }
        
        let html = '';
        const recentHistory = this.data.rateHistory.slice(-5).reverse();
        
        recentHistory.forEach(record => {
            html += `
                <div class="card mb-2">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="mb-1">${record.date}</h6>
                                <small class="text-muted">بواسطة ${record.user || 'النظام'}</small>
                            </div>
                            <span class="badge bg-info">${record.type}</span>
                        </div>
                        <div class="mt-2">
                            ${record.rates.map(rate => `
                                <span class="badge bg-light text-dark me-2">
                                    ${rate.from} → ${rate.to}: ${rate.rate}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
        });
        
        history.innerHTML = html;
    },
    
    // إعداد التحديث التلقائي
    setupAutoUpdate: function() {
        // التحقق من التحديث التلقائي كل ساعة
        setInterval(() => {
            const now = new Date();
            const lastUpdate = localStorage.getItem('salary_last_rate_update');
            
            if (!lastUpdate || (now - new Date(lastUpdate)) > 3600000) {
                this.fetchLatestRates(true);
            }
        }, 3600000);
    },
    
    // عرض نافذة تحديث الأسعار
    showUpdateRatesModal: function() {
        const modalHTML = `
            <div class="modal fade show" id="updateRatesModal" style="display: block; background: rgba(0,0,0,0.8);">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">تحديث أسعار الصرف</h5>
                            <button type="button" class="btn-close btn-close-white" onclick="window.exchangeModule.closeModal()"></button>
                        </div>
                        <div class="modal-body">
                            <form id="updateRatesForm">
                                <div class="mb-3">
                                    <label class="form-label">الدولار الأمريكي (USD)</label>
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="input-group mb-2">
                                                <span class="input-group-text">1$ =</span>
                                                <input type="number" class="form-control" id="usd-to-sar" 
                                                       value="${this.data.exchangeRates.USD?.SAR || 3.75}" step="0.01">
                                                <span class="input-group-text">﷼</span>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="input-group mb-2">
                                                <span class="input-group-text">1$ =</span>
                                                <input type="number" class="form-control" id="usd-to-egp" 
                                                       value="${this.data.exchangeRates.USD?.EGP || 45.80}" step="0.01">
                                                <span class="input-group-text">ج.م</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">الريال السعودي (SAR)</label>
                                    <div class="row">
                                        <div class="col-md-6">
                                            <div class="input-group mb-2">
                                                <span class="input-group-text">1﷼ =</span>
                                                <input type="number" class="form-control" id="sar-to-usd" 
                                                       value="${this.data.exchangeRates.SAR?.USD || 0.27}" step="0.0001">
                                                <span class="input-group-text">$</span>
                                            </div>
                                        </div>
                                        <div class="col-md-6">
                                            <div class="input-group mb-2">
                                                <span class="input-group-text">1﷼ =</span>
                                                <input type="number" class="form-control" id="sar-to-egp" 
                                                       value="${this.data.exchangeRates.SAR?.EGP || 12.20}" step="0.01">
                                                <span class="input-group-text">ج.م</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <label class="form-label">ملاحظة</label>
                                    <textarea class="form-control" id="rate-note" rows="2" placeholder="سبب التحديث (اختياري)"></textarea>
                                </div>
                                
                                <div class="alert alert-info">
                                    <i class="fas fa-info-circle"></i>
                                    سيتم تطبيق الأسعار الجديدة على جميع الحسابات فور الحفظ
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="window.exchangeModule.closeModal()">إلغاء</button>
                            <button class="btn btn-primary" onclick="window.exchangeModule.updateRates()">حفظ التحديثات</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        document.body.appendChild(modalDiv);
    },
    
    // تحديث الأسعار
    updateRates: function() {
        const usdToSar = parseFloat(document.getElementById('usd-to-sar').value);
        const usdToEgp = parseFloat(document.getElementById('usd-to-egp').value);
        const sarToUsd = parseFloat(document.getElementById('sar-to-usd').value);
        const sarToEgp = parseFloat(document.getElementById('sar-to-egp').value);
        const note = document.getElementById('rate-note').value;
        
        if (!usdToSar || !usdToEgp || !sarToUsd || !sarToEgp) {
            window.notifications.show('الرجاء إدخال جميع القيم بشكل صحيح', 'error');
            return;
        }
        
        // تحديث الأسعار
        this.data.exchangeRates.USD = { SAR: usdToSar, EGP: usdToEgp };
        this.data.exchangeRates.SAR = { USD: sarToUsd, EGP: sarToEgp };
        
        // حساب التحويلات العكسية
        this.data.exchangeRates.EGP = { 
            USD: 1 / usdToEgp, 
            SAR: 1 / sarToEgp 
        };
        
        // إضافة إلى السجل
        const historyRecord = {
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString('ar-SA'),
            user: window.currentUser || 'النظام',
            type: 'تحديث يدوي',
            note: note,
            rates: [
                { from: 'USD', to: 'SAR', rate: usdToSar },
                { from: 'USD', to: 'EGP', rate: usdToEgp },
                { from: 'SAR', to: 'USD', rate: sarToUsd },
                { from: 'SAR', to: 'EGP', rate: sarToEgp }
            ]
        };
        
        this.data.rateHistory.push(historyRecord);
        
        // حفظ التحديثات
        this.saveExchangeRates();
        
        // تحديث الواجهة
        this.renderExchangeSection();
        
        // تحديث شاشة الرواتب إذا كانت مفتوحة
        if (window.payrollModule?.updateExchangeRateDisplay) {
            window.payrollModule.updateExchangeRateDisplay();
        }
        
        // إغلاق النافذة
        this.closeModal();
        
        window.notifications.show('تم تحديث أسعار الصرف بنجاح', 'success');
    },
    
    // جلب أحدث الأسعار
    fetchLatestRates: function(silent = false) {
        if (!silent) {
            window.notifications.show('جار جلب أحدث أسعار الصرف...', 'info');
        }
        
        // محاكاة جلب الأسعار من API
        setTimeout(() => {
            try {
                // هنا في التطبيق الحقيقي، سيتم جلب الأسعار من API
                // للتبسيط، سنستخدم قيم افتراضية مع تغيير بسيط
                const newRates = {
                    USD: { SAR: 3.75, EGP: 45.85 },
                    SAR: { USD: 0.27, EGP: 12.22 },
                    EGP: { USD: 0.0218, SAR: 0.0818 }
                };
                
                this.data.exchangeRates = newRates;
                
                // إضافة إلى السجل
                const historyRecord = {
                    date: new Date().toISOString().split('T')[0],
                    time: new Date().toLocaleTimeString('ar-SA'),
                    user: 'النظام',
                    type: 'تحديث تلقائي',
                    note: 'جلب تلقائي من المصدر',
                    rates: [
                        { from: 'USD', to: 'SAR', rate: 3.75 },
                        { from: 'USD', to: 'EGP', rate: 45.85 },
                        { from: 'SAR', to: 'EGP', rate: 12.22 }
                    ]
                };
                
                this.data.rateHistory.push(historyRecord);
                
                // حفظ التحديثات
                this.saveExchangeRates();
                localStorage.setItem('salary_last_rate_update', new Date().toISOString());
                
                // تحديث الواجهة
                this.renderExchangeSection();
                
                                if (!silent) {
                    window.notifications.show('تم جلب أحدث أسعار الصرف بنجاح', 'success');
                }
            } catch (error) {
                if (!silent) {
                    window.notifications.show('فشل في جلب الأسعار. الرجاء المحاولة لاحقاً', 'error');
                }
                console.error('Error fetching exchange rates:', error);
            }
        }, 1500);
    },
    
    // تحويل العملة
    convertCurrency: function() {
        const amount = parseFloat(document.getElementById('convert-amount').value);
        const fromCurrency = document.getElementById('convert-from').value;
        const toCurrency = document.getElementById('convert-to').value;
        
        if (!amount || amount <= 0) {
            window.notifications.show('الرجاء إدخال مبلغ صحيح', 'error');
            return;
        }
        
        if (fromCurrency === toCurrency) {
            document.getElementById('conversion-result').innerHTML = `
                <div class="text-center">
                    <h4>${amount.toFixed(2)} ${fromCurrency}</h4>
                    <small>نفس العملة - لا يوجد تحويل</small>
                </div>
            `;
            document.getElementById('conversion-result').style.display = 'block';
            return;
        }
        
        let result;
        if (this.data.exchangeRates[fromCurrency] && this.data.exchangeRates[fromCurrency][toCurrency]) {
            // تحويل مباشر
            const rate = this.data.exchangeRates[fromCurrency][toCurrency];
            result = amount * rate;
        } else if (this.data.exchangeRates[toCurrency] && this.data.exchangeRates[toCurrency][fromCurrency]) {
            // تحويل عكسي
            const rate = 1 / this.data.exchangeRates[toCurrency][fromCurrency];
            result = amount * rate;
        } else {
            // استخدام الدولار كوسيط
            if (fromCurrency !== 'USD' && toCurrency !== 'USD') {
                const toUsd = amount * (1 / this.data.exchangeRates[fromCurrency]?.EGP || 1) * (this.data.exchangeRates.USD?.EGP || 1);
                result = toUsd * this.data.exchangeRates.USD?.[toCurrency] || 0;
            } else {
                window.notifications.show('لا يوجد سعر صرف متاح لهذه العملة', 'error');
                return;
            }
        }
        
        if (result) {
            const fromCurrencyObj = this.data.currencies.find(c => c.code === fromCurrency);
            const toCurrencyObj = this.data.currencies.find(c => c.code === toCurrency);
            
            document.getElementById('conversion-result').innerHTML = `
                <div class="text-center">
                    <h4>${amount.toFixed(2)} ${fromCurrencyObj?.symbol || fromCurrency}</h4>
                    <div class="my-2">
                        <i class="fas fa-arrow-down"></i>
                    </div>
                    <h3 class="text-primary">${result.toFixed(2)} ${toCurrencyObj?.symbol || toCurrency}</h3>
                    <small>${toCurrencyObj?.name || toCurrency}</small>
                </div>
            `;
            document.getElementById('conversion-result').style.display = 'block';
        } else {
            window.notifications.show('لا يمكن إجراء التحويل. الرجاء تحديث أسعار الصرف', 'error');
        }
    },
    
    // تصدير الأسعار
    exportRates: function() {
        const dataStr = JSON.stringify({
            exchangeRates: this.data.exchangeRates,
            lastUpdate: new Date().toISOString(),
            history: this.data.rateHistory
        }, null, 2);
        
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `exchange-rates-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        window.notifications.show('تم تصدير بيانات أسعار الصرف', 'success');
    },
    
    // إغلاق النافذة المنبثقة
    closeModal: function() {
        const modal = document.getElementById('updateRatesModal');
        if (modal) {
            modal.remove();
        }
    },
    
    // دالة مساعدة: الحصول على سعر صرف
    getExchangeRate: function(fromCurrency, toCurrency) {
        if (fromCurrency === toCurrency) return 1;
        
        if (this.data.exchangeRates[fromCurrency] && this.data.exchangeRates[fromCurrency][toCurrency]) {
            return this.data.exchangeRates[fromCurrency][toCurrency];
        }
        
        if (this.data.exchangeRates[toCurrency] && this.data.exchangeRates[toCurrency][fromCurrency]) {
            return 1 / this.data.exchangeRates[toCurrency][fromCurrency];
        }
        
        // محاولة استخدام الدولار كوسيط
        if (this.data.exchangeRates[fromCurrency]?.USD && this.data.exchangeRates.USD?.[toCurrency]) {
            return this.data.exchangeRates[fromCurrency].USD * this.data.exchangeRates.USD[toCurrency];
        }
        
        return null;
    },
    
    // تحويل مبلغ بين العملات
    convertAmount: function(amount, fromCurrency, toCurrency) {
        const rate = this.getExchangeRate(fromCurrency, toCurrency);
        if (rate === null) {
            console.warn(`No exchange rate found from ${fromCurrency} to ${toCurrency}`);
            return amount;
        }
        return amount * rate;
    }
};