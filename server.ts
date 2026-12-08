import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const rawKey = process.env.GEMINI_API_KEY ?? '';
  const apiKey = rawKey.trim().replace(/^['"]|['"]$/g, '');
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        /\b(429|500|502|503|504)\b/.test(msg) ||
        /RESOURCE_EXHAUSTED|UNAVAILABLE|ETIMEDOUT|ECONNRESET|fetch failed/i.test(msg);
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function formatGeminiApiError(err: unknown): { statusCode: number; message: string } {
  const raw = err instanceof Error ? err.message : 'Failed to extract document fields.';

  if (
    /UNAUTHENTICATED|API_KEY_INVALID|API key not valid|ACCESS_TOKEN_TYPE_UNSUPPORTED|GEMINI_API_KEY/i.test(
      raw
    )
  ) {
    return {
      statusCode: 401,
      message:
        'Gemini API Key সঠিক নয় বা মেয়াদ শেষ হয়েছে। অনুগ্রহ করে AI Studio-এর Settings > Secrets প্যানেল থেকে একটি বৈধ GEMINI_API_KEY সেট করুন (এবং পাবলিশ করা অ্যাপ হলে পুনরায় Publish করুন)। / Invalid Gemini API key — please check or select a valid GEMINI_API_KEY in AI Studio Settings > Secrets.',
    };
  }

  if (/PERMISSION_DENIED|\b403\b/i.test(raw)) {
    return {
      statusCode: 403,
      message:
        'এই Gemini API Key-তে অনুমতি নেই। অনুগ্রহ করে Settings > Secrets থেকে আপনার API Key যাচাই করুন। / Permission denied — please verify your GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  if (/RESOURCE_EXHAUSTED|\b429\b/i.test(raw)) {
    return {
      statusCode: 429,
      message:
        'API ব্যবহারের সীমা পূর্ণ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন অথবা Settings > Secrets থেকে বিলিং-সক্রিয় API Key নির্বাচন করুন। / Rate limit reached — please retry shortly or select a billing-enabled API key in Settings > Secrets.',
    };
  }

  return {
    statusCode: 500,
    message: raw,
  };
}

function normalizeMimeType(rawMime?: string): string {
  const clean = (rawMime || 'image/jpeg').toLowerCase().trim();
  if (clean === 'image/jpg') return 'image/jpeg';
  if (clean === 'application/octet-stream' || !clean) return 'image/jpeg';
  return clean;
}

function parseImagePayload(imageBase64: string, mimeType?: string) {
  const dataUrlMatch = /^data:([^;]*);base64,(.+)$/s.exec(imageBase64.trim());
  if (dataUrlMatch) {
    return {
      mimeType: normalizeMimeType(dataUrlMatch[1] || mimeType),
      data: dataUrlMatch[2],
    };
  }
  return {
    mimeType: normalizeMimeType(mimeType),
    data: imageBase64.trim(),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '20mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'bdgift-database-api' });
  });

  const recordSchema = {
    type: Type.OBJECT,
    properties: {
      customerName: {
        type: Type.STRING,
        description: 'Full name of the customer or parcel recipient.',
      },
      customerPhone: {
        type: Type.STRING,
        description: 'Phone number of the customer or recipient.',
      },
      customerAddress: {
        type: Type.STRING,
        description: 'Delivery address of the customer or recipient.',
      },
      senderName: {
        type: Type.STRING,
        description: 'Name of the sender, merchant, shop, or person dispatching the product.',
      },
      senderPhone: {
        type: Type.STRING,
        description: 'Phone number of the sender or merchant.',
      },
      senderAddress: {
        type: Type.STRING,
        description: 'Address of the sender or merchant.',
      },
      orderedItems: {
        type: Type.STRING,
        description:
          'Comma-separated list of ALL ordered products/items/gifts with their quantities, sizes, or colors if present (e.g. "Chocolate Box x2, Teddy Bear x1"). Empty string if none mentioned.',
      },
      itemQuantity: {
        type: Type.STRING,
        description:
          'Total quantity/count of ordered items if stated or clearly countable from the item list (e.g. "3"). Empty string if not stated.',
      },
      orderDate: {
        type: Type.STRING,
        description:
          'Date when the order was placed or invoice/memo date (e.g. "08/12/2026" or "08 Dec 2026"). Empty string if not mentioned.',
      },
      deliveryDate: {
        type: Type.STRING,
        description:
          'Scheduled, requested, or expected delivery date (e.g. "10/12/2026" or "10 Dec 2026"). Empty string if not mentioned.',
      },
      productNote: {
        type: Type.STRING,
        description:
          'Extra delivery instructions or parcel notes (e.g. gift wrap, fragile, call before delivery) if shown.',
      },
      codAmount: {
        type: Type.STRING,
        description: 'COD or total invoice amount if shown.',
      },
      invoiceNo: {
        type: Type.STRING,
        description: 'Invoice or memo reference number if shown.',
      },
    },
    required: [
      'customerName',
      'customerPhone',
      'customerAddress',
      'senderName',
      'senderPhone',
      'senderAddress',
      'orderedItems',
      'itemQuantity',
      'orderDate',
      'deliveryDate',
      'productNote',
      'codAmount',
      'invoiceNo',
    ],
  };

  app.post(['/api/extract-document', '/api/extract-document/'], async (req, res) => {
    try {
      const { imageBase64, mimeType, documentText } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        documentText?: string;
      };

      const ai = getGeminiClient();

      // Mode 1: Raw text / WhatsApp / Messenger order text extraction
      if (typeof documentText === 'string' && documentText.trim().length > 0) {
        const cleanInput = documentText.trim();
        if (cleanInput.length < 8) {
          res.status(400).json({
            error: 'Please enter at least a few words of order or contact text.',
          });
          return;
        }
        if (cleanInput.length > 30000) {
          res.status(400).json({
            error: 'Text input is too long (maximum 30,000 characters per batch).',
          });
          return;
        }

        const textPrompt = `You are a strict data-extraction engine for courier orders, gift orders, invoices, and WhatsApp/Messenger order messages (Bengali, English, or Banglish).

Analyze the provided text and extract ONLY details that are EXPLICITLY PRESENT in the text into one or more parcel records:
1. CUSTOMER / RECIPIENT (কাস্টমার / প্রাপক — the buyer or receiver receiving the parcel/gift):
   - customerName
   - customerPhone (convert Bengali numerals ০-৯ to digits 0-9 if present)
   - customerAddress (delivery address)

2. SENDER / DISPATCHER (প্রেরক / যে পাঠাবে — the sender, shop, or person sending the product/gift):
   - senderName
   - senderPhone
   - senderAddress

3. ORDERED ITEMS / PRODUCTS (কি কি জিনিস বা আইটেম অর্ডার করা হয়েছে):
   - orderedItems: list EVERY ordered product, gift, or item separated by commas, including each item's quantity, size, or variant if mentioned (e.g., "কাস্টম গিফট হ্যাম্পার (১টি), চকলেট বক্স (২টি)"). Keep item names in their original language (Bengali or English).
   - itemQuantity: total quantity/piece count if stated or clearly sum of listed items (convert Bengali digits ০-৯ to 0-9).

4. DATES (অর্ডার ও ডেলিভারির তারিখ):
   - orderDate: date the order was placed or memo/invoice date (look for "Order Date", "Date", "অর্ডারের তারিখ", "তারিখ"). Convert Bengali numerals ০-৯ to digits 0-9.
   - deliveryDate: expected/requested delivery date (look for "Delivery Date", "Deliver on", "ডেলিভারির তারিখ", "ডেলিভারি হবে", "পাঠাতে হবে"). Convert Bengali numerals ০-৯ to digits 0-9.

5. Optional parcel metadata:
   - productNote: special delivery instructions or gift message/note (do not duplicate orderedItems unless there is a separate note)
   - codAmount: COD / payable amount
   - invoiceNo: invoice or order reference ID

STRICT GROUNDING RULES:
- Extract ONLY names, phone numbers, addresses, items, and dates explicitly written in the text.
- If a field is missing from the text, output an empty string "" for that field. NEVER invent or guess values or dates.
- If the text describes multiple distinct orders (for example separated by blank lines, numbering, or "---"), return one object per order in "records". Otherwise return 1 object in "records".
- Never swap Customer and Sender: look for clues like "To", "Customer", "Receiver", "Delivery", "কাস্টমার", "প্রাপক", "ডেলিভারি" for Customer; and "From", "Sender", "Shop", "Page", "প্রেরক", "পাঠাচ্ছেন" for Sender.

INPUT TEXT:
"""
${cleanInput}
"""`;

        const textResponse = await callWithRetry(() =>
          ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: textPrompt,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  records: {
                    type: Type.ARRAY,
                    items: recordSchema,
                  },
                },
                required: ['records'],
              },
            },
          })
        );

        const rawJson = (textResponse.text ?? '{"records":[]}')
          .trim()
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        const parsedJson = JSON.parse(rawJson || '{"records":[]}') as {
          records?: Record<string, string>[];
        };
        const recordsList = Array.isArray(parsedJson.records) ? parsedJson.records : [];
        res.json({
          extractedRecords: recordsList,
          extracted: recordsList[0] ?? {},
        });
        return;
      }

      // Mode 2: Document photo / PDF extraction
      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Missing document image or text payload.' });
        return;
      }

      const parsed = parseImagePayload(imageBase64, mimeType);
      const decodedBytes = Buffer.from(parsed.data, 'base64').length;
      if (decodedBytes < 400) {
        res.status(400).json({
          error: 'Image is too small or blank to extract document details.',
        });
        return;
      }

      const extractionPrompt = `You are a strict OCR document data-extraction engine for invoices, courier slips, parcel receipts, and handwritten order memos (Bengali, English, or Banglish).

Analyze the uploaded image and extract ONLY text that is ACTUALLY VISIBLE AND LEGIBLE in this exact image:
1. CUSTOMER / RECIPIENT (কাস্টমার / প্রাপক — the buyer or receiver receiving the parcel/product):
   - customerName
   - customerPhone (convert Bengali numerals ০-৯ to digits 0-9 if possible)
   - customerAddress (delivery address)

2. SENDER / DISPATCHER (প্রেরক / যে পাঠাবে — the merchant, shop, company, or person sending the product):
   - senderName
   - senderPhone
   - senderAddress

3. ORDERED ITEMS / PRODUCTS (কি কি জিনিস বা আইটেম অর্ডার করা হয়েছে):
   - orderedItems: list EVERY visible ordered product, gift, or line item separated by commas, including quantities, sizes, or colors if printed/written (e.g., "Handloom Panjabi (2 Pcs), Luxury Gift Box (1 Pc)"). Keep item names in their original language on a single clean line.
   - itemQuantity: total quantity/pieces if visible or countable from the listed items.

4. DATES (অর্ডার ও ডেলিভারির তারিখ):
   - orderDate: visible order date or invoice/memo date (convert Bengali numerals ০-৯ to 0-9).
   - deliveryDate: visible delivery date or scheduled dispatch/delivery date (convert Bengali numerals ০-৯ to 0-9).

5. Optional visible parcel metadata:
   - productNote: extra delivery note or special instruction if shown (separate from item list)
   - codAmount: total payable / COD amount
   - invoiceNo: invoice number, memo ID, or tracking reference

STRICT GROUNDING RULES:
- Extract ONLY characters and words physically printed or written in the provided image.
- If the image is blank, unreadable, does not contain text, or a specific field is absent, you MUST output an empty string "" for that field. NEVER invent, fabricate, or guess placeholder names, phone numbers, addresses, items, or dates.
- Keep names, addresses, and items in their original language (Bengali or English) on a single clean line.
- Never swap Customer and Sender: look for labels like "To", "Customer", "Receiver", "Buyer", "কাস্টমার", "প্রাপক", "ডেলিভারি ঠিকানা" for Customer; and "From", "Sender", "Merchant", "Shop", "প্রেরক", "পাঠাচ্ছেন", or the top letterhead business info for Sender.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: parsed.mimeType,
                  data: parsed.data,
                },
              },
              {
                text: extractionPrompt,
              },
            ],
          },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            responseMimeType: 'application/json',
            responseSchema: recordSchema,
          },
        })
      );

      const rawText = (response.text ?? '{}')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const extracted = JSON.parse(rawText || '{}');
      res.json({ extracted });
    } catch (err: unknown) {
      const { statusCode, message } = formatGeminiApiError(err);
      res.status(statusCode).json({ error: message });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api/')) {
        const message =
          err instanceof Error ? err.message : 'Invalid API request payload.';
        res.status(400).json({ error: message });
        return;
      }
      next(err);
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) return next();
        const code = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled */'
          )
          .replace(
            'throw new SendBeforeConnectError("send was called before connect");',
            'return;'
          );
        res.setHeader('Content-Type', 'application/javascript');
        res.send(code);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BDGIFT DATABASE server running at http://localhost:${PORT}`);
  });
}

startServer();
