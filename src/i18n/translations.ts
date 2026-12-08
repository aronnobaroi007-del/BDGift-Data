import type { Language } from '../types/document';

export const TRANSLATIONS: Record<
  Language,
  {
    brand: string;
    navScan: string;
    navSheet: string;
    navInstall: string;
    exportExcelBtn: string;
    installAppBtn: string;
    heroTitle: string;
    heroSubtitle: string;
    uploadTitle: string;
    uploadHint: string;
    choosePhotosBtn: string;
    cameraBtn: string;
    trySampleBtn: string;
    trySampleLoading: string;
    inputModePhoto: string;
    inputModeText: string;
    textUploadTitle: string;
    textUploadHint: string;
    textPlaceholder: string;
    extractTextBtn: string;
    extractingTextBtn: string;
    trySampleTextBtn: string;
    clearTextBtn: string;
    textTooShortError: string;
    queueTitle: string;
    processingStatus: string;
    doneStatus: string;
    errorStatus: string;
    statTotalDocs: string;
    statCustomers: string;
    statSenders: string;
    statReadyRows: string;
    sheetTitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterComplete: string;
    filterReview: string;
    addRowBtn: string;
    copySheetBtn: string;
    copiedFeedback: string;
    clearAllBtn: string;
    emptyTitle: string;
    emptyBody: string;
    colSl: string;
    colCustomerName: string;
    colCustomerPhone: string;
    colCustomerAddress: string;
    colSenderName: string;
    colSenderPhone: string;
    colSenderAddress: string;
    colOrderedItems: string;
    colItemQty: string;
    colOrderDate: string;
    colDeliveryDate: string;
    colProductNote: string;
    colCod: string;
    colStatus: string;
    colActions: string;
    toggleItemsLabel: string;
    toggleDatesLabel: string;
    orderedItemsPlaceholder: string;
    datePlaceholder: string;
    statusComplete: string;
    statusReview: string;
    duplicatePhoneTag: string;
    inspectBtn: string;
    deleteBtn: string;
    modalTitle: string;
    customerSection: string;
    senderSection: string;
    extraSection: string;
    closeBtn: string;
    saveChangesBtn: string;
    noPreviewMsg: string;
    installModalTitle: string;
    installModalSubtitle: string;
    installAndroidTitle: string;
    installAndroidSteps: string[];
    installPcTitle: string;
    installPcSteps: string[];
    installIosTitle: string;
    installIosSteps: string[];
    installNowCta: string;
    alreadyInstalled: string;
    offlineBanner: string;
    errorPrefix: string;
    invoiceLabel: string;
    sourceLabel: string;
  }
