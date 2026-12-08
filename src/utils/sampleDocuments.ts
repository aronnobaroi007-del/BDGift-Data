export function createSampleCourierSlipDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Clean off-white paper backdrop
  ctx.fillStyle = '#fcfcf9';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle outer slip border
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

  // Header band
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(28, 28, canvas.width - 56, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('GREENLINE PARCEL & COURIER MEMO', 54, 72);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('INVOICE: GL-2026-8842  |  ORDER: 08/12/2026  |  DELIVERY: 10/12/2026', 54, 100);

  // Divider line
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(480, 134);
  ctx.lineTo(480, 510);
  ctx.stroke();

  // Left block: SENDER (প্রেরক)
  ctx.fillStyle = '#0f766e';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('SENDER (প্রেরক / যিনি পাঠাবেন):', 56, 174);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Bengal Loom & Craft House', 56, 222);

  ctx.font = '21px monospace';
  ctx.fillText('Phone: +880 1819-445566', 56, 268);

  ctx.font = '20px sans-serif';
  ctx.fillText('Address: Shop 14, Ground Floor,', 56, 316);
  ctx.fillText('Mirpur-10, Dhaka-1216', 56, 348);

  // Right block: CUSTOMER / RECIPIENT (কাস্টমার)
  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('CUSTOMER / TO (কাস্টমার / প্রাপক):', 512, 174);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Md. Tariqul Islam', 512, 222);

  ctx.font = '21px monospace';
  ctx.fillText('Mobile: 01715-889900', 512, 268);

  ctx.font = '20px sans-serif';
  ctx.fillText('House 42, Road 9/A,', 512, 316);
  ctx.fillText('Dhanmondi, Dhaka-1209', 512, 348);

  // Bottom parcel details box
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(56, 524, canvas.width - 112, 94);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 524, canvas.width - 112, 94);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Items: Handloom Panjabi (2 Pcs), Luxury Gift Box (1 Pc), Perfume (1 Pc)', 78, 564);
  ctx.font = 'bold 22px monospace';
  ctx.fillText('TOTAL QTY: 4   |   COD AMOUNT: 2,850 BDT', 78, 600);

  return canvas.toDataURL('image/png');
}

export function getSampleOrderText(lang: 'bn' | 'en'): string {
  if (lang === 'bn') {
    return `প্রেরক: বিডি গিফট হাউস
ফোন: 01812-334455
ঠিকানা: দোকান ১২, বসুন্ধরা সিটি, পান্থপথ, ঢাকা

কাস্টমার: সাদিয়া আফরিন
মোবাইল: ০১৭১৪-৫৫৬৬৭৭
ঠিকানা: বাড়ি ২৫, রোড ৪, খুলশী, চট্টগ্রাম
অর্ডারকৃত আইটেম: কাস্টম গিফট হ্যাম্পার (১টি), চকলেট বক্স (২টি), শুভেচ্ছা কার্ড (১টি)
মোট পরিমাণ: ৪টি
অর্ডারের তারিখ: ০৮/১২/২০২৬
ডেলিভারির তারিখ: ১০/১২/২০২৬
ক্যাশ অন ডেলিভারি: ১,৬৫০ টাকা`;
  }
  return `Sender: BD Gift House
Phone: 01812-334455
Address: Shop 12, Bashundhara City, Panthapath, Dhaka

Customer: Sadia Afrin
Mobile: 01714-556677
Address: House 25, Road 4, Khulshi, Chattogram
Ordered Items: Custom Gift Hamper (1 pc), Chocolate Box (2 pcs), Greeting Card (1 pc)
Total Qty: 4
Order Date: 08/12/2026
Delivery Date: 10/12/2026
COD: 1650 BDT`;
}

