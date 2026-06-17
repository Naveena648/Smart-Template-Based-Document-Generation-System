import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { Label } from '@/react-app/components/ui/label';
import { Textarea } from '@/react-app/components/ui/textarea';
import { ArrowLeft, Plus, Trash2, Download, Loader2 } from 'lucide-react';
import { calculateTotals } from '@/lib/templateUtils';
import { exportInvoicePDF, exportInvoiceWord } from '@/react-app/lib/invoiceExport';

// `React` import removed to avoid unused-import warning under the new JSX transform


const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
}

interface InvoiceData {
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  items: InvoiceItem[];
  taxRate: number;
  fontFamily: string;
  fontSize: number;
  margin: number;
  customSections?: { title: string; content: string }[];
}  
// totals are computed on the fly with calculateTotals(), so they are
// intentionally not stored in the data object itself.


const defaultInvoice: InvoiceData = {
  invoiceNumber: '',
  customerName: '',
  customerEmail: '',
  items: [{ description: '', quantity: 1, price: 0 }],
  taxRate: 0,
  fontFamily: 'Times New Roman',
  fontSize: 12,
  margin: 1
};

const INITIAL_INVOICE = defaultInvoice; // alias for readability


export default function InvoiceEditor() {
  const navigate = useNavigate();
  const { invoiceId, id } = useParams<{ invoiceId?: string; id?: string }>();
  const resolvedInvoiceId = invoiceId || id;
  
  // SINGLE STATE OBJECT - All data in invoiceData
  const [invoiceData, setInvoiceData] = useState<InvoiceData>(INITIAL_INVOICE);
  const [customSections, setCustomSections] = useState<{ title: string; content: string }[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(!!resolvedInvoiceId);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load existing invoice if invoiceId is provided
  useEffect(() => {
    if (resolvedInvoiceId) {
      loadInvoice(resolvedInvoiceId);
    }
  }, [resolvedInvoiceId]);

  const loadInvoice = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      let loadedInvoice: any = null;

      const unifiedRes = await fetch(`${API_BASE_URL}/api/documents/${id}`);
      if (unifiedRes.ok) {
        const unifiedData = await unifiedRes.json();
        loadedInvoice = unifiedData?.document?.data || null;
      }

      if (!loadedInvoice) {
        const response = await fetch(`${API_BASE_URL}/api/invoices/${id}`);
        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.error || `Failed to load invoice (status ${response.status})`);
        }
        const data = await response.json();
        loadedInvoice = data.invoice || data;
      }

      if (loadedInvoice) {
        const formattedData: InvoiceData = {
          invoiceNumber: loadedInvoice.invoiceNumber || '',
          customerName: loadedInvoice.customerName || '',
          customerEmail: loadedInvoice.customerEmail || '',
          items: loadedInvoice.items || [],
          taxRate: loadedInvoice.taxRate || 0,
          fontFamily: loadedInvoice.fontFamily || 'Times New Roman',
          fontSize: loadedInvoice.fontSize || 12,
          margin: loadedInvoice.margin || 1
        };
        setInvoiceData(formattedData);
        setCustomSections(loadedInvoice.customSections || []);
      }
    } catch (err) {
      console.error('Load invoice error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to load invoice'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof InvoiceData, value: any) => {
    setInvoiceData(prev => ({ ...prev, [field]: value } as InvoiceData));
  }; // simple setter; totals are computed via calculateTotals when rendering


  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    setInvoiceData(prev => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value } as InvoiceItem;
      return { ...prev, items };
    });
  };

  const addItem = () => {
    setInvoiceData(prev => {
      const newItem: InvoiceItem = { description: '', quantity: 1, price: 0 };
      return { ...prev, items: [...prev.items, newItem] };
    });
  };

  const removeItem = (index: number) => {
    setInvoiceData(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  };

  // custom sections handlers
  const addSection = () => {
    setCustomSections(prev => [...prev, { title: '', content: '' }]);
  };

  const removeSection = (index: number) => {
    setCustomSections(prev => prev.filter((_, i) => i !== index));
  };

  const updateSection = (index: number, field: 'title' | 'content', value: string) => {
    setCustomSections(prev => {
      const arr = [...prev];
      arr[index] = { ...arr[index], [field]: value };
      return arr;
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      // compute totals using shared helper
      const { subtotal, tax, total } = calculateTotals(invoiceData);
      const payload = { ...invoiceData, subtotal, taxRate: invoiceData.taxRate, tax, total, customSections };

      const response = await fetch(`${API_BASE_URL}/api/invoices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Failed to save invoice (status ${response.status})`);
      }
      const data = await response.json();
      // update form with saved invoice (backend should echo the document)
      if (data.invoice) {
        const saved: InvoiceData = {
          invoiceNumber: data.invoice.invoiceNumber || '',
          customerName: data.invoice.customerName || '',
          customerEmail: data.invoice.customerEmail || '',
          items: data.invoice.items || [],
          taxRate: data.invoice.taxRate || 0,
          fontFamily: data.invoice.fontFamily || 'Times New Roman',
          fontSize: data.invoice.fontSize || 12,
          margin: data.invoice.margin || 1
        };
        setInvoiceData(saved);
        setCustomSections(data.invoice.customSections || []);
      }
      setSuccessMessage('✅ Invoice saved successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Save invoice error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to save invoice'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    setError(null);
    try {
      exportInvoicePDF(invoiceData);
      setSuccessMessage('✅ PDF exported successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Export PDF error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to export PDF'}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWord = async () => {
    setIsExporting(true);
    setError(null);
    try {
      await exportInvoiceWord(invoiceData);
      setSuccessMessage('✅ Word document exported successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Export Word error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to export Word document'}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center" style={{ gap: '10px' }}>
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </button>
            <button onClick={() => navigate('/templates')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Templates
            </button>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={isSaving || isExporting || isLoading} className="flex items-center gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSaving ? 'Saving...' : 'Save Invoice'}
            </Button>
            <Button onClick={handleExportPDF} disabled={isSaving || isExporting || isLoading} variant="secondary" className="flex items-center gap-2">
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
            <Button onClick={handleExportWord} disabled={isSaving || isExporting || isLoading} variant="secondary" className="flex items-center gap-2">
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Download className="h-4 w-4" />
              Export Word
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Invoice Editor</h1>
          <p className="text-muted-foreground mt-2">{invoiceId ? 'Edit invoice' : 'Create and save invoices'}</p>
        </div>

        {isLoading && (
          <Card className="mb-6 border-blue-500 bg-blue-50"><CardContent className="pt-6 text-blue-700 flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Loading invoice...</CardContent></Card>
        )}
        {error && (
          <Card className="mb-6 border-red-500 bg-red-50"><CardContent className="pt-6 text-red-700">{error}</CardContent></Card>
        )}
        {successMessage && (
          <Card className="mb-6 border-green-500 bg-green-50"><CardContent className="pt-6 text-green-700">{successMessage}</CardContent></Card>
        )}

        {/* Invoice form */}
        <div className="space-y-6">
          {/* Formatting */}
          <Card>
            <CardHeader>
              <CardTitle>Formatting</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Font Family</Label>
                  <select
                    className="mt-1 block w-full rounded border px-2 py-1"
                    value={invoiceData.fontFamily}
                    onChange={e => handleChange('fontFamily', e.target.value)}
                  >
                    <option>Arial</option>
                    <option>Times New Roman</option>
                    <option>Calibri</option>
                    <option>Georgia</option>
                    <option>Verdana</option>
                    <option>Helvetica</option>
                  </select>
                </div>
                <div>
                  <Label>Font Size (pt)</Label>
                  <input
                    type="number"
                    min={8}
                    max={48}
                    className="mt-1 block w-full rounded border px-2 py-1"
                    value={invoiceData.fontSize}
                    onChange={e => handleChange('fontSize', parseInt(e.target.value || '12', 10))}
                  />
                </div>
                <div>
                  <Label>Page Margin (inches)</Label>
                  <input
                    type="number"
                    step={0.25}
                    min={0}
                    max={2}
                    className="mt-1 block w-full rounded border px-2 py-1"
                    value={invoiceData.margin}
                    onChange={e => handleChange('margin', parseFloat(e.target.value || '0.5'))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Basic info */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="invoiceNumber">Invoice Number *</Label>
                  <Input
                    id="invoiceNumber"
                    value={invoiceData.invoiceNumber}
                    onChange={e => handleChange('invoiceNumber', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customerName">Customer Name</Label>
                  <Input
                    id="customerName"
                    value={invoiceData.customerName}
                    onChange={e => handleChange('customerName', e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customerEmail">Customer Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={invoiceData.customerEmail}
                    onChange={e => handleChange('customerEmail', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    step="0.01"
                    min={0}
                    value={invoiceData.taxRate}
                    onChange={e => handleChange('taxRate', parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Items table */}
          <Card>
            <CardHeader className="flex justify-between items-center">
              <CardTitle>Items</CardTitle>
              <Button size="sm" variant="outline" onClick={addItem} className="flex items-center gap-1">
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent>
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr>
                    <th className="border px-2 py-1">Description</th>
                    <th className="border px-2 py-1">Qty</th>
                    <th className="border px-2 py-1">Price</th>
                    <th className="border px-2 py-1">Total</th>
                    <th className="border px-2 py-1">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceData.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="border px-2 py-1">
                        <Input value={item.description} onChange={e => handleItemChange(idx, 'description', e.target.value)} />
                      </td>
                      <td className="border px-2 py-1">
                        <Input
                          type="number"
                          min={0}
                          value={item.quantity}
                          onChange={e => handleItemChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <Input
                          type="number"
                          step="0.01"
                          min={0}
                          value={item.price}
                          onChange={e => handleItemChange(idx, 'price', parseFloat(e.target.value) || 0)}
                        />
                      </td>
                      <td className="border px-2 py-1">
                        {(item.quantity * item.price).toFixed(2)}
                      </td>
                      <td className="border px-2 py-1 text-center">
                        <button onClick={() => removeItem(idx)} className="text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
          {/* Totals summary (computed) */}
          <Card>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                {(() => {
                  const { subtotal, tax, total } = calculateTotals(invoiceData);
                  return (
                    <>
                      <div>
                        <Label>Subtotal</Label>
                        <Input value={subtotal.toFixed(2)} readOnly />
                      </div>
                      <div>
                        <Label>Tax</Label>
                        <Input value={tax.toFixed(2)} readOnly />
                      </div>
                      <div>
                        <Label>Total</Label>
                        <Input value={total.toFixed(2)} readOnly />
                      </div>
                    </>
                  );
                })()}
              </div>
            </CardContent>
          </Card>

          {/* Custom sections area */}
          <div className="space-y-4">
            <Button size="sm" variant="outline" onClick={addSection} className="flex items-center gap-1">
              <Plus className="h-4 w-4" />
              Add Custom Section
            </Button>
            {customSections.map((sec, idx) => (
              <div key={idx} className="border border-gray-300 p-4 rounded-md mb-4">
                <div className="flex justify-between items-center mb-2">
                  <Label>Section Title</Label>
                  <button onClick={() => removeSection(idx)} className="text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <Input
                  value={sec.title}
                  placeholder="Title"
                  onChange={e => updateSection(idx, 'title', e.target.value)}
                />
                <Textarea
                  className="mt-2"
                  value={sec.content}
                  placeholder="Content"
                  onChange={e => updateSection(idx, 'content', e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
        {/* Live preview section */}
        <div
          className="mt-12 border bg-background"
          style={{
            fontFamily: invoiceData.fontFamily,
            fontSize: invoiceData.fontSize + "pt",
            padding: invoiceData.margin + "in"
          }}
        >
          <h2 className="text-xl font-bold">Preview</h2>
          <p>Invoice #: {invoiceData.invoiceNumber || '...'}</p>
          <p>Customer: {invoiceData.customerName || '...'}</p>
          <p>Email: {invoiceData.customerEmail || '...'}</p>
          <table className="w-full mt-4 table-auto border-collapse">
            <thead>
              <tr>
                <th className="border px-2 py-1">Description</th>
                <th className="border px-2 py-1">Qty</th>
                <th className="border px-2 py-1">Price</th>
                <th className="border px-2 py-1">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoiceData.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="border px-2 py-1">{item.description}</td>
                  <td className="border px-2 py-1">{item.quantity}</td>
                  <td className="border px-2 py-1">{item.price.toFixed(2)}</td>
                  <td className="border px-2 py-1">{(item.quantity * item.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* totals */}
          <div className="mt-4 text-right">
            {(() => {
              const { subtotal, tax, total } = calculateTotals(invoiceData);
              return (
                <>
                  <p>Subtotal: {subtotal.toFixed(2)}</p>
                  <p>Tax: {tax.toFixed(2)}</p>
                  <p>Total: {total.toFixed(2)}</p>
                </>
              );
            })()}
          </div>
          {customSections.length > 0 && (
            <div className="mt-6">
              {customSections.map((sec, idx) => (
                <div key={idx} className="mb-4">
                  <h3 className="font-bold text-lg">{sec.title}</h3>
                  <p className="whitespace-pre-wrap">{sec.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
