/**
 * نظام إدارة الرواتب - الأدوات المساعدة
 * الإصدار 3.0.0
 */

window.Utils = {
    // =========== تنسيق البيانات ===========
    
    /**
     * تنسيق رقم مع الفواصل والعملة
     */
    formatNumber(number, options = {}) {
        if (number === null || number === undefined) return '0.00';
        
        const defaults = {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            useGrouping: true
        };
        
        const settings = { ...defaults, ...options };
        
        try {
            return parseFloat(number).toLocaleString('ar-SA', settings);
        } catch (error) {
            console.error('❌ خطأ في تنسيق الرقم:', error);
            return number.toString();
        }
    },
    
    /**
     * تنسيق العملة
     */
    formatCurrency(amount, currencyCode = 'SAR', showSymbol = true) {
        if (amount === null || amount === undefined) amount = 0;
        
        const amountFormatted = this.formatNumber(amount);
        const symbol = showSymbol ? this.getCurrencySymbol(currencyCode) : currencyCode;
        
        // الترتيب حسب اتجاه اللغة العربية
        return `${amountFormatted} ${symbol}`;
    },
    
    /**
     * الحصول على رمز العملة
     */
    getCurrencySymbol(currencyCode) {
        const symbols = APP_CONFIG.systems.saudi.currencySymbol || '﷼';
        
        const currencySymbols = {
            'SAR': symbols, // الريال السعودي
            'USD': '$',     // الدولار الأمريكي
            'EGP': 'ج.م',   // الجنيه المصري
            'EUR': '€',     // اليورو
            'GBP': '£'      // الجنيه الإسترليني
        };
        
        return currencySymbols[currencyCode] || currencyCode;
    },
    
    /**
     * تنسيق التاريخ
     */
    formatDate(dateInput, format = 'dd/MM/yyyy') {
        if (!dateInput) return '';
        
        let date;
        if (typeof dateInput === 'string') {
            date = new Date(dateInput);
        } else if (dateInput instanceof Date) {
            date = dateInput;
        } else {
            return '';
        }
        
        if (isNaN(date.getTime())) return '';
        
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        
        switch (format) {
            case 'dd/MM/yyyy':
                return `${day}/${month}/${year}`;
            case 'yyyy-MM-dd':
                return `${year}-${month}-${day}`;
            case 'dd MMMM yyyy':
                const monthNames = [
                    'يناير', 'فبراير', 'مارس', 'إبريل', 'مايو', 'يونيو',
                    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
                ];
                return `${day} ${monthNames[date.getMonth()]} ${year}`;
            case 'dd/MM/yyyy HH:mm':
                return `${day}/${month}/${year} ${hours}:${minutes}`;
            case 'HH:mm dd/MM/yyyy':
                return `${hours}:${minutes} ${day}/${month}/${year}`;
            default:
                return date.toLocaleDateString('ar-SA');
        }
    },
    
    /**
     * الحصول على اسم الشهر العربي
     */
    getArabicMonthName(monthIndex) {
        const months = [
            'يناير', 'فبراير', 'مارس', 'إبريل', 'مايو', 'يونيو',
            'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
        ];
        return months[monthIndex] || '';
    },
    
    /**
     * الحصول على الفرق بالأيام بين تاريخين
     */
    getDaysBetween(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },
    
    // =========== تحويل العملات ===========
    
    /**
     * تحويل العملات
     */
    convertCurrency(amount, fromCurrency, toCurrency, rates = null) {
        if (fromCurrency === toCurrency) return amount;
        
        const exchangeRates = rates || window.AppState?.exchangeRates || APP_CONFIG.exchangeRates.defaultRates;
        
        try {
            // البحث في المصفوفة الجديدة
            if (Array.isArray(exchangeRates)) {
                const rateObj = exchangeRates.find(rate => 
                    rate.from === fromCurrency && rate.to === toCurrency
                );
                if (rateObj && rateObj.rate) {
                    return amount * rateObj.rate;
                }
            }
            // البحث في الكائن القديم
            else if (exchangeRates[fromCurrency] && exchangeRates[fromCurrency][toCurrency]) {
                return amount * exchangeRates[fromCurrency][toCurrency];
            }
            
            console.warn(`⚠️ سعر الصرف ${fromCurrency} → ${toCurrency} غير موجود`);
            return amount;
            
        } catch (error) {
            console.error('❌ خطأ في تحويل العملة:', error);
            return amount;
        }
    },
    
    /**
     * تحويل الرواتب حسب العملة المتفق عليها
     */
    convertSalary(salaryData, targetCurrency = null) {
        if (!salaryData) return salaryData;
        
        const target = targetCurrency || salaryData.paymentCurrency || salaryData.contractCurrency;
        
        if (salaryData.contractCurrency === target) {
            return { ...salaryData, convertedSalary: salaryData.baseSalary };
        }
        
        const convertedAmount = this.convertCurrency(
            salaryData.baseSalary,
            salaryData.contractCurrency,
            target,
            window.AppState?.exchangeRates
        );
        
        return {
            ...salaryData,
            convertedSalary: convertedAmount,
            exchangeRateUsed: this.getExchangeRate(
                salaryData.contractCurrency,
                target,
                window.AppState?.exchangeRates
            )
        };
    },
    
    /**
     * الحصول على سعر الصرف
     */
    getExchangeRate(fromCurrency, toCurrency, rates = null) {
        const exchangeRates = rates || window.AppState?.exchangeRates || APP_CONFIG.exchangeRates.defaultRates;
        
        try {
            if (Array.isArray(exchangeRates)) {
                const rateObj = exchangeRates.find(rate => 
                    rate.from === fromCurrency && rate.to === toCurrency
                );
                return rateObj ? rateObj.rate : 1;
            } else if (exchangeRates[fromCurrency] && exchangeRates[fromCurrency][toCurrency]) {
                return exchangeRates[fromCurrency][toCurrency];
            }
            
            return 1;
        } catch (error) {
            console.error('❌ خطأ في الحصول على سعر الصرف:', error);
            return 1;
        }
    },
    
    // =========== حسابات الرواتب ===========
    
    /**
     * حساب التأمينات الاجتماعية السعودية
     */
    calculateSaudiInsurance(grossSalary, isSaudi = true) {
        const system = APP_CONFIG.systems.saudi.insurance;
        
        if (isSaudi) {
            // للموظف السعودي
            const insurableSalary = Math.min(grossSalary, system.saudiEmployee.max);
            const employeeShare = insurableSalary * system.saudiEmployee.rate;
            const employerShare = insurableSalary * system.employer.rate;
            
            return {
                employee: employeeShare,
                employer: employerShare,
                total: employeeShare + employerShare,
                insurableSalary: insurableSalary,
                maxInsurable: system.saudiEmployee.max
            };
        } else {
            // للموظف غير السعودي
            const insurableSalary = Math.min(grossSalary, system.employer.max);
            const employerShare = insurableSalary * system.nonSaudiEmployee.rate;
            
            return {
                employee: 0,
                employer: employerShare,
                total: employerShare,
                insurableSalary: insurableSalary,
                maxInsurable: system.employer.max
            };
        }
    },
    
    /**
     * حساب التأمينات الاجتماعية المصرية
     */
    calculateEgyptInsurance(grossSalary) {
        const system = APP_CONFIG.systems.egypt.insurance;
        
        // تحديد الراتب التأميني
        let insurableSalary = grossSalary;
        if (grossSalary < system.employee.min) {
            insurableSalary = system.employee.min;
        } else if (grossSalary > system.employee.max) {
            insurableSalary = system.employee.max;
        }
        
        const employeeShare = insurableSalary * system.employee.rate;
        const employerShare = insurableSalary * system.employer.rate;
        
        return {
            employee: employeeShare,
            employer: employerShare,
            total: employeeShare + employerShare,
            insurableSalary: insurableSalary,
            minInsurable: system.employee.min,
            maxInsurable: system.employee.max
        };
    },
    
    /**
     * حساب الضريبة المصرية
     */
    calculateEgyptTax(annualSalary) {
        const taxSystem = APP_CONFIG.systems.egypt.tax;
        
        // وعاء الضريبة (بعد خصم الإعفاء)
        const taxableIncome = Math.max(annualSalary - taxSystem.freeAmount, 0);
        
        let tax = 0;
        let previousLimit = 0;
        
        for (const bracket of taxSystem.brackets) {
            if (taxableIncome > bracket.from) {
                const bracketAmount = Math.min(taxableIncome, bracket.to) - Math.max(previousLimit, bracket.from);
                if (bracketAmount > 0) {
                    tax += bracketAmount * bracket.rate;
                }
                previousLimit = bracket.to;
            }
        }
        
        // الضريبة الشهرية
        const monthlyTax = tax / 12;
        
        return {
            annualTax: tax,
            monthlyTax: monthlyTax,
            taxableIncome: taxableIncome,
            freeAmount: taxSystem.freeAmount,
            annualSalary: annualSalary
        };
    },
    
    /**
     * حساب نهاية الخدمة السعودية
     */
    calculateSaudiEndOfService(serviceYears, averageSalary) {
        if (serviceYears <= 0) return 0;
        
        let compensation = 0;
        
        if (serviceYears <= 5) {
            // نصف الراتب لكل سنة
            compensation = (averageSalary * serviceYears) / 2;
        } else {
            // نصف الراتب للسنوات الخمس الأولى + راتب كامل للسنوات الباقية
            compensation = (averageSalary * 5) / 2;
            compensation += averageSalary * (serviceYears - 5);
        }
        
        return compensation;
    },
    
    /**
     * حساب نهاية الخدمة المصرية
     */
    calculateEgyptEndOfService(serviceYears, basicSalary) {
        if (serviceYears < 1) return 0;
        
        let factor;
        if (serviceYears <= 5) {
            factor = APP_CONFIG.systems.egypt.endOfService.factors['1-5'] || 0.5;
        } else if (serviceYears <= 10) {
            factor = APP_CONFIG.systems.egypt.endOfService.factors['6-10'] || 0.75;
        } else {
            factor = APP_CONFIG.systems.egypt.endOfService.factors['10+'] || 1;
        }
        
        return (basicSalary * serviceYears * factor) / 12;
    },
    
    /**
     * حساب الراتب الصافي
     */
    calculateNetSalary(grossSalary, deductions = []) {
        let totalDeductions = 0;
        
        deductions.forEach(deduction => {
            if (deduction.amount) {
                totalDeductions += deduction.amount;
            }
        });
        
        return Math.max(grossSalary - totalDeductions, 0);
    },
    
    /**
     * حساب قيمة الساعة
     */
    calculateHourlyRate(monthlySalary, hoursPerDay = 8, daysPerMonth = 22) {
        const monthlyHours = hoursPerDay * daysPerMonth;
        return monthlySalary / monthlyHours;
    },
    
    /**
     * حساب قيمة اليوم
     */
    calculateDailyRate(monthlySalary, daysPerMonth = 22) {
        return monthlySalary / daysPerMonth;
    },
    
    // =========== معالجة النصوص ===========
    
    /**
     * تقصير النص وإضافة نقاط
     */
    truncateText(text, maxLength = 50) {
        if (!text || text.length <= maxLength) return text;
        
        return text.substring(0, maxLength) + '...';
    },
    
    /**
     * تحويل النص إلى حالة العنوان
     */
    toTitleCase(text) {
        if (!text) return '';
        
        return text
            .toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    },
    
    /**
     * إزالة المسافات الزائدة
     */
    normalizeSpaces(text) {
        if (!text) return '';
        return text.replace(/\s+/g, ' ').trim();
    },
    
    // =========== التحقق والتحويل ===========
    
    /**
     * التحقق من صحة البريد الإلكتروني
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    /**
     * التحقق من صحة رقم الهاتف
     */
    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
        return phoneRegex.test(phone);
    },
    
    /**
     * التحقق من صحة الرقم الوطني السعودي
     */
    isValidSaudiId(id) {
        if (!id || id.length !== 10) return false;
        
        // التحقق من أن جميع الأحرف أرقام
        if (!/^\d+$/.test(id)) return false;
        
        // خوارزمية التحقق من الرقم الوطني السعودي
        let sum = 0;
        for (let i = 0; i < 9; i++) {
            const digit = parseInt(id.charAt(i));
            if (i % 2 === 0) {
                const doubled = digit * 2;
                sum += doubled > 9 ? doubled - 9 : doubled;
            } else {
                sum += digit;
            }
        }
        
        const checkDigit = (10 - (sum % 10)) % 10;
        return checkDigit === parseInt(id.charAt(9));
    },
    
    /**
     * تحويل النص إلى رقم
     */
    parseNumber(value, defaultValue = 0) {
        if (value === null || value === undefined || value === '') return defaultValue;
        
        if (typeof value === 'number') return value;
        
        // إزالة الفواصل والمسافات
        const cleaned = value.toString().replace(/[^\d.-]/g, '');
        
        const number = parseFloat(cleaned);
        return isNaN(number) ? defaultValue : number;
    },
    
    /**
     * تحويل التاريخ من نص إلى كائن Date
     */
    parseDate(dateString, format = 'dd/MM/yyyy') {
        if (!dateString) return null;
        
        if (dateString instanceof Date) return dateString;
        
        try {
            if (format === 'dd/MM/yyyy') {
                const parts = dateString.split('/');
                if (parts.length === 3) {
                    return new Date(parts[2], parts[1] - 1, parts[0]);
                }
            } else if (format === 'yyyy-MM-dd') {
                return new Date(dateString);
            }
            
            // محاولة التحويل التلقائي
            return new Date(dateString);
        } catch (error) {
            console.error('❌ خطأ في تحليل التاريخ:', error);
            return null;
        }
    },
    
    // =========== وظائف المصفوفات والكائنات ===========
    
    /**
     * فرز المصفوفات حسب خاصية معينة
     */
    sortBy(array, property, ascending = true) {
        if (!Array.isArray(array)) return [];
        
        return array.slice().sort((a, b) => {
            let aValue = a[property];
            let bValue = b[property];
            
            // معالجة القيم النصية
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }
            
            if (aValue < bValue) return ascending ? -1 : 1;
            if (aValue > bValue) return ascending ? 1 : -1;
            return 0;
        });
    },
    
    /**
     * تصفية المصفوفات
     */
    filterBy(array, filters = {}) {
        if (!Array.isArray(array)) return [];
        
        return array.filter(item => {
            for (const [key, value] of Object.entries(filters)) {
                if (value === undefined || value === null) continue;
                
                if (Array.isArray(value)) {
                    if (!value.includes(item[key])) return false;
                } else if (item[key] !== value) {
                    return false;
                }
            }
            return true;
        });
    },
    
    /**
     * البحث في المصفوفات
     */
    searchInArray(array, searchTerm, properties = []) {
        if (!Array.isArray(array) || !searchTerm) return array;
        
        const term = searchTerm.toLowerCase().trim();
        
        return array.filter(item => {
            for (const prop of properties) {
                if (item[prop] && item[prop].toString().toLowerCase().includes(term)) {
                    return true;
                }
            }
            return false;
        });
    },
    
    /**
     * تجميع البيانات
     */
    groupBy(array, property) {
        if (!Array.isArray(array)) return {};
        
        return array.reduce((groups, item) => {
            const key = item[property];
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(item);
            return groups;
        }, {});
    },
    
    // =========== وظائف التخزين والملفات ===========
    
    /**
     * تنزيل البيانات كملف
     */
    downloadFile(content, fileName, type = 'application/json') {
        try {
            const blob = new Blob([content], { type });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            
            setTimeout(() => {
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            }, 100);
            
            return true;
        } catch (error) {
            console.error('❌ خطأ في تنزيل الملف:', error);
            return false;
        }
    },
    
    /**
     * قراءة ملف نصي
     */
    readTextFile(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error('لم يتم تحديد ملف'));
                return;
            }
            
            const reader = new FileReader();
            
            reader.onload = (event) => {
                resolve(event.target.result);
            };
            
            reader.onerror = (error) => {
                reject(error);
            };
            
            reader.readAsText(file);
        });
    },
    
    /**
     * قراءة ملف Excel
     */
    async readExcelFile(file) {
        try {
            const data = await this.readTextFile(file);
            
            // استخدام مكتبة xlsx إذا كانت متوفرة
            if (window.XLSX) {
                const workbook = XLSX.read(data, { type: 'binary' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                return XLSX.utils.sheet_to_json(firstSheet);
            }
            
            // تنفيذ بدائي لقراءة CSV
            return this.parseCSV(data);
        } catch (error) {
            console.error('❌ خطأ في قراءة ملف Excel:', error);
            throw error;
        }
    },
    
    /**
     * تحليل CSV
     */
    parseCSV(csvText, delimiter = ',') {
        const lines = csvText.split('\n');
        const headers = lines[0].split(delimiter).map(h => h.trim());
        
        return lines.slice(1).map(line => {
            const values = line.split(delimiter);
            const obj = {};
            
            headers.forEach((header, index) => {
                obj[header] = values[index] ? values[index].trim() : '';
            });
            
            return obj;
        }).filter(row => Object.values(row).some(value => value !== ''));
    },
    
    // =========== وظائف التهيئة والتحميل ===========
    
    /**
     * إنشاء معرف فريد
     */
    generateId(prefix = '') {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 11);
        return `${prefix}${timestamp}${random}`;
    },
    
    /**
     * إضافة تأخير
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    
    /**
     * تحميل قالب HTML
     */
    async loadTemplate(templateName) {
        try {
            // البحث في المسارات الممكنة
            const paths = [
                `templates/${templateName}.html`,
                `modules/templates/${templateName}.html`,
                `${templateName}.html`
            ];
            
            for (const path of paths) {
                try {
                    const response = await fetch(path);
                    if (response.ok) {
                        return await response.text();
                    }
                } catch (error) {
                    // تجاهل الخطأ والمحاولة بالمسار التالي
                    continue;
                }
            }
            
            throw new Error(`لم يتم العثور على القالب: ${templateName}`);
        } catch (error) {
            console.error('❌ خطأ في تحميل القالب:', error);
            return `<div class="alert alert-danger">خطأ في تحميل القالب: ${templateName}</div>`;
        }
    },
    
    // =========== وظائف التحسين ===========
    
    /**
     * تجنب التنفيذ المتكرر (debounce)
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * تقييد عدد المرات (throttle)
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    /**
     * قياس وقت التنفيذ
     */
    measureTime(label, func) {
        const start = performance.now();
        const result = func();
        const end = performance.now();
        
        console.log(`⏱️ ${label}: ${(end - start).toFixed(2)}ms`);
        return result;
    }
};

// جعل الدوال متاحة بشكل مختصر
window.formatNumber = (num, options) => Utils.formatNumber(num, options);
window.formatCurrency = (amount, currency, showSymbol) => Utils.formatCurrency(amount, currency, showSymbol);
window.formatDate = (date, format) => Utils.formatDate(date, format);
window.convertCurrency = (amount, from, to, rates) => Utils.convertCurrency(amount, from, to, rates);
window.generateId = (prefix) => Utils.generateId(prefix);