> = {
  bn: {
    brand: 'BDGIFT DATABASE',
    navScan: 'স্ক্যান',
    navSheet: 'শীট',
    navInstall: 'অ্যাপ ইনস্টল',
    exportExcelBtn: 'Excel (.xlsx) ডাউনলোড',
    installAppBtn: 'অ্যাপ ইনস্টল করুন',
    heroTitle: 'ছবি বা লেখা থেকে কাস্টমার, প্রেরক ও অর্ডারকৃত আইটেম আলাদা করে Excel শীট বানান',
    heroSubtitle:
      'ইনভয়েস, কুরিয়ার স্লিপ বা মেসেঞ্জার/হোয়াটসঅ্যাপের অর্ডার দিন—কাস্টমার, প্রেরক এবং কী কী জিনিস বা আইটেম অর্ডার করা হয়েছে সব স্বয়ংক্রিয়ভাবে আলাদা কলামে Excel শীটে সাজানো হবে।',
    uploadTitle: 'ডকুমেন্টের ছবি আপলোড করুন বা টেনে আনুন',
    uploadHint:
      'একসাথে একাধিক ছবি (JPG, PNG, WEBP, HEIC) বা PDF দিন অথবা Ctrl+V দিয়ে পেস্ট করুন · বাংলা ও ইংরেজি সাপোর্টেড',
    choosePhotosBtn: 'গ্যালারি / ফাইল থেকে ছবি দিন',
    cameraBtn: 'ক্যামেরা দিয়ে ছবি তুলুন',
    trySampleBtn: 'নমুনা কুরিয়ার স্লিপ দিয়ে পরীক্ষা করুন',
    trySampleLoading: 'নমুনা বিশ্লেষণ হচ্ছে...',
    inputModePhoto: 'ছবি / ফাইল আপলোড',
    inputModeText: 'লেখা / মেসেজ দিন',
    textUploadTitle: 'অর্ডার বা ডকুমেন্টের লেখা পেস্ট করুন বা লিখুন',
    textUploadHint:
      'WhatsApp, Messenger বা কপি করা অর্ডার মেসেজ (একটি বা একাধিক অর্ডার একসাথে) লিখে বা পেস্ট করে কাস্টমার, প্রেরক ও অর্ডারকৃত আইটেম সরাসরি Excel শীটে সাজান।',
    textPlaceholder:
      'উদাহরণ:\nপ্রেরক: বিডি গিফট হাউস, 01812334455, মিরপুর ১০, ঢাকা\nকাস্টমার: তানভীর আহমেদ, 01755443322, আগ্রাবাদ, চট্টগ্রাম\nঅর্ডারকৃত আইটেম: গিফট বক্স (২টি), চকলেট প্যাক (১টি)\nঅর্ডারের তারিখ: ০৮/১২/২০২৬, ডেলিভারির তারিখ: ১০/১২/২০২৬, টাকা: ১৬৫০',
    extractTextBtn: 'লেখা থেকে তথ্য আলাদা করুন',
    extractingTextBtn: 'লেখা বিশ্লেষণ হচ্ছে...',
    trySampleTextBtn: 'নমুনা লেখা বসিয়ে দেখুন',
    clearTextBtn: 'মুছে ফেলুন',
    textTooShortError: 'অনুগ্রহ করে কাস্টমার বা প্রেরকের তথ্যসহ অন্তত কয়েকটি শব্দ লিখুন।',
    queueTitle: 'প্রসেসিং তালিকা',
    processingStatus: 'তথ্য বের করা হচ্ছে...',
    doneStatus: 'সম্পন্ন',
    errorStatus: 'ব্যর্থ হয়েছে',
    statTotalDocs: 'মোট এন্ট্রি',
    statCustomers: 'কাস্টমার',
    statSenders: 'প্রেরক',
    statReadyRows: 'সম্পূর্ণ সারি',
    sheetTitle: 'কাস্টমার, প্রেরক ও অর্ডার আইটেম শীট',
    searchPlaceholder: 'নাম, ফোন, ঠিকানা, আইটেম বা তারিখ দিয়ে খুঁজুন...',
    filterAll: 'সবগুলো',
    filterComplete: 'সম্পূর্ণ',
    filterReview: 'যাচাই প্রয়োজন',
    addRowBtn: 'নতুন সারি',
    copySheetBtn: 'শীট কপি',
    copiedFeedback: 'কপি হয়েছে!',
    clearAllBtn: 'সব মুছুন',
    emptyTitle: 'এখনো কোনো ডকুমেন্ট স্ক্যান করা হয়নি',
    emptyBody:
      'উপরের বক্সে একটি ইনভয়েস বা কুরিয়ার স্লিপের ছবি আপলোড করুন, অথবা "নমুনা কুরিয়ার স্লিপ দিয়ে পরীক্ষা করুন" বাটনে ক্লিক করে দেখুন।',
    colSl: '#',
    colCustomerName: 'কাস্টমারের নাম',
    colCustomerPhone: 'কাস্টমারের ফোন',
    colCustomerAddress: 'কাস্টমারের ঠিকানা',
    colSenderName: 'প্রেরকের নাম',
    colSenderPhone: 'প্রেরকের ফোন',
    colSenderAddress: 'প্রেরকের ঠিকানা',
    colOrderedItems: 'অর্ডারকৃত আইটেম / জিনিস',
    colItemQty: 'পরিমাণ',
    colOrderDate: 'অর্ডারের তারিখ',
    colDeliveryDate: 'ডেলিভারির তারিখ',
    colProductNote: 'ডেলিভারি নোট',
    colCod: 'টাকা (COD)',
    colStatus: 'অবস্থা',
    colActions: 'অ্যাকশন',
    toggleItemsLabel: 'অর্ডার আইটেম শীটে দেখান',
    toggleDatesLabel: 'অর্ডার ও ডেলিভারি তারিখ',
    orderedItemsPlaceholder: 'কি কি জিনিস অর্ডার করা হয়েছে...',
    datePlaceholder: 'DD/MM/YYYY',
    statusComplete: 'সম্পূর্ণ',
    statusReview: 'যাচাই করুন',
    duplicatePhoneTag: 'ডুপ্লিকেট ফোন',
    inspectBtn: 'ছবি ও বিস্তারিত',
    deleteBtn: 'মুছুন',
    modalTitle: 'ডকুমেন্ট যাচাই ও এডিট করুন',
    customerSection: 'কাস্টমার / প্রাপকের তথ্য',
    senderSection: 'প্রেরকের তথ্য (যিনি প্রোডাক্ট পাঠাচ্ছেন)',
    extraSection: 'অর্ডারকৃত আইটেম ও পার্সেল তথ্য',
    closeBtn: 'বন্ধ করুন',
    saveChangesBtn: 'সেভ করুন',
    noPreviewMsg: 'ম্যানুয়াল এন্ট্রি — কোনো ছবি সংযুক্ত নেই',
    installModalTitle: 'PC ও মোবাইলে অ্যাপ হিসেবে ইনস্টল করুন',
    installModalSubtitle:
      'কোনো আলাদা APK ডাউনলোড ছাড়াই সরাসরি আপনার অ্যান্ড্রয়েড ফোন, আইফোন অথবা কম্পিউটারে অ্যাপ হিসেবে সেভ করে অফলাইনেও শীট এডিট করতে পারবেন।',
    installAndroidTitle: 'Android মোবাইলে (Chrome)',
    installAndroidSteps: [
      'নিচের "Install App" বাটনে ট্যাপ করুন, অথবা ব্রাউজারের উপরে ডানদিকের ⋮ মেনু খুলুন।',
      '"Add to Home screen" বা "Install app" সিলেক্ট করুন।',
      'হোম স্ক্রিনে আইকন চলে আসবে এবং নেটিভ অ্যাপের মতো খুলবে।',
    ],
    installPcTitle: 'Windows / Mac PC-তে (Chrome বা Edge)',
    installPcSteps: [
      'ব্রাউজারের অ্যাড্রেস বারের ডানদিকের Install আইকনে ক্লিক করুন (অথবা নিচের বাটনে)।',
      '"Install" নিশ্চিত করলে ডেস্কটপে শর্টকাট ও আলাদা অ্যাপ উইন্ডো তৈরি হবে।',
    ],
    installIosTitle: 'iPhone / iPad-এ (Safari)',
    installIosSteps: [
      'Safari-র নিচের Share আইকনে ট্যাপ করুন।',
      'স্ক্রল করে "Add to Home Screen" সিলেক্ট করে Add চাপুন।',
    ],
    installNowCta: 'এখনই অ্যাপ ইনস্টল করুন',
    alreadyInstalled: 'অ্যাপটি ইতিমধ্যে ইনস্টল করা আছে',
    offlineBanner: 'অফলাইন মোড — সংরক্ষিত শীট দেখা ও ডাউনলোড করা যাচ্ছে।',
    errorPrefix: 'ত্রুটি:',
    invoiceLabel: 'ইনভয়েস নং',
    sourceLabel: 'ফাইল',
  },
  en: {
    brand: 'BDGIFT DATABASE',
    navScan: 'Scan',
    navSheet: 'Sheet',
    navInstall: 'Install App',
    exportExcelBtn: 'Download Excel (.xlsx)',
    installAppBtn: 'Install App',
    heroTitle: 'Separate Customer, Sender & Ordered Items from photos or text into Excel',
    heroSubtitle:
      'Upload invoices, courier slips, or paste WhatsApp/Messenger order messages—automatically separate Customer, Sender, and every ordered item into a clean Excel spreadsheet.',
    uploadTitle: 'Drop document photos here or select files',
    uploadHint:
      'Supports batch photos (JPG, PNG, WEBP, HEIC), PDFs, or Ctrl+V paste · Bengali & English documents',
    choosePhotosBtn: 'Choose Photos',
    cameraBtn: 'Take Photo',
    trySampleBtn: 'Try Sample Courier Slip',
    trySampleLoading: 'Extracting sample...',
    inputModePhoto: 'Photo / File',
    inputModeText: 'Paste / Type Text',
    textUploadTitle: 'Paste or type order / document text',
    textUploadHint:
      'Paste WhatsApp, Messenger, or copied order notes (single or multiple orders at once) to separate Customer, Sender, and Ordered Items automatically.',
    textPlaceholder:
      'Example:\nSender: BD Gift House, 01812334455, Mirpur 10, Dhaka\nCustomer: Tanvir Ahmed, 01755443322, Agrabad, Chattogram\nOrdered Items: Gift Box (2 pcs), Chocolate Pack (1 pc)\nOrder Date: 08/12/2026, Delivery Date: 10/12/2026, COD: 1650',
    extractTextBtn: 'Extract from Text',
    extractingTextBtn: 'Extracting text...',
    trySampleTextBtn: 'Load Sample Text',
    clearTextBtn: 'Clear',
    textTooShortError: 'Please enter at least a few words containing customer or sender details.',
    queueTitle: 'Extraction Queue',
    processingStatus: 'Extracting fields...',
    doneStatus: 'Done',
    errorStatus: 'Failed',
    statTotalDocs: 'Total Entries',
    statCustomers: 'Customers',
    statSenders: 'Senders',
    statReadyRows: 'Complete Rows',
    sheetTitle: 'Customer, Sender & Ordered Items Sheet',
    searchPlaceholder: 'Search name, phone, address, item, or date...',
    filterAll: 'All',
    filterComplete: 'Complete',
    filterReview: 'Needs Review',
    addRowBtn: 'Add Row',
    copySheetBtn: 'Copy TSV',
    copiedFeedback: 'Copied!',
    clearAllBtn: 'Clear All',
    emptyTitle: 'No documents extracted yet',
    emptyBody:
      'Upload an invoice or parcel slip photo above, or click "Try Sample Courier Slip" to see automatic Customer, Sender & Ordered Item separation.',
    colSl: '#',
    colCustomerName: 'Customer Name',
    colCustomerPhone: 'Customer Phone',
    colCustomerAddress: 'Customer Address',
    colSenderName: 'Sender Name',
    colSenderPhone: 'Sender Phone',
    colSenderAddress: 'Sender Address',
    colOrderedItems: 'Ordered Items',
    colItemQty: 'Qty',
    colOrderDate: 'Order Date',
    colDeliveryDate: 'Delivery Date',
    colProductNote: 'Delivery Note',
    colCod: 'Amount (COD)',
    colStatus: 'Status',
    colActions: 'Actions',
    toggleItemsLabel: 'Include Ordered Items',
    toggleDatesLabel: 'Order & Delivery Dates',
    orderedItemsPlaceholder: 'Items ordered...',
    datePlaceholder: 'DD/MM/YYYY',
    statusComplete: 'Complete',
    statusReview: 'Review',
    duplicatePhoneTag: 'Duplicate Phone',
    inspectBtn: 'Inspect & Edit',
    deleteBtn: 'Delete',
    modalTitle: 'Inspect Document & Edit Fields',
    customerSection: 'Customer / Recipient Details',
    senderSection: 'Sender / Dispatcher Details',
    extraSection: 'Ordered Items & Parcel Details',
    closeBtn: 'Close',
    saveChangesBtn: 'Save Changes',
    noPreviewMsg: 'Manual entry — no document photo attached',
    installModalTitle: 'Install on PC & Mobile',
    installModalSubtitle:
      'Install BDGIFT DATABASE directly onto your Android phone, iPhone, or Windows/Mac PC as a standalone app—no APK file required, with offline sheet access.',
    installAndroidTitle: 'Android Mobile (Chrome)',
    installAndroidSteps: [
      'Tap "Install App Now" below, or open Chrome menu (⋮) in the top right.',
      'Select "Install app" or "Add to Home screen".',
      'Launch BDGIFT DATABASE directly from your home screen like a native app.',
    ],
    installPcTitle: 'Windows / Mac PC (Chrome or Edge)',
    installPcSteps: [
      'Click the Install icon on the right side of the browser address bar (or the button below).',
      'Confirm "Install" to add BDGIFT DATABASE to your desktop and Start Menu / Applications.',
    ],
    installIosTitle: 'iPhone / iPad (Safari)',
    installIosSteps: [
      'Tap the Share icon in Safari’s bottom toolbar.',
      'Scroll down and tap "Add to Home Screen".',
    ],
    installNowCta: 'Install App Now',
    alreadyInstalled: 'App is already installed in standalone mode',
    offlineBanner: 'Offline mode — cached spreadsheet editing & Excel export remain available.',
    errorPrefix: 'Error:',
    invoiceLabel: 'Invoice No',
    sourceLabel: 'Source',
  },
};
