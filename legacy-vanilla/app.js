/**
 * MILTON Freelance Invoice Generator - Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    let invoiceItems = [];
    let categoriesList = ['Development', 'Design', 'Integration', 'Maintenance', 'Consulting'];
    let savedInvoices = [];
    let currentInvoiceId = null; // Track if we are editing an existing saved invoice

    // Spreadsheet state variables
    let spreadsheetSearch = '';
    let spreadsheetStatusFilter = 'All';
    let spreadsheetStartDate = '';
    let spreadsheetEndDate = '';
    let spreadsheetSortCol = 'invoiceNumber';
    let spreadsheetSortDesc = false;
    let googleSheetUrl = localStorage.getItem('milton_gsheet_url') || 'https://script.google.com/macros/s/AKfycbzXaHfjbQP3HW6mATay3KZi7UcZsb0AoUc6lcIJs36bAyzwiS7SoQ5JLTXgOXnuNZ_-6A/exec';

    // Backend Auth State
    const BACKEND_URL = 'http://127.0.0.1:5000/api';
    let authToken = localStorage.getItem('milton_auth_token') || '';

    // --- SERVICE PRESETS ---
    const PRESETS = {
        'web-dev': {
            description: 'Full-Stack Responsive Web Application Development (React & Node.js)',
            category: 'Development',
            qty: 1,
            rate: 45000
        },
        'app-dev': {
            description: 'ByTechX Hybrid Mobile App Development (React Native, iOS & Android)',
            category: 'Development',
            qty: 1,
            rate: 65000
        },
        'ui-ux': {
            description: 'Figma UI/UX Interface Design & Interactive Prototyping (10 Screens)',
            category: 'Design',
            qty: 1,
            rate: 20000
        },
        'api-int': {
            description: 'REST API Integration, Database Architecture Setup, & Cloud Deployment',
            category: 'Integration',
            qty: 1,
            rate: 15000
        },
        'maintenance': {
            description: 'Monthly Maintenance, Bug Fixes, & Performance Optimization Agreement',
            category: 'Maintenance',
            qty: 12,
            rate: 3500
        }
    };

    // --- DOM ELEMENT REFERENCES ---
    // Forms & Inputs
    const form = document.getElementById('invoice-generator-form');
    const invoiceNumInput = document.getElementById('invoice-number');
    const projectNameInput = document.getElementById('project-name');
    const issueDateInput = document.getElementById('issue-date');
    const dueDateInput = document.getElementById('due-date');
    const senderNameInput = document.getElementById('sender-name');
    const senderEmailInput = document.getElementById('sender-email');
    const senderPhoneInput = document.getElementById('sender-phone');
    const senderAddressInput = document.getElementById('sender-address');
    const clientNameInput = document.getElementById('client-name');
    const clientEmailInput = document.getElementById('client-email');
    const clientPhoneInput = document.getElementById('client-phone');
    const clientAddressInput = document.getElementById('client-address');
    const currencySelect = document.getElementById('currency-select');
    const discountValInput = document.getElementById('discount-value');
    const discountTypeSelect = document.getElementById('discount-type');
    const bankNameInput = document.getElementById('bank-name');
    const bankAccountInput = document.getElementById('bank-account');
    const bankIfscInput = document.getElementById('bank-ifsc');
    const paymentUpiInput = document.getElementById('payment-upi');
    const paymentUpiAppInput = document.getElementById('payment-upi-app');
    const termsInput = document.getElementById('terms-conditions');
    const invoiceStatusSelect = document.getElementById('invoice-status');
    const showStatusStampCheckbox = document.getElementById('show-status-stamp');
    const paymentMethodSelect = document.getElementById('payment-method-select');
    const paymentDateInput = document.getElementById('payment-date');


    // Container Nodes
    const itemsContainer = document.getElementById('invoice-items-container');
    const prevTableBody = document.getElementById('prev-invoice-table-body');
    const historyTableBody = document.getElementById('history-table-body');

    // Preview Targets
    const prevSenderName = document.getElementById('prev-sender-name');
    const prevSenderEmail = document.getElementById('prev-sender-email');
    const prevSenderPhone = document.getElementById('prev-sender-phone');
    const prevSenderAddress = document.getElementById('prev-sender-address');
    const prevInvoiceNumber = document.getElementById('prev-invoice-number');
    const prevIssueDate = document.getElementById('prev-issue-date');
    const prevDueDate = document.getElementById('prev-due-date');
    const prevClientName = document.getElementById('prev-client-name');
    const prevClientAddress = document.getElementById('prev-client-address');
    const prevClientEmail = document.getElementById('prev-client-email');
    const prevClientPhone = document.getElementById('prev-client-phone');
    const prevProjectName = document.getElementById('prev-project-name');
    const prevPaymentDetailsTable = document.getElementById('prev-payment-details-table');
    const prevTerms = document.getElementById('prev-terms-conditions');
    const prevSubtotal = document.getElementById('prev-subtotal');
    const prevSignatureName = document.getElementById('prev-signature-name');
    const prevDiscountContainer = document.getElementById('prev-discount-container');
    const prevDiscountRate = document.getElementById('prev-discount-rate');
    const prevDiscount = document.getElementById('prev-discount');
    const prevGrandTotal = document.getElementById('prev-grand-total');
    const prevStatusStamp = document.getElementById('prev-status-stamp');

    // Dashboard Cards
    const statTotalInvoiced = document.getElementById('stat-total-invoiced');
    const statInvoiceCount = document.getElementById('stat-invoice-count');
    const statReceivedPayments = document.getElementById('stat-received-payments');
    const statPendingPayments = document.getElementById('stat-pending-payments');

    // Interactive Buttons
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const resetFormBtn = document.getElementById('reset-form-btn');
    const addItemBtn = document.getElementById('add-item-btn');
    const printInvoiceBtn = document.getElementById('print-invoice-btn');
    const printPreviewTopBtn = document.getElementById('print-preview-top-btn');
    const exportBackupBtn = document.getElementById('export-backup-btn');
    const importBackupBtn = document.getElementById('import-backup-btn');
    const importFileInput = document.getElementById('import-file-input');

    // --- INITIALIZATION & DEFAULT VALUE RUNS ---
    function initMobileTabs() {
        const workspaceGrid = document.querySelector('.workspace-grid');
        const tabButtons = document.querySelectorAll('.tab-btn');
        if (!workspaceGrid || tabButtons.length === 0) return;

        // Default mobile state
        workspaceGrid.classList.add('show-editor');

        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                tabButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const targetTab = btn.getAttribute('data-tab');
                if (targetTab === 'preview') {
                    workspaceGrid.classList.remove('show-editor');
                    workspaceGrid.classList.add('show-preview');
                } else {
                    workspaceGrid.classList.remove('show-preview');
                    workspaceGrid.classList.add('show-editor');
                }
            });
        });
    }

    function switchToEditorTab() {
        const editorTabBtn = document.querySelector('.tab-btn[data-tab="editor"]');
        if (editorTabBtn) {
            editorTabBtn.click();
        }
    }

    function init() {
        checkAuthentication();
        setDefaultDates();
        generateInvoiceNumber();
        initTheme();
        initMobileTabs();
        initSyncSettings();

        // Add 1 default row to get started
        addInvoiceItemRow('', 'Development', 1, 0);

        // Bind interactive event listeners
        bindEvents();
        updateLivePreview();
    }

    function setDefaultDates() {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        
        issueDateInput.value = `${yyyy}-${mm}-${dd}`;

        // Due date: + 15 days default
        const dueDate = new Date();
        dueDate.setDate(today.getDate() + 15);
        const dy = dueDate.getFullYear();
        const dm = String(dueDate.getMonth() + 1).padStart(2, '0');
        const dd_due = String(dueDate.getDate()).padStart(2, '0');
        dueDateInput.value = `${dy}-${dm}-${dd_due}`;
    }

    function generateInvoiceNumber() {
        const today = new Date();
        const y = String(today.getFullYear()).slice(-2);
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const d = String(today.getDate()).padStart(2, '0');
        
        // Load count of invoices generated today to create index
        const todayPrefix = `BTX-${y}${m}${d}`;
        const matchCount = savedInvoices.filter(inv => inv.invoiceNumber && inv.invoiceNumber.startsWith(todayPrefix)).length;
        const indexStr = String(matchCount + 1).padStart(2, '0');
        
        invoiceNumInput.value = `${todayPrefix}-${indexStr}`;
    }

    // --- THEME SUPPORT ---
    function initTheme() {
        const cachedTheme = localStorage.getItem('milton_theme') || 'light';
        document.documentElement.setAttribute('data-theme', cachedTheme);
        updateThemeIcon(cachedTheme);
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('milton_theme', newTheme);
        updateThemeIcon(newTheme);
    }

    function updateThemeIcon(theme) {
        const icon = themeToggleBtn.querySelector('i');
        if (theme === 'light') {
            icon.className = 'fa-solid fa-moon';
            themeToggleBtn.title = 'Switch to Dark Mode';
        } else {
            icon.className = 'fa-solid fa-sun';
            themeToggleBtn.title = 'Switch to Light Mode';
        }
    }

    function addNewCategory(newCat) {
        const clean = newCat.trim();
        if (!clean) return;
        if (!categoriesList.includes(clean)) {
            categoriesList.push(clean);
        }
        
        // Rebuild all row select options to sync them
        const selects = document.querySelectorAll('.item-category');
        selects.forEach(selectEl => {
            const currentVal = selectEl.value;
            let optionsHTML = '';
            categoriesList.forEach(c => {
                optionsHTML += `<option value="${c}" ${currentVal === c ? 'selected' : ''}>${c}</option>`;
            });
            optionsHTML += `<option value="__custom__" style="color: var(--primary-color); font-weight: bold;">+ Custom Category...</option>`;
            selectEl.innerHTML = optionsHTML;
        });
    }

    // --- ITEM ROW MANAGEMENT ---
    function addInvoiceItemRow(desc = '', cat = 'Development', qty = 1, rate = 0) {
        // Ensure category is in global list
        if (cat && !categoriesList.includes(cat)) {
            categoriesList.push(cat);
        }

        const itemId = 'row_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        const itemObj = { id: itemId, description: desc, category: cat, qty: parseFloat(qty) || 1, rate: parseFloat(rate) || 0 };
        invoiceItems.push(itemObj);

        const itemRowDiv = document.createElement('div');
        itemRowDiv.className = 'item-row-edit';
        itemRowDiv.id = itemId;

        // Build category options
        let optionsHTML = '';
        categoriesList.forEach(c => {
            optionsHTML += `<option value="${c}" ${cat === c ? 'selected' : ''}>${c}</option>`;
        });
        optionsHTML += `<option value="__custom__" style="color: var(--primary-color); font-weight: bold;">+ Custom Category...</option>`;

        itemRowDiv.innerHTML = `
            <input type="text" class="item-desc" placeholder="Item description / service details" value="${desc}" required>
            <select class="item-category">
                ${optionsHTML}
            </select>
            <input type="number" class="item-qty" placeholder="Qty" min="0" step="any" value="${qty}" required>
            <input type="number" class="item-rate" placeholder="Rate" min="0" step="any" value="${rate}" required>
            <div class="item-total-val font-semibold">₹0.00</div>
            <button type="button" class="delete-row-btn" title="Remove item"><i class="fa-solid fa-trash-can"></i></button>
        `;

        // Bind inner event listeners
        itemRowDiv.querySelector('.item-desc').addEventListener('input', (e) => {
            itemObj.description = e.target.value;
            updateLivePreview();
        });
        itemRowDiv.querySelector('.item-category').addEventListener('change', (e) => {
            const selectEl = e.target;
            if (selectEl.value === '__custom__') {
                const customCat = prompt('Enter custom category name:');
                if (customCat && customCat.trim()) {
                    const cleanCat = customCat.trim();
                    addNewCategory(cleanCat);
                    selectEl.value = cleanCat;
                    itemObj.category = cleanCat;
                } else {
                    selectEl.value = itemObj.category; // Revert
                }
            } else {
                itemObj.category = selectEl.value;
            }
            updateLivePreview();
        });
        itemRowDiv.querySelector('.item-qty').addEventListener('input', (e) => {
            itemObj.qty = parseFloat(e.target.value) || 0;
            updateLivePreview();
        });
        itemRowDiv.querySelector('.item-rate').addEventListener('input', (e) => {
            itemObj.rate = parseFloat(e.target.value) || 0;
            updateLivePreview();
        });
        itemRowDiv.querySelector('.delete-row-btn').addEventListener('click', () => {
            removeInvoiceItemRow(itemId);
        });

        itemsContainer.appendChild(itemRowDiv);
        updateLivePreview();
    }

    function removeInvoiceItemRow(id) {
        // Must maintain at least one row
        if (invoiceItems.length <= 1) {
            alert('Invoice must contain at least one line item.');
            return;
        }

        invoiceItems = invoiceItems.filter(item => item.id !== id);
        const rowNode = document.getElementById(id);
        if (rowNode) rowNode.remove();
        updateLivePreview();
    }

    function clearItemRows() {
        itemsContainer.innerHTML = '';
        invoiceItems = [];
    }

    // --- FORM CALCULATIONS AND LIVE PREVIEW ---
    function formatCurrency(amount) {
        const symbol = currencySelect.value;
        const locale = symbol === '₹' ? 'en-IN' : 'en-US';
        const formattedAmount = Number(amount).toLocaleString(locale, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        return `${symbol}${formattedAmount}`;
    }

    function formatDate(dateStr) {
        if (!dateStr) return '';
        const parts = dateStr.split('-');
        if (parts.length !== 3) return dateStr;
        // Output DD-MM-YYYY
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    function syncPaymentFormFields() {
        const method = paymentMethodSelect ? paymentMethodSelect.value : 'bank';
        const bankFieldsGroup = document.getElementById('bank-fields-group');
        const upiFieldsGroup = document.getElementById('upi-fields-group');
        if (bankFieldsGroup && upiFieldsGroup) {
            if (method === 'hand') {
                bankFieldsGroup.style.display = 'none';
                upiFieldsGroup.style.display = 'none';
            } else if (method === 'upi') {
                bankFieldsGroup.style.display = 'none';
                upiFieldsGroup.style.display = 'block';
            } else { // bank
                bankFieldsGroup.style.display = 'block';
                upiFieldsGroup.style.display = 'none';
            }
        }
    }

    function updateLivePreview() {
        // 0. Update Status Stamp
        const statusVal = invoiceStatusSelect.value;
        const showStamp = showStatusStampCheckbox ? showStatusStampCheckbox.checked : true;
        
        // Handle Paid Status Logic (Disable Due Date in Form & Hide in PDF)
        const prevDueDateContainer = document.getElementById('prev-due-date-container');
        if (statusVal === 'Paid') {
            dueDateInput.disabled = true;
            dueDateInput.required = false;
            if (prevDueDateContainer) prevDueDateContainer.style.display = 'none';
        } else {
            dueDateInput.disabled = false;
            dueDateInput.required = true;
            if (prevDueDateContainer) prevDueDateContainer.style.display = 'flex';
        }
        
        if (showStamp && statusVal === 'Paid') {
            prevStatusStamp.textContent = 'PAID';
            prevStatusStamp.className = 'status-stamp stamp-paid';
            prevStatusStamp.style.display = 'block';
        } else if (showStamp && statusVal === 'Sent') {
            prevStatusStamp.textContent = 'PENDING';
            prevStatusStamp.className = 'status-stamp stamp-sent';
            prevStatusStamp.style.display = 'block';
        } else if (showStamp && statusVal === 'Unpaid') {
            prevStatusStamp.textContent = 'OVERDUE';
            prevStatusStamp.className = 'status-stamp stamp-unpaid';
            prevStatusStamp.style.display = 'block';
        } else {
            prevStatusStamp.style.display = 'none';
        }

        // 1. Meta Sync
        prevInvoiceNumber.textContent = invoiceNumInput.value || 'BTX-XXXX-XXX';
        prevIssueDate.textContent = formatDate(issueDateInput.value);
        prevDueDate.textContent = formatDate(dueDateInput.value);
        prevProjectName.textContent = projectNameInput.value || 'Untitled Development Project';

        // 2. Sender Sync
        prevSenderName.textContent = senderNameInput.value || 'ByTechX';
        if (prevSignatureName) {
            prevSignatureName.textContent = (senderNameInput.value || 'BYTECHX').toUpperCase();
        }
        const sealCenterName = document.getElementById('seal-center-name');
        if (sealCenterName) {
            sealCenterName.textContent = senderNameInput.value || 'ByTechX';
        }
        
        if (senderEmailInput.value) {
            prevSenderEmail.textContent = senderEmailInput.value;
            prevSenderEmail.style.display = 'block';
        } else {
            prevSenderEmail.style.display = 'none';
        }
        
        if (senderPhoneInput.value) {
            prevSenderPhone.textContent = senderPhoneInput.value;
            prevSenderPhone.style.display = 'block';
        } else {
            prevSenderPhone.style.display = 'none';
        }
        
        prevSenderAddress.textContent = senderAddressInput.value || '';

        // 3. Client Sync
        prevClientName.textContent = clientNameInput.value || 'Acme Client Corporation';
        prevClientAddress.textContent = clientAddressInput.value || 'Client address not specified';
        
        if (clientEmailInput.value) {
            prevClientEmail.textContent = clientEmailInput.value;
            prevClientEmail.style.display = 'block';
        } else {
            prevClientEmail.style.display = 'none';
        }
        
        if (clientPhoneInput.value) {
            prevClientPhone.textContent = clientPhoneInput.value;
            prevClientPhone.style.display = 'block';
        } else {
            prevClientPhone.style.display = 'none';
        }

        // 4. Payment details and Form sync
        syncPaymentFormFields();
        const method = paymentMethodSelect ? paymentMethodSelect.value : 'bank';
        const pDate = paymentDateInput && paymentDateInput.value ? formatDate(paymentDateInput.value) : '';
        let paymentHTML = '';

        if (method === 'hand') {
            paymentHTML = `
                <tr>
                    <td class="lbl">Payment Method:</td>
                    <td class="val font-semibold">By Hand</td>
                </tr>
            `;
            if (pDate) {
                paymentHTML += `
                    <tr>
                        <td class="lbl">Payment Date:</td>
                        <td class="val">${pDate}</td>
                    </tr>
                `;
            }
        } else if (method === 'upi') {
            const upiApp = paymentUpiAppInput ? paymentUpiAppInput.value || 'Not provided' : 'Not provided';
            const upiVal = paymentUpiInput.value || 'Not provided';
            paymentHTML = `
                <tr>
                    <td class="lbl">Payment Method:</td>
                    <td class="val font-semibold">UPI Apps</td>
                </tr>
                <tr>
                    <td class="lbl">UPI App Name:</td>
                    <td class="val">${upiApp}</td>
                </tr>
                <tr>
                    <td class="lbl">UPI ID:</td>
                    <td class="val text-primary-color font-bold">${upiVal}</td>
                </tr>
            `;
            if (pDate) {
                paymentHTML += `
                    <tr>
                        <td class="lbl">Payment Date:</td>
                        <td class="val">${pDate}</td>
                    </tr>
                `;
            }
        } else { // bank
            const bName = bankNameInput.value || 'Not provided';
            const bAcc = bankAccountInput.value || 'Not provided';
            const bIfsc = bankIfscInput.value || 'Not provided';
            paymentHTML = `
                <tr>
                    <td class="lbl">Payment Method:</td>
                    <td class="val font-semibold">Bank Transfer</td>
                </tr>
                <tr>
                    <td class="lbl">Bank Name:</td>
                    <td class="val">${bName}</td>
                </tr>
                <tr>
                    <td class="lbl">A/C Number:</td>
                    <td class="val font-semibold">${bAcc}</td>
                </tr>
                <tr>
                    <td class="lbl">IFSC Code:</td>
                    <td class="val">${bIfsc}</td>
                </tr>
            `;
            if (pDate) {
                paymentHTML += `
                    <tr>
                        <td class="lbl">Payment Date:</td>
                        <td class="val">${pDate}</td>
                    </tr>
                `;
            }
        }
        
        if (prevPaymentDetailsTable) {
            prevPaymentDetailsTable.innerHTML = paymentHTML;
        }





        // 5. Terms & notes
        prevTerms.textContent = termsInput.value || '';

        // 6. Dynamic Table Rows and Calculations
        prevTableBody.innerHTML = '';
        let subtotal = 0;

        invoiceItems.forEach((item, index) => {
            const itemTotal = item.qty * item.rate;
            subtotal += itemTotal;

            // Sync with form row total label
            const rowNode = document.getElementById(item.id);
            if (rowNode) {
                const totalValEl = rowNode.querySelector('.item-total-val');
                if (totalValEl) {
                    totalValEl.textContent = formatCurrency(itemTotal);
                }
            }

            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="col-number">${index + 1}</td>
                <td class="col-description font-semibold">${item.description || 'Service line item description'}</td>
                <td class="col-category">${item.category}</td>
                <td class="col-qty text-right">${item.qty}</td>
                <td class="col-rate text-right">${formatCurrency(item.rate)}</td>
                <td class="col-total text-right">${formatCurrency(itemTotal)}</td>
            `;
            prevTableBody.appendChild(row);
        });

        // 7. Deduct Discount
        let discValue = Math.max(0, parseFloat(discountValInput.value) || 0);
        const discType = discountTypeSelect.value;
        if (discType === 'percent') {
            discValue = Math.min(100, discValue);
        }
        let discountAmount = 0;

        if (discType === 'percent') {
            discountAmount = subtotal * (discValue / 100);
            prevDiscountRate.textContent = `${discValue}%`;
        } else {
            discountAmount = discValue;
            prevDiscountRate.textContent = 'Flat';
        }

        const grandTotal = Math.max(0, subtotal - discountAmount);

        // Update Totals elements
        prevSubtotal.textContent = formatCurrency(subtotal);
        if (discountAmount > 0) {
            prevDiscountContainer.style.display = 'flex';
            prevDiscount.textContent = `-${formatCurrency(discountAmount)}`;
        } else {
            prevDiscountContainer.style.display = 'none';
        }
        prevGrandTotal.textContent = formatCurrency(grandTotal);
    }

    // --- EVENT BINDING ---
    function bindEvents() {
        // Theme toggle
        themeToggleBtn.addEventListener('click', toggleTheme);

        // Form reset
        resetFormBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear the current invoice form inputs?')) {
                resetFormToDefault();
            }
        });

        // Add row item button
        addItemBtn.addEventListener('click', () => {
            addInvoiceItemRow('', 'Development', 1, 0);
        });

        // Change currency & discount inputs updates calculations
        currencySelect.addEventListener('change', updateLivePreview);
        discountValInput.addEventListener('input', updateLivePreview);
        discountTypeSelect.addEventListener('change', updateLivePreview);

        // Map general text changes to preview immediately
        const liveInputs = [
            invoiceNumInput, projectNameInput, issueDateInput, dueDateInput,
            senderNameInput, senderEmailInput, senderPhoneInput, senderAddressInput,
            clientNameInput, clientEmailInput, clientPhoneInput, clientAddressInput,
            bankNameInput, bankAccountInput, bankIfscInput, paymentUpiInput, paymentUpiAppInput, termsInput,
            invoiceStatusSelect, showStatusStampCheckbox,
            paymentMethodSelect, paymentDateInput
        ].filter(Boolean);
        
        liveInputs.forEach(input => {
            input.addEventListener('input', updateLivePreview);
            input.addEventListener('change', updateLivePreview);
        });

        // Bind preset buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = e.target.getAttribute('data-preset');
                const presetObj = PRESETS[type];
                if (presetObj) {
                    // Check if the only existing item row is empty, if so, replace it
                    if (invoiceItems.length === 1 && !invoiceItems[0].description && invoiceItems[0].rate === 0) {
                        clearItemRows();
                    }
                    addInvoiceItemRow(presetObj.description, presetObj.category, presetObj.qty, presetObj.rate);
                }
            });
        });

        // Print/Download PDF buttons
        printInvoiceBtn.addEventListener('click', triggerPrint);
        printPreviewTopBtn.addEventListener('click', triggerPrint);

        // Form submission (Save)
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveCurrentInvoice();
        });

        // JSON Backup exports and imports
        exportBackupBtn.addEventListener('click', exportBackupJSON);
        importBackupBtn.addEventListener('click', () => importFileInput.click());
        importFileInput.addEventListener('change', importBackupJSON);

        // --- SPREADSHEET VIEW EVENT BINDINGS ---
        const searchInput = document.getElementById('spreadsheet-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                spreadsheetSearch = e.target.value;
                renderHistoryTable();
            });
        }

        const startDateInput = document.getElementById('filter-start-date');
        if (startDateInput) {
            startDateInput.addEventListener('change', (e) => {
                spreadsheetStartDate = e.target.value;
                renderHistoryTable();
            });
        }

        const endDateInput = document.getElementById('filter-end-date');
        if (endDateInput) {
            endDateInput.addEventListener('change', (e) => {
                spreadsheetEndDate = e.target.value;
                renderHistoryTable();
            });
        }

        const clearFiltersBtn = document.getElementById('clear-filters-btn');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                if (searchInput) searchInput.value = '';
                if (startDateInput) startDateInput.value = '';
                if (endDateInput) endDateInput.value = '';
                spreadsheetSearch = '';
                spreadsheetStartDate = '';
                spreadsheetEndDate = '';
                renderHistoryTable();
            });
        }

        // Export summary to CSV
        const exportSummaryBtn = document.getElementById('export-csv-summary-btn');
        if (exportSummaryBtn) {
            exportSummaryBtn.addEventListener('click', exportInvoicesToCSV);
        }

        // Export items to CSV
        const exportItemsBtn = document.getElementById('export-csv-items-btn');
        if (exportItemsBtn) {
            exportItemsBtn.addEventListener('click', exportItemsToCSV);
        }

        // Tab click bindings
        const tabs = document.querySelectorAll('.sheet-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                spreadsheetStatusFilter = tab.getAttribute('data-status');
                renderHistoryTable();
            });
        });

        // Header click bindings for sorting
        const headers = document.querySelectorAll('.spreadsheet-table th.sortable');
        headers.forEach(header => {
            header.addEventListener('click', () => {
                const col = header.getAttribute('data-sort');
                if (spreadsheetSortCol === col) {
                    spreadsheetSortDesc = !spreadsheetSortDesc;
                } else {
                    spreadsheetSortCol = col;
                    spreadsheetSortDesc = false;
                }
                renderHistoryTable();
            });
        });

        // Google Sheets Sync Panel Bindings

        // Test sync connection button
        const testSyncBtn = document.getElementById('test-sync-btn');
        if (testSyncBtn) {
            testSyncBtn.addEventListener('click', testSyncConnection);
        }

        // Sync all history button
        const syncAllBtn = document.getElementById('sync-all-history-btn');
        if (syncAllBtn) {
            syncAllBtn.addEventListener('click', syncAllHistoryToSheets);
        }

        // Admin Auth Form & Logout Button Bindings
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }

        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }

        const togglePassword = document.getElementById('toggle-login-password');
        const loginPassword = document.getElementById('login-password');
        if (togglePassword && loginPassword) {
            togglePassword.addEventListener('click', () => {
                const type = loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
                loginPassword.setAttribute('type', type);
                
                // Toggle FontAwesome class
                if (type === 'password') {
                    togglePassword.classList.remove('fa-eye-slash');
                    togglePassword.classList.add('fa-eye');
                } else {
                    togglePassword.classList.remove('fa-eye');
                    togglePassword.classList.add('fa-eye-slash');
                }
            });
        }
    }

    function triggerPrint() {
        if (!form.reportValidity()) {
            alert('Please fill out all required fields in the form before printing or saving PDF.');
            return;
        }
        // Ensure values are current in preview
        updateLivePreview();

        // Get invoice number and project name
        const invoiceNum = invoiceNumInput.value || 'Invoice';
        const projectName = projectNameInput.value || 'Project';
        
        // Save the current document title
        const originalTitle = document.title;
        
        // Sanitize project name to remove invalid file name characters
        const cleanProjectName = projectName.replace(/[/\\?%*:|"<>]/g, '-');
        
        // Temporarily set document title (which browser uses as the PDF filename)
        document.title = `${invoiceNum}_${cleanProjectName}`;
        
        // Trigger browser print
        window.print();
        
        // Restore original title after a short delay
        setTimeout(() => {
            document.title = originalTitle;
        }, 1000);
    }

    function resetFormToDefault() {
        form.reset();
        clearItemRows();
        categoriesList = ['Development', 'Design', 'Integration', 'Maintenance', 'Consulting'];
        currentInvoiceId = null;
        setDefaultDates();
        generateInvoiceNumber();
        if (paymentMethodSelect) paymentMethodSelect.value = 'bank';
        if (paymentDateInput) paymentDateInput.value = '';
        if (paymentUpiAppInput) paymentUpiAppInput.value = 'PhonePe';
        addInvoiceItemRow('', 'Development', 1, 0);
        updateLivePreview();
    }

    // --- LOCAL STORAGE & CRUD OPERATIONS ---
    function saveCurrentInvoice() {
        // Gather invoice data
        const subtotal = invoiceItems.reduce((acc, curr) => acc + (curr.qty * curr.rate), 0);
        let discValue = Math.max(0, parseFloat(discountValInput.value) || 0);
        const discType = discountTypeSelect.value;
        if (discType === 'percent') {
            discValue = Math.min(100, discValue);
        }
        const discountAmount = discType === 'percent' ? subtotal * (discValue / 100) : discValue;
        const grandTotal = Math.max(0, subtotal - discountAmount);

        const invoiceData = {
            id: currentInvoiceId || 'inv_' + Date.now(),
            invoiceNumber: invoiceNumInput.value,
            projectName: projectNameInput.value,
            issueDate: issueDateInput.value,
            dueDate: dueDateInput.value,
            senderName: senderNameInput.value,
            senderEmail: senderEmailInput.value,
            senderPhone: senderPhoneInput.value,
            senderAddress: senderAddressInput.value,
            clientName: clientNameInput.value,
            clientEmail: clientEmailInput.value,
            clientPhone: clientPhoneInput.value,
            clientAddress: clientAddressInput.value,
            currency: currencySelect.value,
            discountValue: discValue,
            discountType: discType,
            bankName: bankNameInput.value,
            bankAccount: bankAccountInput.value,
            bankIfsc: bankIfscInput.value,
            paymentUpi: paymentUpiInput.value,
            paymentUpiApp: paymentUpiAppInput ? paymentUpiAppInput.value : '',
            paymentMethod: paymentMethodSelect ? paymentMethodSelect.value : 'bank',
            paymentDate: paymentDateInput ? paymentDateInput.value : '',
            termsConditions: termsInput.value,
            items: invoiceItems.map(item => ({ ...item })), // deep clone
            subtotal: subtotal,
            discountAmount: discountAmount,
            grandTotal: grandTotal,
            status: invoiceStatusSelect.value,
            showStatusStamp: showStatusStampCheckbox ? showStatusStampCheckbox.checked : true,

            createdAt: currentInvoiceId ? getInvoiceCreatedAt(currentInvoiceId) : new Date().toISOString()
        };

        if (currentInvoiceId) {
            // Update mode - check if edited number is duplicate of ANOTHER invoice
            const isDuplicate = savedInvoices.some(inv => inv.id !== currentInvoiceId && inv.invoiceNumber === invoiceData.invoiceNumber);
            if (isDuplicate) {
                alert(`Error: The invoice number "${invoiceData.invoiceNumber}" is already in use by another invoice. Please choose a unique number.`);
                return;
            }
            const index = savedInvoices.findIndex(inv => inv.id === currentInvoiceId);
            if (index !== -1) {
                savedInvoices[index] = invoiceData;
            }
        } else {
            // New mode - check duplicate invoice number
            const isDuplicate = savedInvoices.some(inv => inv.invoiceNumber === invoiceData.invoiceNumber);
            if (isDuplicate) {
                if (!confirm(`An invoice with number "${invoiceData.invoiceNumber}" already exists. Do you want to update it instead?`)) {
                    // Generate new ID and save
                    generateInvoiceNumber();
                    invoiceData.invoiceNumber = invoiceNumInput.value;
                } else {
                    // Update the duplicate invoice
                    const dupIdx = savedInvoices.findIndex(inv => inv.invoiceNumber === invoiceData.invoiceNumber);
                    invoiceData.id = savedInvoices[dupIdx].id;
                    invoiceData.status = savedInvoices[dupIdx].status;
                    invoiceData.createdAt = savedInvoices[dupIdx].createdAt;
                    savedInvoices[dupIdx] = invoiceData;
                    currentInvoiceId = invoiceData.id;
                }
            }
            
            if (!currentInvoiceId) {
                savedInvoices.unshift(invoiceData); // Add to top
                currentInvoiceId = invoiceData.id;
            }
        }

        // Save back to localStorage (secondary offline backup)
        localStorage.setItem('milton_invoices', JSON.stringify(savedInvoices));
        
        // Sync invoice to MongoDB Atlas
        if (authToken) {
            fetch(`${BACKEND_URL}/invoices`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(invoiceData)
            }).then(res => res.json())
              .then(payload => {
                  if (payload.success) {
                      console.log('Successfully synced invoice to MongoDB Atlas.');
                  }
              }).catch(err => {
                  console.error('Error syncing invoice to MongoDB Atlas:', err);
              });
        }

        alert('Invoice successfully saved to history!');
        renderHistoryTable();
        calculateDashboardStats();

        // Automatically sync to Google Sheets if configured
        if (googleSheetUrl) {
            syncInvoiceToGoogleSheet(invoiceData);
        }
    }

    function getInvoiceStatus(id) {
        const found = savedInvoices.find(inv => inv.id === id);
        return found ? found.status : 'Sent';
    }

    function getInvoiceCreatedAt(id) {
        const found = savedInvoices.find(inv => inv.id === id);
        return found ? found.createdAt : new Date().toISOString();
    }

    async function loadSavedInvoices() {
        if (authToken) {
            try {
                const res = await fetch(`${BACKEND_URL}/invoices`, {
                    headers: { 'Authorization': `Bearer ${authToken}` }
                });
                const payload = await res.json();
                if (payload.success) {
                    savedInvoices = payload.data || [];
                    // Keep localStorage updated as secondary offline backup
                    localStorage.setItem('milton_invoices', JSON.stringify(savedInvoices));
                } else {
                    savedInvoices = [];
                }
            } catch (e) {
                console.error('Error fetching invoices from MongoDB Atlas:', e);
                // Fallback to offline local backup if server connection fails
                const rawData = localStorage.getItem('milton_invoices');
                savedInvoices = rawData ? JSON.parse(rawData) : [];
            }
        } else {
            savedInvoices = [];
        }
        renderHistoryTable();
        calculateDashboardStats();
    }

    function isInvoiceOverdue(inv) {
        if (inv.status === 'Paid') return false;
        if (inv.status === 'Unpaid') return true;
        if (inv.dueDate) {
            const todayStr = new Date().toISOString().split('T')[0];
            return inv.dueDate < todayStr;
        }
        return false;
    }

    function getFilteredInvoices() {
        return savedInvoices.filter(inv => {
            // 1. Search Query filter
            if (spreadsheetSearch) {
                const query = spreadsheetSearch.toLowerCase().trim();
                const invNum = (inv.invoiceNumber || '').toLowerCase();
                const proj = (inv.projectName || '').toLowerCase();
                const client = (inv.clientName || '').toLowerCase();
                if (!invNum.includes(query) && !proj.includes(query) && !client.includes(query)) {
                    return false;
                }
            }

            // 2. Status Tab Filter
            if (spreadsheetStatusFilter !== 'All') {
                if (spreadsheetStatusFilter === 'Paid') {
                    if (inv.status !== 'Paid') return false;
                } else if (spreadsheetStatusFilter === 'Sent') {
                    if (inv.status !== 'Sent' || isInvoiceOverdue(inv)) return false;
                } else if (spreadsheetStatusFilter === 'Unpaid') {
                    if (!isInvoiceOverdue(inv)) return false;
                }
            }

            // 3. Date Filters
            if (spreadsheetStartDate) {
                if (inv.issueDate < spreadsheetStartDate) return false;
            }
            if (spreadsheetEndDate) {
                if (inv.issueDate > spreadsheetEndDate) return false;
            }

            return true;
        });
    }

    function updateSortHeaderIcons() {
        const headers = document.querySelectorAll('.spreadsheet-table th.sortable');
        headers.forEach(th => {
            const col = th.getAttribute('data-sort');
            const icon = th.querySelector('i');
            
            th.classList.remove('sort-asc', 'sort-desc');
            if (icon) {
                icon.className = 'fa-solid fa-sort';
            }
            
            if (col === spreadsheetSortCol) {
                if (spreadsheetSortDesc) {
                    th.classList.add('sort-desc');
                    if (icon) icon.className = 'fa-solid fa-sort-down';
                } else {
                    th.classList.add('sort-asc');
                    if (icon) icon.className = 'fa-solid fa-sort-up';
                }
            }
        });
    }

    function updateSpreadsheetTabCounts() {
        const counts = { All: 0, Paid: 0, Sent: 0, Unpaid: 0 };
        savedInvoices.forEach(inv => {
            counts.All++;
            if (inv.status === 'Paid') {
                counts.Paid++;
            } else if (isInvoiceOverdue(inv)) {
                counts.Unpaid++;
            } else {
                counts.Sent++;
            }
        });
        
        const badgeAll = document.getElementById('badge-all');
        const badgePaid = document.getElementById('badge-paid');
        const badgePending = document.getElementById('badge-pending');
        const badgeOverdue = document.getElementById('badge-overdue');
        
        if (badgeAll) badgeAll.textContent = counts.All;
        if (badgePaid) badgePaid.textContent = counts.Paid;
        if (badgePending) badgePending.textContent = counts.Sent;
        if (badgeOverdue) badgeOverdue.textContent = counts.Unpaid;
    }

    function renderHistoryTable() {
        // Sync counts
        updateSpreadsheetTabCounts();
        updateSortHeaderIcons();

        const filtered = getFilteredInvoices();

        // Sort data
        filtered.sort((a, b) => {
            let valA = a[spreadsheetSortCol];
            let valB = b[spreadsheetSortCol];

            if (valA === undefined || valA === null) valA = '';
            if (valB === undefined || valB === null) valB = '';

            let comparison = 0;
            if (typeof valA === 'number' && typeof valB === 'number') {
                comparison = valA - valB;
            } else {
                comparison = String(valA).localeCompare(String(valB), undefined, { numeric: true, sensitivity: 'base' });
            }

            return spreadsheetSortDesc ? -comparison : comparison;
        });

        // Compute total of currently filtered invoices
        let filteredTotalSum = 0;
        const currentCurrency = currencySelect.value || '₹';
        const locale = currentCurrency === '₹' ? 'en-IN' : 'en-US';

        const tfoot = document.getElementById('spreadsheet-tfoot');
        const filteredTotalEl = document.getElementById('spreadsheet-filtered-total');

        if (filtered.length === 0) {
            historyTableBody.innerHTML = `
                <tr>
                    <td colspan="12" class="text-center text-muted py-4">No matching bills found in history. Try adjusting your spreadsheet filters!</td>
                </tr>
            `;
            if (tfoot) tfoot.style.display = 'none';
            return;
        }

        historyTableBody.innerHTML = '';
        filtered.forEach(inv => {
            const currSymbol = inv.currency || '₹';
            const invLocale = currSymbol === '₹' ? 'en-IN' : 'en-US';
            const formattedTotal = Number(inv.grandTotal).toLocaleString(invLocale, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

            filteredTotalSum += inv.grandTotal;

            // Map status badges
            let statusClass = 'badge-unpaid';
            let statusLabel = inv.status;
            let statusIcon = 'fa-circle-exclamation';

            if (inv.status === 'Paid') {
                statusClass = 'badge-paid';
                statusIcon = 'fa-circle-check';
            } else if (isInvoiceOverdue(inv)) {
                statusClass = 'badge-unpaid';
                statusLabel = 'Overdue';
                statusIcon = 'fa-circle-exclamation';
            } else if (inv.status === 'Sent') {
                statusClass = 'badge-sent';
                statusLabel = 'Pending';
                statusIcon = 'fa-clock';
            }

            // Dynamic payment method description formatting
            let paymentMethodDetails = 'Not Specified';
            const payDateFormatted = inv.paymentDate ? formatDate(inv.paymentDate) : 'No Date';
            if (inv.paymentMethod === 'hand') {
                paymentMethodDetails = `By Hand (${payDateFormatted})`;
            } else if (inv.paymentMethod === 'upi') {
                const upiId = inv.paymentUpi || 'No ID';
                const upiApp = inv.paymentUpiApp || 'UPI';
                paymentMethodDetails = `UPI (${upiId}, App: ${upiApp}, Date: ${payDateFormatted})`;
            } else if (inv.paymentMethod === 'bank') {
                const bankName = inv.bankName || 'No Bank';
                const bankAcc = inv.bankAccount || 'No Acc';
                paymentMethodDetails = `Bank (Bank: ${bankName}, A/C: ${bankAcc}, Date: ${payDateFormatted})`;
            }

            const row = document.createElement('tr');
            row.innerHTML = `
                <td data-label="Invoice #" class="font-bold">${inv.invoiceNumber}</td>
                <td data-label="Project Name">${inv.projectName || 'General Service'}</td>
                <td data-label="Issue Date">${formatDate(inv.issueDate)}</td>
                <td data-label="Due Date">${formatDate(inv.dueDate)}</td>
                <td data-label="Payment Status">
                    <span class="badge ${statusClass}" data-id="${inv.id}" title="Click to toggle status">
                        <i class="fa-solid ${statusIcon}"></i> ${statusLabel}
                    </span>
                </td>
                <td data-label="Client Company Name">${inv.clientName}</td>
                <td data-label="Client Email">${inv.clientEmail || '-'}</td>
                <td data-label="Client Phone">${inv.clientPhone || '-'}</td>
                <td data-label="Payment Method" style="font-size: 0.8rem; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${paymentMethodDetails}">${paymentMethodDetails}</td>
                <td data-label="Payment Date">${inv.paymentDate ? formatDate(inv.paymentDate) : '-'}</td>
                <td data-label="Total Amount Received" class="font-semibold text-right">${currSymbol}${formattedTotal}</td>
                <td data-label="Actions">
                    <button class="badge-btn edit-invoice-btn" data-id="${inv.id}" title="Edit Invoice"><i class="fa-solid fa-pencil"></i> Edit</button>
                    <button class="badge-btn edit-invoice-btn duplicate-invoice-btn" data-id="${inv.id}" title="Duplicate / Copy"><i class="fa-regular fa-copy"></i> Copy</button>
                    <button class="badge-btn danger delete-invoice-btn" data-id="${inv.id}" title="Delete Invoice"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;

            // Status toggle event
            row.querySelector('.badge').addEventListener('click', (e) => {
                const invId = e.currentTarget.getAttribute('data-id');
                toggleInvoiceStatus(invId);
            });

            // Edit action
            row.querySelector('.edit-invoice-btn').addEventListener('click', (e) => {
                const invId = e.currentTarget.getAttribute('data-id');
                loadInvoiceToForm(invId);
            });

            // Duplicate action
            row.querySelector('.duplicate-invoice-btn').addEventListener('click', (e) => {
                const invId = e.currentTarget.getAttribute('data-id');
                duplicateInvoice(invId);
            });

            // Delete action
            row.querySelector('.delete-invoice-btn').addEventListener('click', (e) => {
                const invId = e.currentTarget.getAttribute('data-id');
                deleteInvoice(invId);
            });

            historyTableBody.appendChild(row);
        });

        // Update spreadsheet totals row
        if (tfoot && filteredTotalEl) {
            tfoot.style.display = 'table-footer-group';
            filteredTotalEl.textContent = currentCurrency + Number(filteredTotalSum).toLocaleString(locale, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    }

    function toggleInvoiceStatus(id) {
        const index = savedInvoices.findIndex(inv => inv.id === id);
        if (index !== -1) {
            const currentStatus = savedInvoices[index].status;
            let nextStatus = 'Sent';
            if (currentStatus === 'Sent') nextStatus = 'Paid';
            else if (currentStatus === 'Paid') nextStatus = 'Unpaid';
            else nextStatus = 'Sent';

            savedInvoices[index].status = nextStatus;
            localStorage.setItem('milton_invoices', JSON.stringify(savedInvoices));
            
            // Sync status update to MongoDB Atlas if logged in
            if (authToken) {
                fetch(`${BACKEND_URL}/invoices`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${authToken}`
                    },
                    body: JSON.stringify(savedInvoices[index])
                }).catch(err => console.error('Error syncing status toggle to MongoDB:', err));
            }
            
            // Sync status update to Google Sheets if configured
            if (googleSheetUrl) {
                syncInvoiceToGoogleSheet(savedInvoices[index]);
            }
            
            // Sync with active form if editing this invoice
            if (currentInvoiceId === id) {
                invoiceStatusSelect.value = nextStatus;
                updateLivePreview();
            }

            renderHistoryTable();
            calculateDashboardStats();
        }
    }

    function loadInvoiceToForm(id) {
        const inv = savedInvoices.find(inv => inv.id === id);
        if (!inv) return;

        switchToEditorTab();
        currentInvoiceId = inv.id;
        invoiceNumInput.value = inv.invoiceNumber;
        projectNameInput.value = inv.projectName || '';
        issueDateInput.value = inv.issueDate;
        dueDateInput.value = inv.dueDate;
        
        senderNameInput.value = inv.senderName;
        senderEmailInput.value = inv.senderEmail;
        senderPhoneInput.value = inv.senderPhone || '';
        senderAddressInput.value = inv.senderAddress || '';

        clientNameInput.value = inv.clientName;
        clientEmailInput.value = inv.clientEmail || '';
        clientPhoneInput.value = inv.clientPhone || '';
        clientAddressInput.value = inv.clientAddress || '';

        currencySelect.value = inv.currency || '₹';
        discountValInput.value = inv.discountValue || 0;
        discountTypeSelect.value = inv.discountType || 'flat';

        bankNameInput.value = inv.bankName || '';
        bankAccountInput.value = inv.bankAccount || '';
        bankIfscInput.value = inv.bankIfsc || '';
        paymentUpiInput.value = inv.paymentUpi || '';
        termsInput.value = inv.termsConditions || '';
        invoiceStatusSelect.value = inv.status || 'Sent';
        if (showStatusStampCheckbox) {
            showStatusStampCheckbox.checked = inv.showStatusStamp !== undefined ? inv.showStatusStamp : true;
        }
        if (paymentMethodSelect) {
            paymentMethodSelect.value = inv.paymentMethod || 'bank';
        }
        if (paymentDateInput) {
            paymentDateInput.value = inv.paymentDate || '';
        }
        if (paymentUpiAppInput) {
            paymentUpiAppInput.value = inv.paymentUpiApp || '';
        }
        


        // Re-inject custom categories into the global list if they exist in loaded items
        if (inv.items) {
            inv.items.forEach(item => {
                if (item.category && !categoriesList.includes(item.category)) {
                    categoriesList.push(item.category);
                }
            });
        }

        // Clear and rebuild item inputs
        clearItemRows();
        inv.items.forEach(item => {
            addInvoiceItemRow(item.description, item.category, item.qty, item.rate);
        });

        // Scroll to editor top
        document.getElementById('invoice-editor-form').scrollIntoView({ behavior: 'smooth' });
        updateLivePreview();
    }

    function duplicateInvoice(id) {
        const inv = savedInvoices.find(inv => inv.id === id);
        if (!inv) return;

        loadInvoiceToForm(id);
        
        // Break link with current invoice ID and modify number to create a new draft
        currentInvoiceId = null;
        invoiceNumInput.value = inv.invoiceNumber + '-COPY';
        updateLivePreview();
        
        alert(`Invoiced details loaded. Please save to create duplicated invoice "${invoiceNumInput.value}"`);
    }

    function deleteInvoice(id) {
        if (confirm('Are you sure you want to delete this invoice from history permanently?')) {
            savedInvoices = savedInvoices.filter(inv => inv.id !== id);
            localStorage.setItem('milton_invoices', JSON.stringify(savedInvoices));
            
            // Sync delete to MongoDB Atlas if logged in
            if (authToken) {
                fetch(`${BACKEND_URL}/invoices/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${authToken}`
                    }
                }).then(res => res.json())
                  .then(payload => {
                      if (payload.success) {
                          console.log('Successfully deleted invoice from MongoDB Atlas.');
                      }
                  }).catch(err => {
                      console.error('Error deleting invoice from MongoDB Atlas:', err);
                  });
            }

            // If deleting the invoice currently being edited, reset editor
            if (currentInvoiceId === id) {
                resetFormToDefault();
            }
            renderHistoryTable();
            calculateDashboardStats();
        }
    }

    // --- DASHBOARD CALCULATIONS ---
    function calculateDashboardStats() {
        const sums = {}; // currencySymbol -> { total: 0, paid: 0, pending: 0 }
        const count = savedInvoices.length;

        savedInvoices.forEach(inv => {
            const cur = inv.currency || '₹';
            if (!sums[cur]) {
                sums[cur] = { total: 0, paid: 0, pending: 0 };
            }
            sums[cur].total += inv.grandTotal;
            if (inv.status === 'Paid') {
                sums[cur].paid += inv.grandTotal;
            } else {
                sums[cur].pending += inv.grandTotal;
            }
        });

        // Helper to format currency
        function formatSum(val, cur) {
            const locale = cur === '₹' ? 'en-IN' : 'en-US';
            return cur + Number(val).toLocaleString(locale, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }

        const currentCurrency = currencySelect.value || '₹';
        const currencies = Object.keys(sums);

        if (currencies.length === 0) {
            statTotalInvoiced.textContent = formatSum(0, currentCurrency);
            statInvoiceCount.textContent = 0;
            statReceivedPayments.textContent = formatSum(0, currentCurrency);
            statPendingPayments.textContent = formatSum(0, currentCurrency);
        } else if (currencies.length === 1) {
            const cur = currencies[0];
            statTotalInvoiced.textContent = formatSum(sums[cur].total, cur);
            statInvoiceCount.textContent = count;
            statReceivedPayments.textContent = formatSum(sums[cur].paid, cur);
            statPendingPayments.textContent = formatSum(sums[cur].pending, cur);
        } else {
            // Mixed currencies: Display comma/pipe separated sums or a neat breakdown.
            const totalStr = currencies.map(cur => formatSum(sums[cur].total, cur)).join(' | ');
            const paidStr = currencies.map(cur => formatSum(sums[cur].paid, cur)).join(' | ');
            const pendingStr = currencies.map(cur => formatSum(sums[cur].pending, cur)).join(' | ');

            statTotalInvoiced.textContent = totalStr;
            statInvoiceCount.textContent = count;
            statReceivedPayments.textContent = paidStr;
            statPendingPayments.textContent = pendingStr;
        }
    }

    // --- JSON BACKUPS (EXPORTS/IMPORTS) ---
    function exportBackupJSON() {
        if (savedInvoices.length === 0) {
            alert('No invoices found to export.');
            return;
        }

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedInvoices, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `bytechx_invoices_backup_${new Date().toISOString().slice(0, 10)}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    }

    function importBackupJSON(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            try {
                const parsedInvoices = JSON.parse(evt.target.result);
                if (Array.isArray(parsedInvoices)) {
                    // Validate invoice schema
                    const isValid = parsedInvoices.every(inv => 
                        inv && 
                        typeof inv === 'object' && 
                        typeof inv.invoiceNumber === 'string' && 
                        Array.isArray(inv.items)
                    );
                    
                    if (!isValid) {
                        alert('Invalid backup file. The JSON does not match the required ByTechX Invoice schema.');
                        importFileInput.value = '';
                        return;
                    }

                    if (confirm(`You are about to import ${parsedInvoices.length} invoices. Do you want to merge them with your existing history? (Select 'Cancel' to overwrite completely)`)) {
                        // Merge (avoid duplicates by ID)
                        parsedInvoices.forEach(newInv => {
                            const existsIdx = savedInvoices.findIndex(inv => inv.id === newInv.id || inv.invoiceNumber === newInv.invoiceNumber);
                            if (existsIdx !== -1) {
                                savedInvoices[existsIdx] = newInv;
                            } else {
                                savedInvoices.push(newInv);
                            }
                        });
                    } else {
                        // Overwrite
                        savedInvoices = parsedInvoices;
                    }
                    
                    localStorage.setItem('milton_invoices', JSON.stringify(savedInvoices));
                    loadSavedInvoices();
                    alert('Invoices successfully imported!');
                } else {
                    alert('Invalid file format. Backup must contain an array of invoices.');
                }
            } catch (err) {
                alert('Error parsing JSON backup file: ' + err.message);
            }
            // Clear input selection
            importFileInput.value = '';
        };
        reader.readAsText(file);
    }

    // --- SPREADSHEET EXPORT FUNCTIONS ---
    function escapeCSVValue(val) {
        if (val === undefined || val === null) return '';
        let str = String(val);
        str = str.replace(/"/g, '""');
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
            str = `"${str}"`;
        }
        return str;
    }

    function exportInvoicesToCSV() {
        if (savedInvoices.length === 0) {
            alert('No invoices found to export.');
            return;
        }

        const headers = [
            'Invoice Number',
            'Project Name',
            'Issue Date',
            'Due Date',
            'Payment Status',
            'Client Company Name',
            'Client Email',
            'Client Phone Number',
            'Payment Method Details',
            'Payment Date',
            'Total Amount Received'
        ];

        let csvContent = '\uFEFF' + headers.map(escapeCSVValue).join(',') + '\r\n'; // Include BOM for Excel UTF-8 support

        const filtered = getFilteredInvoices();
        if (filtered.length === 0) {
            alert('No bills match the current filters to export.');
            return;
        }

        filtered.forEach(inv => {
            // Format payment method dynamically
            let paymentMethodDetails = 'Not Specified';
            const payDateFormatted = inv.paymentDate ? formatDate(inv.paymentDate) : 'No Date';
            if (inv.paymentMethod === 'hand') {
                paymentMethodDetails = `By Hand (${payDateFormatted})`;
            } else if (inv.paymentMethod === 'upi') {
                const upiId = inv.paymentUpi || 'No ID';
                const upiApp = inv.paymentUpiApp || 'UPI';
                paymentMethodDetails = `UPI (${upiId}, App: ${upiApp}, Date: ${payDateFormatted})`;
            } else if (inv.paymentMethod === 'bank') {
                const bankName = inv.bankName || 'No Bank';
                const bankAcc = inv.bankAccount || 'No Acc';
                paymentMethodDetails = `Bank (Bank: ${bankName}, A/C: ${bankAcc}, Date: ${payDateFormatted})`;
            }

            const formattedTotal = inv.currency + Number(inv.grandTotal).toLocaleString(inv.currency === '₹' ? 'en-IN' : 'en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

            const row = [
                inv.invoiceNumber,
                inv.projectName || 'General Service',
                formatDate(inv.issueDate),
                formatDate(inv.dueDate),
                inv.status === 'Paid' ? 'Paid' : (isInvoiceOverdue(inv) ? 'Overdue' : 'Pending'),
                inv.clientName,
                inv.clientEmail || '-',
                inv.clientPhone || '-',
                paymentMethodDetails,
                inv.paymentDate ? formatDate(inv.paymentDate) : '-',
                formattedTotal
            ];
            csvContent += row.map(escapeCSVValue).join(',') + '\r\n';
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `bytechx_bills_summary_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function exportItemsToCSV() {
        if (savedInvoices.length === 0) {
            alert('No invoices found to export.');
            return;
        }

        const headers = [
            'Invoice Number', 'Project Name', 'Client Name', 'Issue Date', 'Due Date',
            'Item #', 'Item Description', 'Item Category', 'Quantity', 'Rate', 'Item Total',
            'Invoice Status', 'Currency'
        ];

        let csvContent = '\uFEFF' + headers.map(escapeCSVValue).join(',') + '\r\n'; // Include BOM for Excel UTF-8 support

        const filtered = getFilteredInvoices();
        if (filtered.length === 0) {
            alert('No bills match the current filters to export.');
            return;
        }

        filtered.forEach(inv => {
            const items = inv.items || [];
            items.forEach((item, idx) => {
                const row = [
                    inv.invoiceNumber,
                    inv.projectName || 'General Service',
                    inv.clientName,
                    inv.issueDate,
                    inv.dueDate,
                    idx + 1,
                    item.description || 'Service line item description',
                    item.category || 'Development',
                    item.qty || 0,
                    item.rate || 0,
                    (item.qty || 0) * (item.rate || 0),
                    inv.status === 'Paid' ? 'Paid' : (isInvoiceOverdue(inv) ? 'Overdue' : 'Pending'),
                    inv.currency || '₹'
                ];
                csvContent += row.map(escapeCSVValue).join(',') + '\r\n';
            });
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `bytechx_bill_items_details_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // --- GOOGLE SHEETS SYNC LOGIC ---
    function initSyncSettings() {
        updateSyncStatus(googleSheetUrl ? 'connected' : 'disconnected');
    }

    function updateSyncStatus(status) {
        const badge = document.getElementById('sync-status-badge');
        const testBtn = document.getElementById('test-sync-btn');
        const syncAllBtn = document.getElementById('sync-all-history-btn');
        
        if (!badge) return;
        
        badge.className = 'sync-status-badge';
        if (status === 'connected') {
            badge.textContent = 'Connected';
            badge.classList.add('status-connected');
            if (testBtn) testBtn.disabled = false;
            if (syncAllBtn) syncAllBtn.disabled = false;
        } else if (status === 'connecting') {
            badge.textContent = 'Connecting...';
            badge.classList.add('status-connecting');
            if (testBtn) testBtn.disabled = true;
            if (syncAllBtn) syncAllBtn.disabled = true;
        } else {
            badge.textContent = 'Not Connected';
            badge.classList.add('status-disconnected');
            if (testBtn) testBtn.disabled = true;
            if (syncAllBtn) syncAllBtn.disabled = true;
        }
    }

    async function syncInvoiceToGoogleSheet(invoiceData) {
        if (!googleSheetUrl) return false;
        
        // Format payment method dynamically
        let paymentMethodDetails = 'Not Specified';
        const payDateFormatted = invoiceData.paymentDate ? formatDate(invoiceData.paymentDate) : 'No Date';
        if (invoiceData.paymentMethod === 'hand') {
            paymentMethodDetails = `By Hand (${payDateFormatted})`;
        } else if (invoiceData.paymentMethod === 'upi') {
            const upiId = invoiceData.paymentUpi || 'No ID';
            const upiApp = invoiceData.paymentUpiApp || 'UPI';
            paymentMethodDetails = `UPI (${upiId}, App: ${upiApp}, Date: ${payDateFormatted})`;
        } else if (invoiceData.paymentMethod === 'bank') {
            const bankName = invoiceData.bankName || 'No Bank';
            const bankAcc = invoiceData.bankAccount || 'No Acc';
            paymentMethodDetails = `Bank (Bank: ${bankName}, A/C: ${bankAcc}, Date: ${payDateFormatted})`;
        }
        
        // Gather payload matching the expected columns in doPost
        const payload = {
            invoiceNumber: invoiceData.invoiceNumber,
            projectName: invoiceData.projectName || 'General Service',
            issueDate: formatDate(invoiceData.issueDate),
            dueDate: formatDate(invoiceData.dueDate),
            status: invoiceData.status === 'Paid' ? 'Paid' : (isInvoiceOverdue(invoiceData) ? 'Overdue' : 'Pending'),
            clientName: invoiceData.clientName,
            clientEmail: invoiceData.clientEmail || '-',
            clientPhone: invoiceData.clientPhone || '-',
            paymentMethodDetails: paymentMethodDetails,
            paymentDate: invoiceData.paymentDate ? formatDate(invoiceData.paymentDate) : '-',
            grandTotal: invoiceData.currency + Number(invoiceData.grandTotal).toLocaleString(invoiceData.currency === '₹' ? 'en-IN' : 'en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })
        };
        
        try {
            await fetch(googleSheetUrl, {
                method: 'POST',
                mode: 'no-cors', // handle simple posts without CORS issues blocking local files
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            return true;
        } catch (error) {
            console.error('Error syncing to Google Sheet:', error);
            return false;
        }
    }

    async function testSyncConnection() {
        if (!googleSheetUrl) return;
        
        updateSyncStatus('connecting');
        
        const testPayload = {
            invoiceNumber: 'TEST-CONN-01',
            projectName: 'Connection Test Entry',
            issueDate: new Date().toLocaleDateString(),
            dueDate: '-',
            status: 'Paid',
            clientName: 'Test Client',
            clientEmail: 'test@conn.com',
            clientPhone: '0000000000',
            paymentMethodDetails: 'System Test Connection',
            paymentDate: new Date().toLocaleDateString(),
            grandTotal: '₹0.00'
        };
        
        try {
            await fetch(googleSheetUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(testPayload)
            });
            alert('Test connection request sent! Check your Google Sheet to confirm if a test row "TEST-CONN-01" was successfully appended.');
            updateSyncStatus('connected');
        } catch (e) {
            alert('Failed to connect to Google Sheets Web App: ' + e.message);
            updateSyncStatus('connected');
        }
    }

    async function syncAllHistoryToSheets() {
        if (!googleSheetUrl) return;
        if (savedInvoices.length === 0) {
            alert('No invoice history to sync.');
            return;
        }
        
        if (confirm(`Are you sure you want to sync all ${savedInvoices.length} invoices to your Google Sheet? (Existing invoices with matching numbers will be updated)`)) {
            updateSyncStatus('connecting');
            
            let successCount = 0;
            for (let i = 0; i < savedInvoices.length; i++) {
                const success = await syncInvoiceToGoogleSheet(savedInvoices[i]);
                if (success) successCount++;
                // Slight delay to prevent rate limit hits
                await new Promise(resolve => setTimeout(resolve, 500));
            }
            
            alert(`Sync complete! Uploaded ${successCount} invoices out of ${savedInvoices.length} to your Google Sheet.`);
            updateSyncStatus('connected');
        }
    }

    // --- ADMIN AUTHENTICATION LOGIC ---
    async function checkAuthentication() {
        const loginOverlay = document.getElementById('login-overlay');
        const logoutBtn = document.getElementById('logout-btn');

        if (!authToken) {
            if (loginOverlay) loginOverlay.style.display = 'flex';
            if (logoutBtn) logoutBtn.style.display = 'none';
            return;
        }

        try {
            const res = await fetch(`${BACKEND_URL}/auth/profile`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const payload = await res.json();

            if (payload.success) {
                if (loginOverlay) loginOverlay.style.display = 'none';
                if (logoutBtn) logoutBtn.style.display = 'inline-flex';
                // Load invoices from MongoDB Atlas
                loadSavedInvoices();
            } else {
                // Token invalid or expired
                authToken = '';
                localStorage.removeItem('milton_auth_token');
                if (loginOverlay) loginOverlay.style.display = 'flex';
                if (logoutBtn) logoutBtn.style.display = 'none';
            }
        } catch (err) {
            console.error('Error verifying token with backend:', err);
            // On connection failure, keep logged in if we already have a local token (offline mode support)
            if (loginOverlay) loginOverlay.style.display = 'none';
            if (logoutBtn) logoutBtn.style.display = 'inline-flex';
            loadSavedInvoices();
        }
    }

    async function handleLogin(e) {
        e.preventDefault();

        const emailInput = document.getElementById('login-email');
        const passwordInput = document.getElementById('login-password');
        const errorMsg = document.getElementById('login-error-msg');
        const submitBtn = e.target.querySelector('.login-submit-btn');

        const email = emailInput ? emailInput.value.trim() : '';
        const password = passwordInput ? passwordInput.value : '';

        if (!email || !password) return;

        if (errorMsg) errorMsg.style.display = 'none';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';
        }

        try {
            const res = await fetch(`${BACKEND_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const payload = await res.json();

            if (payload.success) {
                authToken = payload.token;
                localStorage.setItem('milton_auth_token', payload.token);

                const loginOverlay = document.getElementById('login-overlay');
                const logoutBtn = document.getElementById('logout-btn');

                if (loginOverlay) loginOverlay.style.display = 'none';
                if (logoutBtn) logoutBtn.style.display = 'inline-flex';

                if (passwordInput) passwordInput.value = '';
                if (errorMsg) errorMsg.style.display = 'none';

                // Load invoices list from cloud database
                loadSavedInvoices();
            } else {
                if (errorMsg) {
                    errorMsg.textContent = payload.message || 'Invalid credentials. Please try again.';
                    errorMsg.style.display = 'block';
                }
            }
        } catch (err) {
            console.error('Network error during login:', err);
            if (errorMsg) {
                errorMsg.textContent = 'Connection refused. Make sure your auth backend is running on port 5000.';
                errorMsg.style.display = 'block';
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Authenticate';
            }
        }
    }

    function handleLogout() {
        if (confirm('Are you sure you want to logout?')) {
            authToken = '';
            localStorage.removeItem('milton_auth_token');
            savedInvoices = [];
            
            const loginOverlay = document.getElementById('login-overlay');
            const logoutBtn = document.getElementById('logout-btn');

            if (loginOverlay) loginOverlay.style.display = 'flex';
            if (logoutBtn) logoutBtn.style.display = 'none';

            // Clear spreadsheet displays
            renderHistoryTable();
            calculateDashboardStats();
            resetFormToDefault();
        }
    }

    // Execute setup
    init();
});
