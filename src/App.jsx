import React, { useState, useEffect } from 'react';
import { 
  FileText, Mail, Lock, Eye, EyeOff, Plus, Trash2, Settings, History,
  Search, Download, UploadCloud, Edit2, Copy, Printer, RotateCcw, 
  Hash, Briefcase, User, Database, DollarSign, CreditCard, Calendar, 
  AlertCircle, CheckCircle2, Clock, Check, LogOut, Link, ShieldCheck, Wallet,
  ChevronDown, ChevronUp, FileSpreadsheet
} from 'lucide-react';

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

const CATEGORIES = ['Development', 'Design', 'Integration', 'Maintenance', 'Consulting'];
const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';

export default function App() {
  // --- AUTH STATES ---
  const [authToken, setAuthToken] = useState(localStorage.getItem('milton_auth_token') || '');
  const [authChecking, setAuthChecking] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Login Form Fields
  const [loginEmail, setLoginEmail] = useState('admin@example.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // --- APPLICATION STATES ---
  const [savedInvoices, setSavedInvoices] = useState([]);
  const [categoriesList, setCategoriesList] = useState(CATEGORIES);
  const [activeTab, setActiveTab] = useState('editor'); // for mobile views ('editor' vs 'preview')
  
  // Google Sheets integration state
  const [googleSheetUrl, setGoogleSheetUrl] = useState(
    localStorage.getItem('milton_gsheet_url') || 
    'https://script.google.com/macros/s/AKfycbzXaHfjbQP3HW6mATay3KZi7UcZsb0AoUc6lcIJs36bAyzwiS7SoQ5JLTXgOXnuNZ_-6A/exec'
  );
  const [showSheetSettings, setShowSheetSettings] = useState(false);
  const [syncStatus, setSyncStatus] = useState('connected'); // 'connected', 'connecting', 'disconnected'

  // --- FORM FIELDS STATE (THE ACTIVE INVOICE DETAILS) ---
  const [currentId, setCurrentId] = useState(null); // ID if editing existing invoice
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [projectName, setProjectName] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [invoiceStatus, setInvoiceStatus] = useState('Sent');
  const [showStatusStamp, setShowStatusStamp] = useState(true);

  // Freelancer details
  const [senderName, setSenderName] = useState('ByTechX');
  const [senderEmail, setSenderEmail] = useState('billing@bytechx.com');
  const [senderPhone, setSenderPhone] = useState('+91 80 4912 3456');
  const [senderAddress, setSenderAddress] = useState(
    'ByTechX Headquarters, 4th Floor, Phase II, Electronic City, Bangalore, KA - 560100'
  );

  // Client details
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');

  // Billable Items
  const [invoiceItems, setInvoiceItems] = useState([
    { id: 'initial_row', description: '', category: 'Development', qty: 1, rate: 0 }
  ]);

  // Adjustments & Payments
  const [currency, setCurrency] = useState('₹');
  const [discountValue, setDiscountValue] = useState(0);
  const [discountType, setDiscountType] = useState('flat');
  const [paymentMethod, setPaymentMethod] = useState('bank');
  const [paymentDate, setPaymentDate] = useState('');

  // Bank fields
  const [bankName, setBankName] = useState('State Bank of India');
  const [bankAccount, setBankAccount] = useState('38290291929');
  const [bankIfsc, setBankIfsc] = useState('SBIN0001044');

  // UPI fields
  const [paymentUpiApp, setPaymentUpiApp] = useState('PhonePe');
  const [paymentUpi, setPaymentUpi] = useState('billing@okaxis');

  // Terms & Conditions
  const [termsConditions, setTermsConditions] = useState(
    "1. This is a freelance service invoice (Tax exempt/No GST applied).\n2. Payment is due within 15 days of invoice date.\n3. Please mention the invoice number as reference in bank transfers."
  );

  // --- SPREADSHEET FILTERS STATE ---
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Sorting state
  const [sortCol, setSortCol] = useState('invoiceNumber');
  const [sortDesc, setSortDesc] = useState(false);

  // --- DYNAMIC CALCULATIONS ---
  const subtotal = invoiceItems.reduce((sum, item) => sum + ((parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0)), 0);
  let discountAmount = 0;
  if (discountType === 'percent') {
    discountAmount = subtotal * ((Math.min(100, Math.max(0, parseFloat(discountValue) || 0))) / 100);
  } else {
    discountAmount = Math.max(0, parseFloat(discountValue) || 0);
  }
  const grandTotal = Math.max(0, subtotal - discountAmount);

  // Formatting helpers
  const formatCurrency = (amount, symbolStr = currency) => {
    const symbol = symbolStr;
    const locale = symbol === '₹' ? 'en-IN' : 'en-US';
    return symbol + Number(amount).toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}-${parts[1]}-${parts[0]}`; // DD-MM-YYYY
  };

  // --- INITIALIZATION ---
  useEffect(() => {
    checkAuthentication();
  }, [authToken]);

  // Set default dates & invoice number on init
  useEffect(() => {
    setDefaultDates();
  }, []);

  // Update invoice number based on savedInvoices length
  useEffect(() => {
    generateInvoiceNum();
  }, [savedInvoices]);

  const setDefaultDates = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setIssueDate(`${yyyy}-${mm}-${dd}`);

    const due = new Date();
    due.setDate(today.getDate() + 15);
    const dy = due.getFullYear();
    const dm = String(due.getMonth() + 1).padStart(2, '0');
    const dd_due = String(due.getDate()).padStart(2, '0');
    setDueDate(`${dy}-${dm}-${dd_due}`);
  };

  const generateInvoiceNum = () => {
    const today = new Date();
    const y = String(today.getFullYear()).slice(-2);
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const prefix = `BTX-${y}${m}${d}`;
    
    const matches = savedInvoices.filter(inv => inv.invoiceNumber && inv.invoiceNumber.startsWith(prefix)).length;
    const indexStr = String(matches + 1).padStart(2, '0');
    setInvoiceNumber(`${prefix}-${indexStr}`);
  };

  // Save sheet url to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('milton_gsheet_url', googleSheetUrl);
    setSyncStatus(googleSheetUrl ? 'connected' : 'disconnected');
  }, [googleSheetUrl]);

  // --- AUTH ACTIONS ---
  const checkAuthentication = async () => {
    if (!authToken) {
      setCurrentUser(null);
      setAuthChecking(false);
      return;
    }
    
    try {
      if (authToken === 'local_offline_token') {
        setCurrentUser({ email: 'local@offline.com', offline: true });
        loadSavedInvoices(authToken);
        setAuthChecking(false);
        return;
      }
      const res = await fetch(`${BACKEND_URL}/auth/profile`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const payload = await res.json();
      
      if (payload.success) {
        setCurrentUser(payload.user || { email: 'admin@example.com' });
        loadSavedInvoices(authToken);
      } else {
        handleLogoutAction();
      }
    } catch (err) {
      console.error('Error verifying token with backend:', err);
      // Offline mode support: keep logged in if we have local token
      setCurrentUser({ email: 'admin@example.com', offline: true });
      loadSavedInvoices(authToken);
    } finally {
      setAuthChecking(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;

    setLoginError('');
    setIsAuthenticating(true);

    try {
      const res = await fetch(`${BACKEND_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const payload = await res.json();

      if (payload.success) {
        localStorage.setItem('milton_auth_token', payload.token);
        setAuthToken(payload.token);
        setLoginPassword('');
      } else {
        setLoginError(payload.message || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      console.error('Network error during login:', err);
      setLoginError('Connection refused. Verify that the auth backend is running on port 5000.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogoutAction = () => {
    setAuthToken('');
    setCurrentUser(null);
    setSavedInvoices([]);
    localStorage.removeItem('milton_auth_token');
    resetForm();
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      handleLogoutAction();
    }
  };

  // --- DATA LOADING & SYNC ---
  const loadSavedInvoices = async (token) => {
    try {
      const res = await fetch(`${BACKEND_URL}/invoices`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const payload = await res.json();
      if (payload.success && Array.isArray(payload.data)) {
        setSavedInvoices(payload.data);
        localStorage.setItem('milton_invoices', JSON.stringify(payload.data));
      } else {
        setSavedInvoices([]);
      }
    } catch (e) {
      console.error('Error fetching invoices from MongoDB:', e);
      // Local backup fallback
      const offlineData = localStorage.getItem('milton_invoices');
      if (offlineData) {
        try {
          const parsed = JSON.parse(offlineData);
          setSavedInvoices(Array.isArray(parsed) ? parsed : []);
        } catch (jsonErr) {
          console.error('Failed to parse offline invoices from localStorage:', jsonErr);
          setSavedInvoices([]);
        }
      } else {
        setSavedInvoices([]);
      }
    }
  };

  // Sync to Google Sheet
  const syncInvoiceToGoogleSheet = async (invoiceData) => {
    if (!googleSheetUrl) return false;

    let paymentMethodDetails = 'Not Specified';
    const payDateFormatted = invoiceData.paymentDate ? formatDate(invoiceData.paymentDate) : 'No Date';
    if (invoiceData.paymentMethod === 'hand') {
      paymentMethodDetails = `By Hand (${payDateFormatted})`;
    } else if (invoiceData.paymentMethod === 'upi') {
      paymentMethodDetails = `UPI (${invoiceData.paymentUpi || 'No ID'}, App: ${invoiceData.paymentUpiApp || 'UPI'}, Date: ${payDateFormatted})`;
    } else if (invoiceData.paymentMethod === 'bank') {
      paymentMethodDetails = `Bank (Bank: ${invoiceData.bankName || 'No Bank'}, A/C: ${invoiceData.bankAccount || 'No Acc'}, Date: ${payDateFormatted})`;
    }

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
      grandTotal: formatCurrency(invoiceData.grandTotal, invoiceData.currency)
    };

    try {
      await fetch(googleSheetUrl, {
        method: 'POST',
        mode: 'no-cors',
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
  };

  const testSyncConnection = async () => {
    if (!googleSheetUrl) return;
    setSyncStatus('connecting');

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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testPayload)
      });
      alert('Test connection request sent! Check your Google Sheet to confirm if the test row "TEST-CONN-01" was successfully appended.');
      setSyncStatus('connected');
    } catch (e) {
      alert('Failed to connect to Google Sheets Web App: ' + e.message);
      setSyncStatus('connected');
    }
  };

  const syncAllHistoryToSheets = async () => {
    if (!googleSheetUrl) return;
    if (savedInvoices.length === 0) {
      alert('No invoice history to sync.');
      return;
    }

    if (confirm(`Sync all ${savedInvoices.length} invoices to your Google Sheet?`)) {
      setSyncStatus('connecting');
      let count = 0;
      for (const inv of savedInvoices) {
        const ok = await syncInvoiceToGoogleSheet(inv);
        if (ok) count++;
        await new Promise(resolve => setTimeout(resolve, 400)); // slight throttle
      }
      alert(`Sync complete! Uploaded ${count} invoices to Google Sheets.`);
      setSyncStatus('connected');
    }
  };

  // --- CRUD ACTIONS ---
  const saveInvoice = async (e) => {
    e.preventDefault();
    if (!clientName || invoiceItems.length === 0) {
      alert('Please fill out client details and add at least one billable item.');
      return;
    }

    const invoiceData = {
      id: currentId || 'inv_' + Date.now(),
      invoiceNumber,
      projectName,
      issueDate,
      dueDate: invoiceStatus === 'Paid' ? '' : dueDate,
      senderName,
      senderEmail,
      senderPhone,
      senderAddress,
      clientName,
      clientEmail,
      clientPhone,
      clientAddress,
      currency,
      discountValue: parseFloat(discountValue) || 0,
      discountType,
      bankName,
      bankAccount,
      bankIfsc,
      paymentUpi,
      paymentUpiApp,
      paymentMethod,
      paymentDate,
      termsConditions,
      items: invoiceItems.map(item => ({ ...item })),
      subtotal,
      discountAmount,
      grandTotal,
      status: invoiceStatus,
      showStatusStamp,
      createdAt: currentId ? (savedInvoices.find(inv => inv.id === currentId)?.createdAt || new Date().toISOString()) : new Date().toISOString()
    };

    // Duplicate verification
    const isDuplicate = savedInvoices.some(inv => inv.id !== invoiceData.id && inv.invoiceNumber === invoiceData.invoiceNumber);
    if (isDuplicate) {
      alert(`The invoice number "${invoiceData.invoiceNumber}" is already in use. Please select a unique invoice number.`);
      return;
    }

    let updatedInvoices = [...savedInvoices];
    if (currentId) {
      const idx = updatedInvoices.findIndex(inv => inv.id === currentId);
      if (idx !== -1) updatedInvoices[idx] = invoiceData;
    } else {
      updatedInvoices.unshift(invoiceData);
      setCurrentId(invoiceData.id);
    }

    setSavedInvoices(updatedInvoices);
    localStorage.setItem('milton_invoices', JSON.stringify(updatedInvoices));

    // Save to backend database
    if (authToken) {
      try {
        await fetch(`${BACKEND_URL}/invoices`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify(invoiceData)
        });
      } catch (err) {
        console.error('Error syncing invoice to backend:', err);
      }
    }

    alert('Invoice saved successfully!');

    if (googleSheetUrl) {
      syncInvoiceToGoogleSheet(invoiceData);
    }
  };

  const deleteInvoice = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this invoice?')) return;

    const updated = savedInvoices.filter(inv => inv.id !== id);
    setSavedInvoices(updated);
    localStorage.setItem('milton_invoices', JSON.stringify(updated));

    if (currentId === id) {
      resetForm();
    }

    if (authToken) {
      try {
        await fetch(`${BACKEND_URL}/invoices/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${authToken}` }
        });
      } catch (err) {
        console.error('Error deleting invoice from backend:', err);
      }
    }
  };

  const duplicateInvoice = (inv) => {
    setCurrentId(null);
    setInvoiceNumber(inv.invoiceNumber + '-COPY');
    setProjectName(inv.projectName || '');
    setIssueDate(inv.issueDate);
    setDueDate(inv.dueDate);
    setInvoiceStatus(inv.status || 'Sent');
    setShowStatusStamp(inv.showStatusStamp !== undefined ? inv.showStatusStamp : true);

    setSenderName(inv.senderName);
    setSenderEmail(inv.senderEmail);
    setSenderPhone(inv.senderPhone || '');
    setSenderAddress(inv.senderAddress || '');

    setClientName(inv.clientName);
    setClientEmail(inv.clientEmail || '');
    setClientPhone(inv.clientPhone || '');
    setClientAddress(inv.clientAddress || '');

    setCurrency(inv.currency || '₹');
    setDiscountValue(inv.discountValue || 0);
    setDiscountType(inv.discountType || 'flat');
    setPaymentMethod(inv.paymentMethod || 'bank');
    setPaymentDate(inv.paymentDate || '');
    setBankName(inv.bankName || '');
    setBankAccount(inv.bankAccount || '');
    setBankIfsc(inv.bankIfsc || '');
    setPaymentUpi(inv.paymentUpi || '');
    setPaymentUpiApp(inv.paymentUpiApp || '');
    setTermsConditions(inv.termsConditions || '');

    if (inv.items) {
      setInvoiceItems(inv.items.map(item => ({ ...item, id: 'item_' + Math.random() })));
    }
    
    // Add categories if missing
    if (inv.items) {
      inv.items.forEach(item => {
        if (item.category && !categoriesList.includes(item.category)) {
          setCategoriesList(prev => [...prev, item.category]);
        }
      });
    }

    alert(`Invoice details copied. Please save to create duplicated invoice "${inv.invoiceNumber}-COPY"`);
  };

  const loadInvoiceToForm = (inv) => {
    setCurrentId(inv.id);
    setInvoiceNumber(inv.invoiceNumber);
    setProjectName(inv.projectName || '');
    setIssueDate(inv.issueDate);
    setDueDate(inv.dueDate);
    setInvoiceStatus(inv.status || 'Sent');
    setShowStatusStamp(inv.showStatusStamp !== undefined ? inv.showStatusStamp : true);

    setSenderName(inv.senderName);
    setSenderEmail(inv.senderEmail);
    setSenderPhone(inv.senderPhone || '');
    setSenderAddress(inv.senderAddress || '');

    setClientName(inv.clientName);
    setClientEmail(inv.clientEmail || '');
    setClientPhone(inv.clientPhone || '');
    setClientAddress(inv.clientAddress || '');

    setCurrency(inv.currency || '₹');
    setDiscountValue(inv.discountValue || 0);
    setDiscountType(inv.discountType || 'flat');
    setPaymentMethod(inv.paymentMethod || 'bank');
    setPaymentDate(inv.paymentDate || '');
    setBankName(inv.bankName || '');
    setBankAccount(inv.bankAccount || '');
    setBankIfsc(inv.bankIfsc || '');
    setPaymentUpi(inv.paymentUpi || '');
    setPaymentUpiApp(inv.paymentUpiApp || '');
    setTermsConditions(inv.termsConditions || '');

    if (inv.items) {
      setInvoiceItems(inv.items.map(item => ({ ...item })));
    }

    if (inv.items) {
      inv.items.forEach(item => {
        if (item.category && !categoriesList.includes(item.category)) {
          setCategoriesList(prev => [...prev, item.category]);
        }
      });
    }

    setActiveTab('editor');
    document.getElementById('invoice-editor-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleInvoiceStatus = async (id) => {
    const idx = savedInvoices.findIndex(inv => inv.id === id);
    if (idx === -1) return;

    const currentStatus = savedInvoices[idx].status;
    let nextStatus = 'Sent';
    if (currentStatus === 'Sent') nextStatus = 'Paid';
    else if (currentStatus === 'Paid') nextStatus = 'Unpaid';
    else nextStatus = 'Sent';

    const updated = [...savedInvoices];
    updated[idx] = { ...updated[idx], status: nextStatus };
    setSavedInvoices(updated);
    localStorage.setItem('milton_invoices', JSON.stringify(updated));

    if (currentId === id) {
      setInvoiceStatus(nextStatus);
    }

    if (authToken) {
      try {
        await fetch(`${BACKEND_URL}/invoices`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify(updated[idx])
        });
      } catch (err) {
        console.error('Error syncing status update:', err);
      }
    }

    if (googleSheetUrl) {
      syncInvoiceToGoogleSheet(updated[idx]);
    }
  };

  const resetForm = () => {
    setCurrentId(null);
    setProjectName('');
    setDefaultDates();
    generateInvoiceNum();
    setInvoiceStatus('Sent');
    setShowStatusStamp(true);
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setClientAddress('');
    setDiscountValue(0);
    setDiscountType('flat');
    setPaymentMethod('bank');
    setPaymentDate('');
    setInvoiceItems([{ id: 'item_' + Date.now(), description: '', category: 'Development', qty: 1, rate: 0 }]);
  };

  const handleResetConfirm = () => {
    if (confirm('Clear the current invoice form inputs?')) {
      resetForm();
    }
  };

  // --- ITEM ROW MANAGEMENT ---
  const handleAddItemRow = () => {
    const newRow = {
      id: 'row_' + Date.now() + '_' + Math.floor(Math.random() * 100),
      description: '',
      category: 'Development',
      qty: 1,
      rate: 0
    };
    setInvoiceItems([...invoiceItems, newRow]);
  };

  const handleRemoveItemRow = (id) => {
    if (invoiceItems.length <= 1) {
      alert('Invoice must contain at least one line item.');
      return;
    }
    setInvoiceItems(invoiceItems.filter(item => item.id !== id));
  };

  const handleItemChange = (id, field, value) => {
    const updated = invoiceItems.map(item => {
      if (item.id === id) {
        let val = value;
        if (field === 'qty') val = parseFloat(value) || 0;
        if (field === 'rate') val = parseFloat(value) || 0;
        return { ...item, [field]: val };
      }
      return item;
    });
    setInvoiceItems(updated);
  };

  const handlePresetClick = (presetKey) => {
    const preset = PRESETS[presetKey];
    if (!preset) return;

    // Replace initial empty row if it hasn't been edited
    let currentItems = [...invoiceItems];
    if (currentItems.length === 1 && !currentItems[0].description && currentItems[0].rate === 0) {
      currentItems = [];
    }

    const newItem = {
      id: 'row_' + Date.now() + '_' + Math.floor(Math.random() * 100),
      description: preset.description,
      category: preset.category,
      qty: preset.qty,
      rate: preset.rate
    };

    setInvoiceItems([...currentItems, newItem]);
  };

  const handleCategorySelect = (rowId, e) => {
    const val = e.target.value;
    if (val === '__custom__') {
      const custom = prompt('Enter custom category name:');
      if (custom && custom.trim()) {
        const clean = custom.trim();
        if (!categoriesList.includes(clean)) {
          setCategoriesList([...categoriesList, clean]);
        }
        handleItemChange(rowId, 'category', clean);
      }
    } else {
      handleItemChange(rowId, 'category', val);
    }
  };

  // --- PRINT / PDF TRIGGER ---
  const triggerPrint = () => {
    if (!clientName) {
      alert('Please fill out client details before printing/saving PDF.');
      return;
    }

    const originalTitle = document.title;
    const cleanProject = (projectName || 'Invoice').replace(/[/\\?%*:|"<>]/g, '-');
    document.title = `${invoiceNumber}_${cleanProject}`;

    window.print();

    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  // --- EXPORTS & BACKUPS ---
  const exportBackupJSON = () => {
    if (savedInvoices.length === 0) {
      alert('No invoices found to export.');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedInvoices, null, 2));
    const dl = document.createElement('a');
    dl.setAttribute("href", dataStr);
    dl.setAttribute("download", `bytechx_invoices_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
  };

  const importBackupJSON = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (Array.isArray(parsed)) {
          const isValid = parsed.every(inv => inv && typeof inv === 'object' && typeof inv.invoiceNumber === 'string' && Array.isArray(inv.items));
          if (!isValid) {
            alert('Invalid backup schema. Choose a valid ByTechX Invoice Backup.');
            return;
          }

          if (confirm(`Merge ${parsed.length} imported invoices with current history? (Cancel will overwrite current local database)`)) {
            const merged = [...savedInvoices];
            parsed.forEach(newInv => {
              const idx = merged.findIndex(inv => inv.id === newInv.id || inv.invoiceNumber === newInv.invoiceNumber);
              if (idx !== -1) merged[idx] = newInv;
              else merged.push(newInv);
            });
            setSavedInvoices(merged);
            localStorage.setItem('milton_invoices', JSON.stringify(merged));
          } else {
            setSavedInvoices(parsed);
            localStorage.setItem('milton_invoices', JSON.stringify(parsed));
          }
          alert('Invoices successfully imported!');
        } else {
          alert('Backup must be an array of invoices.');
        }
      } catch (err) {
        alert('Error parsing JSON backup file: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input selection
  };

  // CSV Helpers
  const escapeCSV = (val) => {
    if (val === undefined || val === null) return '';
    let str = String(val);
    str = str.replace(/"/g, '""');
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      str = `"${str}"`;
    }
    return str;
  };

  const exportSummaryCSV = () => {
    const filtered = getFilteredInvoices();
    if (filtered.length === 0) {
      alert('No invoices matching current filters to export.');
      return;
    }

    const headers = [
      'Invoice Number', 'Project Name', 'Issue Date', 'Due Date', 
      'Payment Status', 'Client Name', 'Client Email', 'Client Phone', 
      'Payment Method', 'Payment Date', 'Total Amount Received'
    ];

    let content = '\uFEFF' + headers.map(escapeCSV).join(',') + '\r\n';

    filtered.forEach(inv => {
      let payDetails = 'Not Specified';
      const pDate = inv.paymentDate ? formatDate(inv.paymentDate) : 'No Date';
      if (inv.paymentMethod === 'hand') {
        payDetails = `By Hand (${pDate})`;
      } else if (inv.paymentMethod === 'upi') {
        payDetails = `UPI (${inv.paymentUpi || 'No ID'}, App: ${inv.paymentUpiApp || 'UPI'}, Date: ${pDate})`;
      } else if (inv.paymentMethod === 'bank') {
        payDetails = `Bank (${inv.bankName || 'No Bank'}, A/C: ${inv.bankAccount || 'No Acc'}, Date: ${pDate})`;
      }

      const totalFormatted = inv.currency + Number(inv.grandTotal).toLocaleString(inv.currency === '₹' ? 'en-IN' : 'en-US', {
        minimumFractionDigits: 2, maximumFractionDigits: 2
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
        payDetails,
        inv.paymentDate ? formatDate(inv.paymentDate) : '-',
        totalFormatted
      ];

      content += row.map(escapeCSV).join(',') + '\r\n';
    });

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `bytechx_bills_summary_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportItemsCSV = () => {
    const filtered = getFilteredInvoices();
    if (filtered.length === 0) {
      alert('No invoices matching current filters to export.');
      return;
    }

    const headers = [
      'Invoice Number', 'Project Name', 'Client Name', 'Issue Date', 'Due Date',
      'Item #', 'Item Description', 'Item Category', 'Quantity', 'Rate', 'Item Total',
      'Invoice Status', 'Currency'
    ];

    let content = '\uFEFF' + headers.map(escapeCSV).join(',') + '\r\n';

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
        content += row.map(escapeCSV).join(',') + '\r\n';
      });
    });

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `bytechx_bill_items_details_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- SPREADSHEET FILTERS & SORTER ---
  const isInvoiceOverdue = (inv) => {
    if (!inv) return false;
    if (inv.status === 'Paid') return false;
    if (inv.status === 'Unpaid') return true;
    if (inv.dueDate) {
      const todayStr = new Date().toISOString().split('T')[0];
      return inv.dueDate < todayStr;
    }
    return false;
  };

  const getFilteredInvoices = () => {
    if (!Array.isArray(savedInvoices)) return [];
    return savedInvoices.filter(inv => {
      if (!inv) return false;
      // 1. Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase().trim();
        const num = (inv.invoiceNumber || '').toLowerCase();
        const proj = (inv.projectName || '').toLowerCase();
        const client = (inv.clientName || '').toLowerCase();
        if (!num.includes(query) && !proj.includes(query) && !client.includes(query)) return false;
      }

      // 2. Status tabs filter
      if (statusFilter !== 'All') {
        if (statusFilter === 'Paid' && inv.status !== 'Paid') return false;
        if (statusFilter === 'Sent' && (inv.status !== 'Sent' || isInvoiceOverdue(inv))) return false;
        if (statusFilter === 'Unpaid' && !isInvoiceOverdue(inv)) return false;
      }

      // 3. Date filters
      if (filterStartDate && inv.issueDate < filterStartDate) return false;
      if (filterEndDate && inv.issueDate > filterEndDate) return false;

      return true;
    });
  };

  const getSortedInvoices = () => {
    const filtered = getFilteredInvoices();
    return filtered.sort((a, b) => {
      let valA = a[sortCol];
      let valB = b[sortCol];

      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      let comparison = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        comparison = valA - valB;
      } else {
        comparison = String(valA).localeCompare(String(valB), undefined, { numeric: true, sensitivity: 'base' });
      }
      return sortDesc ? -comparison : comparison;
    });
  };

  const handleSortClick = (col) => {
    if (sortCol === col) {
      setSortDesc(!sortDesc);
    } else {
      setSortCol(col);
      setSortDesc(false);
    }
  };

  // Stat computations
  const getStats = () => {
    const sums = {}; // currency -> { total, paid, pending }
    
    if (Array.isArray(savedInvoices)) {
      savedInvoices.forEach(inv => {
        if (!inv) return;
        const cur = inv.currency || '₹';
        if (!sums[cur]) {
          sums[cur] = { total: 0, paid: 0, pending: 0 };
        }
        sums[cur].total += inv.grandTotal || 0;
        if (inv.status === 'Paid') {
          sums[cur].paid += inv.grandTotal || 0;
        } else {
          sums[cur].pending += inv.grandTotal || 0;
        }
      });
    }

    const activeCurrency = currency;
    const currencies = Object.keys(sums);

    if (currencies.length === 0) {
      return {
        total: formatCurrency(0, activeCurrency),
        count: 0,
        paid: formatCurrency(0, activeCurrency),
        pending: formatCurrency(0, activeCurrency)
      };
    } else if (currencies.length === 1) {
      const cur = currencies[0];
      return {
        total: formatCurrency(sums[cur].total, cur),
        count: savedInvoices.length,
        paid: formatCurrency(sums[cur].paid, cur),
        pending: formatCurrency(sums[cur].pending, cur)
      };
    } else {
      // Mixed currencies breakdown
      return {
        total: currencies.map(cur => formatCurrency(sums[cur].total, cur)).join(' | '),
        count: savedInvoices.length,
        paid: currencies.map(cur => formatCurrency(sums[cur].paid, cur)).join(' | '),
        pending: currencies.map(cur => formatCurrency(sums[cur].pending, cur)).join(' | ')
      };
    }
  };

  const stats = getStats();
  const sortedInvoices = getSortedInvoices();
  const filteredTotalSum = getFilteredInvoices().reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);

  // Tab count badges
  const getTabCounts = () => {
    const counts = { All: 0, Paid: 0, Sent: 0, Unpaid: 0 };
    if (Array.isArray(savedInvoices)) {
      savedInvoices.forEach(inv => {
        if (!inv) return;
        counts.All++;
        if (inv.status === 'Paid') counts.Paid++;
        else if (isInvoiceOverdue(inv)) counts.Unpaid++;
        else counts.Sent++;
      });
    }
    return counts;
  };
  const tabCounts = getTabCounts();

  // --- RENDER COMPONENT ---
  if (authChecking) {
    return (
      <div className="login-overlay">
        <div style={{ color: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <RotateCcw className="animate-spin" size={32} />
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Loading Workspace Security Settings...</span>
        </div>
      </div>
    );
  }

  // Auth Guard Login View
  if (!currentUser) {
    return (
      <div className="login-overlay">
        <div className="login-card">
          <div className="login-header">
            <img src="/logo.jpg" alt="ByTechX" className="login-logo" />
            <h2>ByTechX dashboard</h2>
            <p>Access the Professional Invoice Manager</p>
          </div>
          
          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Email Address</label>
              <div className="input-wrapper">
                <Mail className="input-icon" />
                <input 
                  type="email" 
                  value={loginEmail} 
                  onChange={(e) => setLoginEmail(e.target.value)} 
                  required 
                  placeholder="admin@example.com" 
                />
              </div>
            </div>
            
            <div className="form-group" style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={loginPassword} 
                  onChange={(e) => setLoginPassword(e.target.value)} 
                  required 
                  placeholder="••••••••" 
                  style={{ paddingRight: '2.5rem' }}
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '12px', background: 'none', border: 'none', 
                    color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center'
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {loginError && <div className="login-error-msg">{loginError}</div>}

            <button type="submit" disabled={isAuthenticating} className="login-submit-btn">
              {isAuthenticating ? (
                <>
                  <RotateCcw className="animate-spin" size={16} /> Verifying Auth Token...
                </>
              ) : (
                <>
                  <ShieldCheck size={16} /> Authenticate Dashboard
                </>
              )}
            </button>

            <button 
              type="button" 
              onClick={() => {
                localStorage.setItem('milton_auth_token', 'local_offline_token');
                setAuthToken('local_offline_token');
              }}
              className="secondary-btn action-btn" 
              style={{ width: '100%', marginTop: '0.75rem', padding: '0.65rem' }}
            >
              Work Offline (Local Storage)
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Main Authenticated Dashboard App
  return (
    <>
      <header className="main-header no-print">
        <div className="header-container">
          <div className="logo-area">
            <img src="/logo.jpg" alt="ByTechX Logo" className="logo-img" />
            <div className="logo-text">
              <h1>ByTechX</h1>
              <span>BEYOND TECHNOLOGY EXPERIENCE</span>
            </div>
          </div>
          <nav className="header-actions">
            <a href="#saved-invoices-section" className="secondary-btn action-btn" style={{ padding: '0.45rem 1rem', textDecoration: 'none', display: 'flex' }}>
              <History size={16} /> History
            </a>
            <button onClick={handleLogout} className="danger-btn action-btn" style={{ padding: '0.45rem 1rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="app-container">
        {/* Statistics section */}
        <section className="dashboard-stats no-print">
          <div className="stat-card">
            <div className="stat-icon bg-indigo"><DollarSign size={20} /></div>
            <div className="stat-details">
              <span className="stat-label">Total Invoiced</span>
              <h3>{stats.total}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon bg-emerald"><FileText size={20} /></div>
            <div className="stat-details">
              <span className="stat-label">Invoices Issued</span>
              <h3>{stats.count}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon bg-amber"><Wallet size={20} /></div>
            <div className="stat-details">
              <span className="stat-label">Received Payments</span>
              <h3>{stats.paid}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon bg-rose"><Clock size={20} /></div>
            <div className="stat-details">
              <span className="stat-label">Pending / Drafts</span>
              <h3>{stats.pending}</h3>
            </div>
          </div>
        </section>

        {/* Mobile View tab selectors */}
        <div className="mobile-tabs no-print">
          <button 
            onClick={() => setActiveTab('editor')} 
            className={`tab-btn ${activeTab === 'editor' ? 'active' : ''}`}
          >
            <Edit2 size={16} /> Form Editor
          </button>
          <button 
            onClick={() => setActiveTab('preview')} 
            className={`tab-btn ${activeTab === 'preview' ? 'active' : ''}`}
          >
            <Eye size={16} /> Live Preview
          </button>
        </div>

        {/* Workspace: Form Editor & Live Preview */}
        <div className={`workspace-grid show-${activeTab}`}>
          
          {/* EDITOR SECTION */}
          <section className="editor-section no-print" id="invoice-editor-form">
            <div className="section-title-bar">
              <h2><Edit2 size={18} style={{ color: 'var(--primary)' }} /> Invoice details</h2>
              <button onClick={handleResetConfirm} className="text-btn danger-hover">
                <RotateCcw size={14} /> Reset Form
              </button>
            </div>

            <form onSubmit={saveInvoice}>
              {/* Meta details */}
              <div className="form-group-row">
                <div className="form-group col-6">
                  <label>Invoice Number</label>
                  <div className="input-wrapper">
                    <Hash className="input-icon" />
                    <input 
                      type="text" 
                      value={invoiceNumber} 
                      onChange={(e) => setInvoiceNumber(e.target.value)} 
                      required 
                      placeholder="BTX-2026-001" 
                    />
                  </div>
                </div>
                <div className="form-group col-6">
                  <label>Project Name</label>
                  <div className="input-wrapper">
                    <Briefcase className="input-icon" />
                    <input 
                      type="text" 
                      value={projectName} 
                      onChange={(e) => setProjectName(e.target.value)} 
                      required 
                      placeholder="E-commerce App Suite" 
                    />
                  </div>
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group col-4">
                  <label>Issue Date</label>
                  <div className="input-wrapper">
                    <Calendar className="input-icon" />
                    <input 
                      type="date" 
                      value={issueDate} 
                      onChange={(e) => setIssueDate(e.target.value)} 
                      required 
                    />
                  </div>
                </div>
                <div className="form-group col-4">
                  <label>Due Date</label>
                  <div className="input-wrapper">
                    <Calendar className="input-icon" />
                    <input 
                      type="date" 
                      value={dueDate} 
                      onChange={(e) => setDueDate(e.target.value)} 
                      disabled={invoiceStatus === 'Paid'} 
                      required={invoiceStatus !== 'Paid'}
                    />
                  </div>
                </div>
                <div className="form-group col-4">
                  <label>Payment Status</label>
                  <div className="input-wrapper">
                    <CreditCard className="input-icon" />
                    <select 
                      value={invoiceStatus} 
                      onChange={(e) => setInvoiceStatus(e.target.value)}
                    >
                      <option value="Sent">Pending Payment (To Pay)</option>
                      <option value="Paid">Already Paid</option>
                      <option value="Unpaid">Unpaid / Overdue</option>
                    </select>
                  </div>
                  <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <input 
                      type="checkbox" 
                      id="stamp-check"
                      checked={showStatusStamp}
                      onChange={(e) => setShowStatusStamp(e.target.checked)}
                      style={{ width: 'auto', cursor: 'pointer', margin: 0 }}
                    />
                    <label htmlFor="stamp-check" style={{ cursor: 'pointer', fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0 }}>
                      Show status stamp
                    </label>
                  </div>
                </div>
              </div>

              {/* Freelancer details */}
              <div className="collapsible-card">
                <div className="card-header">
                  <h3><User size={14} /> Freelancer Details (ByTechX)</h3>
                </div>
                <div className="card-body">
                  <div className="form-group">
                    <label>Freelancer / Company Name</label>
                    <input 
                      type="text" 
                      value={senderName} 
                      onChange={(e) => setSenderName(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group-row">
                    <div className="form-group col-6">
                      <label>Email Address</label>
                      <input 
                        type="email" 
                        value={senderEmail} 
                        onChange={(e) => setSenderEmail(e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="form-group col-6">
                      <label>Phone Number</label>
                      <input 
                        type="text" 
                        value={senderPhone} 
                        onChange={(e) => setSenderPhone(e.target.value)} 
                      />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Address</label>
                    <textarea 
                      value={senderAddress} 
                      onChange={(e) => setSenderAddress(e.target.value)} 
                      rows={2} 
                    />
                  </div>
                </div>
              </div>

              {/* Client details */}
              <div className="collapsible-card">
                <div className="card-header">
                  <h3><Briefcase size={14} /> Client Details</h3>
                </div>
                <div className="card-body">
                  <div className="form-group">
                    <label>Client / Company Name</label>
                    <input 
                      type="text" 
                      value={clientName} 
                      onChange={(e) => setClientName(e.target.value)} 
                      required 
                      placeholder="Acme Corporation Ltd."
                    />
                  </div>
                  <div className="form-group-row">
                    <div className="form-group col-6">
                      <label>Client Email Address</label>
                      <input 
                        type="email" 
                        value={clientEmail} 
                        onChange={(e) => setClientEmail(e.target.value)} 
                        placeholder="billing@acme.com"
                      />
                    </div>
                    <div className="form-group col-6">
                      <label>Client Phone Number</label>
                      <input 
                        type="text" 
                        value={clientPhone} 
                        onChange={(e) => setClientPhone(e.target.value)} 
                        placeholder="+91 87654 32109"
                      />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Client Billing Address</label>
                    <textarea 
                      value={clientAddress} 
                      onChange={(e) => setClientAddress(e.target.value)} 
                      rows={2} 
                      placeholder="Enter client billing address..."
                    />
                  </div>
                </div>
              </div>

              {/* Billable Items */}
              <div className="collapsible-card">
                <div className="card-header">
                  <h3><FileText size={14} /> Billable Items</h3>
                </div>
                <div className="card-body">
                  <div className="presets-container">
                    <span className="presets-title">Quick Add Preset:</span>
                    <div className="preset-buttons">
                      <button type="button" className="preset-btn" onClick={() => handlePresetClick('web-dev')}>Web Dev</button>
                      <button type="button" className="preset-btn" onClick={() => handlePresetClick('app-dev')}>App Dev</button>
                      <button type="button" className="preset-btn" onClick={() => handlePresetClick('ui-ux')}>UI/UX Design</button>
                      <button type="button" className="preset-btn" onClick={() => handlePresetClick('api-int')}>API Config</button>
                      <button type="button" className="preset-btn" onClick={() => handlePresetClick('maintenance')}>Maintenance</button>
                    </div>
                  </div>

                  <div className="item-headers">
                    <span style={{ gridColumn: 'span 1' }}>Description</span>
                    <span>Category</span>
                    <span style={{ textAlign: 'right' }}>Qty/Hrs</span>
                    <span style={{ textAlign: 'right' }}>Rate</span>
                    <span style={{ textAlign: 'right' }}>Amount</span>
                    <span></span>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    {invoiceItems.map((item, idx) => (
                      <div key={item.id} className="item-row-edit">
                        <input 
                          type="text" 
                          placeholder="Item description..." 
                          value={item.description}
                          onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                          required
                        />
                        <select 
                          value={item.category} 
                          onChange={(e) => handleCategorySelect(item.id, e)}
                        >
                          {categoriesList.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                          <option value="__custom__" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>+ Custom Category...</option>
                        </select>
                        <input 
                          type="number" 
                          placeholder="Qty" 
                          min="0" 
                          step="any"
                          value={item.qty}
                          onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                          required
                          style={{ textAlign: 'right' }}
                        />
                        <input 
                          type="number" 
                          placeholder="Rate" 
                          min="0" 
                          step="any"
                          value={item.rate}
                          onChange={(e) => handleItemChange(item.id, 'rate', e.target.value)}
                          required
                          style={{ textAlign: 'right' }}
                        />
                        <div className="item-total-val font-semibold">
                          {formatCurrency((parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0))}
                        </div>
                        <button 
                          type="button" 
                          className="delete-row-btn" 
                          onClick={() => handleRemoveItemRow(item.id)}
                          title="Remove Row"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button 
                    type="button" 
                    onClick={handleAddItemRow} 
                    className="secondary-btn action-btn" 
                    style={{ width: '100%' }}
                  >
                    <Plus size={16} /> Add Item Line
                  </button>
                </div>
              </div>

              {/* Adjustments & Payments */}
              <div className="collapsible-card">
                <div className="card-header">
                  <h3><CreditCard size={14} /> Adjustments & Payments</h3>
                </div>
                <div className="card-body">
                  <div className="form-group-row">
                    <div className="form-group col-4">
                      <label>Currency Symbol</label>
                      <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        <option value="₹">INR (₹)</option>
                        <option value="$">USD ($)</option>
                        <option value="€">EUR (€)</option>
                        <option value="£">GBP (£)</option>
                      </select>
                    </div>
                    <div className="form-group col-4">
                      <label>Discount Value</label>
                      <input 
                        type="number" 
                        min="0" 
                        value={discountValue} 
                        onChange={(e) => setDiscountValue(e.target.value)} 
                        placeholder="0" 
                      />
                    </div>
                    <div className="form-group col-4">
                      <label>Discount Type</label>
                      <select value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
                        <option value="flat">Flat Value</option>
                        <option value="percent">Percentage (%)</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group-row">
                    <div className="form-group col-6">
                      <label>Payment Method</label>
                      <div className="input-wrapper">
                        <CreditCard className="input-icon" />
                        <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                          <option value="bank">Through BANK</option>
                          <option value="upi">Through UPI apps</option>
                          <option value="hand">By Hand</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-group col-6">
                      <label>Payment Date</label>
                      <div className="input-wrapper">
                        <Calendar className="input-icon" />
                        <input 
                          type="date" 
                          value={paymentDate} 
                          onChange={(e) => setPaymentDate(e.target.value)} 
                        />
                      </div>
                    </div>
                  </div>

                  {paymentMethod === 'bank' && (
                    <div className="form-group-row">
                      <div className="form-group col-4">
                        <label>Client's Bank Name</label>
                        <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} />
                      </div>
                      <div className="form-group col-4">
                        <label>Client's Account Number</label>
                        <input type="text" value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} />
                      </div>
                      <div className="form-group col-4">
                        <label>Client's IFSC Code</label>
                        <input type="text" value={bankIfsc} onChange={(e) => setBankIfsc(e.target.value)} />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div className="form-group-row">
                      <div className="form-group col-6">
                        <label>Client's UPI App Name</label>
                        <input type="text" value={paymentUpiApp} onChange={(e) => setPaymentUpiApp(e.target.value)} />
                      </div>
                      <div className="form-group col-6">
                        <label>Client's UPI ID</label>
                        <input type="text" value={paymentUpi} onChange={(e) => setPaymentUpi(e.target.value)} />
                      </div>
                    </div>
                  )}

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Terms & Conditions</label>
                    <textarea 
                      value={termsConditions} 
                      onChange={(e) => setTermsConditions(e.target.value)} 
                      rows={3} 
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="action-buttons-group">
                <button type="submit" className="primary-btn action-btn flex-1">
                  <Database size={16} /> Save Invoice
                </button>
                <button type="button" onClick={triggerPrint} className="accent-btn action-btn flex-1">
                  <Printer size={16} /> Print / Save PDF
                </button>
              </div>
            </form>
          </section>

          {/* LIVE INVOICE PREVIEW SECTION */}
          <section className="preview-section" id="invoice-preview-container">
            <div className="preview-header no-print">
              <span><Eye size={14} /> Live Invoice PDF Preview</span>
              <button onClick={triggerPrint} className="text-btn print-icon-btn" style={{ color: 'var(--primary)' }}>
                <Download size={14} /> Download PDF
              </button>
            </div>

            {/* Paper layout */}
            <div className="a4-paper" id="invoice-print-area">
              {showStatusStamp && (
                <div className={`status-stamp stamp-${invoiceStatus.toLowerCase()}`}>
                  {invoiceStatus === 'Paid' && 'PAID'}
                  {invoiceStatus === 'Sent' && 'PENDING'}
                  {invoiceStatus === 'Unpaid' && 'OVERDUE'}
                </div>
              )}

              <div className="invoice-header">
                <div className="invoice-company-details">
                  <img src="/logo.jpg" alt="ByTechX Logo" className="invoice-logo-img" />
                  <div className="sender-info">
                    <h2>{senderName || 'ByTechX'}</h2>
                    {senderEmail && <p>{senderEmail}</p>}
                    {senderPhone && <p>{senderPhone}</p>}
                    {senderAddress && <p style={{ whiteSpace: 'pre-line' }}>{senderAddress}</p>}
                  </div>
                </div>
                <div className="invoice-title-meta">
                  <h1>INVOICE</h1>
                  <div className="meta-tag-value">
                    <span className="meta-tag">INVOICE NO:</span>
                    <span className="meta-value font-bold">{invoiceNumber || 'BTX-XXXX-XXX'}</span>
                  </div>
                  <div className="meta-tag-value">
                    <span className="meta-tag">DATE:</span>
                    <span className="meta-value">{formatDate(issueDate)}</span>
                  </div>
                  {invoiceStatus !== 'Paid' && dueDate && (
                    <div className="meta-tag-value">
                      <span className="meta-tag">DUE DATE:</span>
                      <span className="meta-value">{formatDate(dueDate)}</span>
                    </div>
                  )}
                </div>
              </div>

              <hr className="divider" />

              <div className="invoice-billing-grid">
                <div className="billing-col">
                  <span className="invoice-section-heading">BILL TO</span>
                  <h3>{clientName || 'Client name not specified'}</h3>
                  {clientAddress && <p style={{ whiteSpace: 'pre-line' }}>{clientAddress}</p>}
                  {clientEmail && <p>{clientEmail}</p>}
                  {clientPhone && <p>{clientPhone}</p>}
                </div>
                <div className="project-col text-right">
                  <span className="invoice-section-heading">PROJECT & DETAILS</span>
                  <h3>{projectName || 'General Service Project'}</h3>
                  <div className="tax-exemption-badge">
                    <ShieldCheck size={12} /> Freelance Services (GST Free)
                  </div>
                </div>
              </div>

              <div className="invoice-items-table-wrapper">
                <table className="invoice-table">
                  <thead>
                    <tr>
                      <th className="col-number">#</th>
                      <th className="col-description">Description</th>
                      <th className="col-category">Category</th>
                      <th className="col-qty text-right">Qty/Hrs</th>
                      <th className="col-rate text-right">Rate</th>
                      <th className="col-total text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceItems.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="col-number">{idx + 1}</td>
                        <td className="col-description font-semibold">{item.description || 'Service line item description'}</td>
                        <td className="col-category">{item.category}</td>
                        <td className="col-qty text-right">{item.qty}</td>
                        <td className="col-rate text-right">{formatCurrency(item.rate)}</td>
                        <td className="col-total text-right">{formatCurrency((parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="invoice-summary-grid">
                <div className="payment-info-box">
                  {invoiceStatus === 'Paid' ? (
                    <>
                      <span className="invoice-section-heading">DETAILS OF PAYMENT METHOD</span>
                      <table className="payment-details-table">
                        <tbody>
                          {paymentMethod === 'hand' && (
                            <>
                              <tr>
                                <td className="lbl">Payment Method:</td>
                                <td className="val">By Hand</td>
                              </tr>
                              {paymentDate && (
                                <tr>
                                  <td className="lbl">Payment Date:</td>
                                  <td className="val">{formatDate(paymentDate)}</td>
                                </tr>
                              )}
                            </>
                          )}
                          {paymentMethod === 'upi' && (
                            <>
                              <tr>
                                <td className="lbl">Payment Method:</td>
                                <td className="val">UPI Apps</td>
                              </tr>
                              <tr>
                                <td className="lbl">UPI App Name:</td>
                                <td className="val">{paymentUpiApp || 'Not Provided'}</td>
                              </tr>
                              <tr>
                                <td className="lbl">UPI ID:</td>
                                <td className="val" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{paymentUpi || 'Not Provided'}</td>
                              </tr>
                              {paymentDate && (
                                <tr>
                                  <td className="lbl">Payment Date:</td>
                                  <td className="val">{formatDate(paymentDate)}</td>
                                </tr>
                              )}
                            </>
                          )}
                          {paymentMethod === 'bank' && (
                            <>
                              <tr>
                                <td className="lbl">Payment Method:</td>
                                <td className="val">Bank Transfer</td>
                              </tr>
                              <tr>
                                <td className="lbl">Bank Name:</td>
                                <td className="val">{bankName || 'Not Provided'}</td>
                              </tr>
                              <tr>
                                <td className="lbl">A/C Number:</td>
                                <td className="val font-semibold">{bankAccount || 'Not Provided'}</td>
                              </tr>
                              <tr>
                                <td className="lbl">IFSC Code:</td>
                                <td className="val">{bankIfsc || 'Not Provided'}</td>
                              </tr>
                              {paymentDate && (
                                <tr>
                                  <td className="lbl">Payment Date:</td>
                                  <td className="val">{formatDate(paymentDate)}</td>
                                </tr>
                              )}
                            </>
                          )}
                        </tbody>
                      </table>
                    </>
                  ) : null}
                  <div className="freelance-gst-note">
                    <strong>Declaration:</strong> As a freelance service provider, this invoice is issued without GST charging (under threshold tax exemption rules for freelance services).
                  </div>
                </div>

                <div className="totals-box">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="total-row" style={{ color: 'var(--success)' }}>
                      <span>Discount ({discountType === 'percent' ? `${discountValue}%` : 'Flat'}):</span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  <div className="total-row grand-total-row">
                    <span>Grand Total:</span>
                    <span>{formatCurrency(grandTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="invoice-footer-grid">
                <div className="terms-notes-box">
                  <span className="invoice-section-heading">TERMS & NOTES</span>
                  <p>{termsConditions}</p>
                </div>
                <div className="signature-box">
                  <span className="invoice-section-heading">{senderName.toUpperCase()}</span>
                  <div className="signature-line"></div>
                  <span className="signature-label">Authorized Signature</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* SPREADSHEET HISTORY MANAGER SECTION */}
        <section className="saved-invoices-section no-print" id="saved-invoices-section">
          <div className="section-title-bar">
            <h2><FileSpreadsheet size={18} style={{ color: 'var(--primary)' }} /> Bills Spreadsheet & Database Manager</h2>
            <div className="history-actions">
              <button type="button" onClick={exportBackupJSON} className="text-btn">
                <Download size={14} /> Export Backup
              </button>
              <label className="text-btn" style={{ cursor: 'pointer' }}>
                <UploadCloud size={14} /> Import Backup
                <input 
                  type="file" 
                  accept=".json" 
                  onChange={importBackupJSON} 
                  style={{ display: 'none' }} 
                />
              </label>
            </div>
          </div>

          {/* Cloud sync panel */}
          <div className="google-sheets-sync-panel">
            <div className="sync-panel-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h3><UploadCloud size={16} /> Google Sheets Cloud Sync</h3>
                <span className={`sync-status-badge status-${syncStatus}`}>
                  {syncStatus === 'connected' && 'Connected'}
                  {syncStatus === 'connecting' && 'Connecting...'}
                  {syncStatus === 'disconnected' && 'Not Connected'}
                </span>
                <button 
                  type="button" 
                  onClick={() => setShowSheetSettings(!showSheetSettings)}
                  className="text-btn" 
                  style={{ padding: '0.2rem 0.4rem' }}
                >
                  <Settings size={14} /> Url settings
                </button>
              </div>
              <div className="sync-actions-group">
                <button 
                  type="button" 
                  disabled={syncStatus === 'connecting' || !googleSheetUrl}
                  onClick={testSyncConnection} 
                  className="secondary-btn action-btn" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                >
                  <Link size={14} /> Test Connection
                </button>
                <button 
                  type="button" 
                  disabled={syncStatus === 'connecting' || !googleSheetUrl}
                  onClick={syncAllHistoryToSheets} 
                  className="accent-btn action-btn" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                >
                  <UploadCloud size={14} /> Sync All History
                </button>
              </div>
            </div>

            {showSheetSettings && (
              <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Google Apps Script Web App Deployment URL</label>
                <input 
                  type="text" 
                  value={googleSheetUrl} 
                  onChange={(e) => setGoogleSheetUrl(e.target.value)} 
                  placeholder="https://script.google.com/macros/s/.../exec"
                  style={{ width: '100%', padding: '0.45rem', fontSize: '0.8rem', border: '1px solid var(--border-color)', borderRadius: '6px' }}
                />
              </div>
            )}
          </div>

          {/* Spreadsheet filter bar */}
          <div className="spreadsheet-bar">
            {/* Search */}
            <div className="spreadsheet-search">
              <Search className="search-icon" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Invoice #, Project, or Client..."
                className="form-group"
                style={{ marginBottom: 0 }}
              />
            </div>

            {/* Date Range filters */}
            <div className="spreadsheet-date-filters">
              <div className="date-input-group">
                <label>From:</label>
                <input type="date" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} />
              </div>
              <div className="date-input-group">
                <label>To:</label>
                <input type="date" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} />
              </div>
              {(filterStartDate || filterEndDate || searchQuery) && (
                <button 
                  type="button" 
                  onClick={() => { setSearchQuery(''); setFilterStartDate(''); setFilterEndDate(''); }} 
                  className="text-btn danger-hover"
                >
                  Clear
                </button>
              )}
            </div>

            {/* CSV export controls */}
            <div className="spreadsheet-exports">
              <button type="button" onClick={exportSummaryCSV} className="accent-btn action-btn" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}>
                <FileSpreadsheet size={14} /> Export Summary CSV
              </button>
              <button type="button" onClick={exportItemsCSV} className="primary-btn action-btn" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}>
                <FileText size={14} /> Export Items CSV
              </button>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="spreadsheet-tabs-row">
            <div className="spreadsheet-tabs">
              <button 
                type="button" 
                className={`sheet-tab ${statusFilter === 'All' ? 'active' : ''}`}
                onClick={() => setStatusFilter('All')}
              >
                All Bills <span className="tab-badge">{tabCounts.All}</span>
              </button>
              <button 
                type="button" 
                className={`sheet-tab ${statusFilter === 'Paid' ? 'active' : ''}`}
                onClick={() => setStatusFilter('Paid')}
              >
                Paid <span className="tab-badge badge-paid-color">{tabCounts.Paid}</span>
              </button>
              <button 
                type="button" 
                className={`sheet-tab ${statusFilter === 'Sent' ? 'active' : ''}`}
                onClick={() => setStatusFilter('Sent')}
              >
                Pending <span className="tab-badge badge-pending-color">{tabCounts.Sent}</span>
              </button>
              <button 
                type="button" 
                className={`sheet-tab ${statusFilter === 'Unpaid' ? 'active' : ''}`}
                onClick={() => setStatusFilter('Unpaid')}
              >
                Overdue <span className="tab-badge badge-overdue-color">{tabCounts.Unpaid}</span>
              </button>
            </div>
          </div>

          {/* Spreadsheet Table */}
          <div className="history-table-wrapper spreadsheet-table-wrapper">
            <table className="history-table spreadsheet-table">
              <thead>
                <tr>
                  <th onClick={() => handleSortClick('invoiceNumber')} className="sortable">Invoice # {sortCol === 'invoiceNumber' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('projectName')} className="sortable">Project Name {sortCol === 'projectName' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('issueDate')} className="sortable">Issue Date {sortCol === 'issueDate' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('dueDate')} className="sortable">Due Date {sortCol === 'dueDate' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('status')} className="sortable">Payment Status {sortCol === 'status' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('clientName')} className="sortable">Client Company {sortCol === 'clientName' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('clientEmail')} className="sortable">Client Email {sortCol === 'clientEmail' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('clientPhone')} className="sortable">Client Phone {sortCol === 'clientPhone' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('paymentMethod')} className="sortable">Payment Method {sortCol === 'paymentMethod' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('paymentDate')} className="sortable">Payment Date {sortCol === 'paymentDate' && (sortDesc ? '↓' : '↑')}</th>
                  <th onClick={() => handleSortClick('grandTotal')} className="sortable text-right">Total Amount {sortCol === 'grandTotal' && (sortDesc ? '↓' : '↑')}</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={12} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No saved invoices found matching current filters.
                    </td>
                  </tr>
                ) : (
                  sortedInvoices.map((inv) => {
                    const overdue = isInvoiceOverdue(inv);
                    let badgeClass = 'badge-unpaid';
                    let badgeLabel = inv.status;
                    let badgeIcon = <AlertCircle size={12} />;

                    if (inv.status === 'Paid') {
                      badgeClass = 'badge-paid';
                      badgeLabel = 'Paid';
                      badgeIcon = <Check size={12} />;
                    } else if (overdue) {
                      badgeClass = 'badge-unpaid';
                      badgeLabel = 'Overdue';
                      badgeIcon = <AlertCircle size={12} />;
                    } else if (inv.status === 'Sent') {
                      badgeClass = 'badge-sent';
                      badgeLabel = 'Pending';
                      badgeIcon = <Clock size={12} />;
                    }

                    // Payment method string format
                    let payMethodDetails = 'Not Specified';
                    const payDateFormatted = inv.paymentDate ? formatDate(inv.paymentDate) : 'No Date';
                    if (inv.paymentMethod === 'hand') {
                      payMethodDetails = `By Hand (${payDateFormatted})`;
                    } else if (inv.paymentMethod === 'upi') {
                      payMethodDetails = `UPI (${inv.paymentUpi || 'No ID'}, App: ${inv.paymentUpiApp || 'UPI'}, Date: ${payDateFormatted})`;
                    } else if (inv.paymentMethod === 'bank') {
                      payMethodDetails = `Bank (Bank: ${inv.bankName || 'No Bank'}, A/C: ${inv.bankAccount || 'No Acc'}, Date: ${payDateFormatted})`;
                    }

                    return (
                      <tr key={inv.id}>
                        <td style={{ fontWeight: 'bold' }}>{inv.invoiceNumber}</td>
                        <td>{inv.projectName || 'General Service'}</td>
                        <td>{formatDate(inv.issueDate)}</td>
                        <td>{inv.dueDate ? formatDate(inv.dueDate) : '-'}</td>
                        <td>
                          <span 
                            onClick={() => toggleInvoiceStatus(inv.id)} 
                            className={`badge ${badgeClass}`} 
                            title="Click to cycle status"
                          >
                            {badgeIcon} {badgeLabel}
                          </span>
                        </td>
                        <td>{inv.clientName}</td>
                        <td>{inv.clientEmail || '-'}</td>
                        <td>{inv.clientPhone || '-'}</td>
                        <td 
                          style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }} 
                          title={payMethodDetails}
                        >
                          {payMethodDetails}
                        </td>
                        <td>{inv.paymentDate ? formatDate(inv.paymentDate) : '-'}</td>
                        <td className="font-semibold text-right">{formatCurrency(inv.grandTotal, inv.currency)}</td>
                        <td>
                          <button 
                            type="button" 
                            onClick={() => loadInvoiceToForm(inv)} 
                            className="badge-btn" 
                            title="Edit"
                          >
                            <Edit2 size={12} /> Edit
                          </button>
                          <button 
                            type="button" 
                            onClick={() => duplicateInvoice(inv)} 
                            className="badge-btn" 
                            title="Copy Details"
                          >
                            <Copy size={12} /> Copy
                          </button>
                          <button 
                            type="button" 
                            onClick={() => deleteInvoice(inv.id)} 
                            className="badge-btn danger" 
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {sortedInvoices.length > 0 && (
                <tfoot>
                  <tr className="tfoot-totals-row">
                    <td colSpan={10} style={{ textAlign: 'right', fontWeight: 'bold' }}>Filtered Spreadsheet Totals:</td>
                    <td className="font-bold text-right" style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>
                      {formatCurrency(filteredTotalSum)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>
      </main>

      <footer className="main-footer no-print">
        <p>&copy; 2026 ByTechX Studios. All Rights Reserved. Custom Build Freelancer Tool.</p>
      </footer>
    </>
  );
}
