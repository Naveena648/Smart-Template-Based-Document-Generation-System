import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { Label } from '@/react-app/components/ui/label';
import { Textarea } from '@/react-app/components/ui/textarea';
import { ArrowLeft, Download, Loader2, Plus, Trash2 } from 'lucide-react';
import { exportCertificatePDF, exportCertificateWord } from '@/react-app/lib/certificateExport';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface CertificateData {
  certificateId: string;
  recipientName: string;
  courseName: string;
  issuedDate: string;
  issuerName: string;
  description: string;
  fontFamily: string;
  fontSize: number;
  margin: number;
  orientation: 'portrait' | 'landscape';
}

const defaultCertificate: CertificateData = {
  certificateId: '',
  recipientName: '',
  courseName: '',
  issuedDate: '',
  issuerName: '',
  description: '',
  fontFamily: 'Times New Roman',
  fontSize: 20,
  margin: 1,
  orientation: 'portrait'
};

const INITIAL_CERTIFICATE = defaultCertificate;

export default function CertificateEditor() {
  const navigate = useNavigate();
  const { certificateId, id } = useParams<{ certificateId?: string; id?: string }>();
  const resolvedCertificateId = certificateId || id;

  // SINGLE STATE OBJECT - All data in certificateData
  const [certificateData, setCertificateData] = useState<CertificateData>(INITIAL_CERTIFICATE);
  const [customSections, setCustomSections] = useState<{ title: string; content: string }[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(!!resolvedCertificateId);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load existing certificate if certificateId is provided
  useEffect(() => {
    if (resolvedCertificateId) {
      loadCertificate(resolvedCertificateId);
    }
  }, [resolvedCertificateId]);

  const loadCertificate = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      let loadedCert: any = null;

      const unifiedRes = await fetch(`${API_BASE_URL}/api/documents/${id}`);
      if (unifiedRes.ok) {
        const unifiedData = await unifiedRes.json();
        loadedCert = unifiedData?.document?.data || null;
      }

      if (!loadedCert) {
        const response = await fetch(`${API_BASE_URL}/api/certificates/${id}`);
        if (!response.ok) {
          const err = await response.json().catch(() => ({}));
          throw new Error(err.error || `Failed to load certificate (status ${response.status})`);
        }
        const data = await response.json();
        loadedCert = data.data || data;
      }

      if (loadedCert) {
        const formattedData: CertificateData = {
          certificateId: loadedCert.certificateId || '',
          recipientName: loadedCert.recipientName || '',
          courseName: loadedCert.courseName || '',
          issuedDate: loadedCert.issuedDate || '',
          issuerName: loadedCert.issuerName || '',
          description: loadedCert.description || '',
          fontFamily: loadedCert.fontFamily || 'Times New Roman',
          fontSize: loadedCert.fontSize || 20,
          margin: loadedCert.margin || 1,
          orientation: loadedCert.orientation || 'portrait'
        };
        setCertificateData(formattedData);
        setCustomSections(loadedCert.customSections || []);
      }
    } catch (err) {
      console.error('Load certificate error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to load certificate'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof CertificateData, value: any) => {
    setCertificateData(prev => ({ ...prev, [field]: value } as CertificateData));
  };

  // custom section helpers
  const addSection = () => {
    setCustomSections(prev => [...prev, { title: '', content: '' }]);
  };
  const removeSection = (idx: number) => {
    setCustomSections(prev => prev.filter((_, i) => i !== idx));
  };
  const updateSection = (idx: number, field: 'title' | 'content', value: string) => {
    const arr = [...customSections];
    arr[idx] = { ...arr[idx], [field]: value };
    setCustomSections(arr);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    if (!certificateData.certificateId) {
      setError('❌ Certificate ID is required');
      setIsSaving(false);
      return;
    }

    if (!certificateData.recipientName) {
      setError('❌ Recipient Name is required');
      setIsSaving(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/certificates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...certificateData, customSections })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Failed to save certificate (status ${response.status})`);
      }

      const data = await response.json();
      
      // Update form with saved certificate
      if (data.data) {
        const saved: CertificateData = {
          certificateId: data.data.certificateId || '',
          recipientName: data.data.recipientName || '',
          courseName: data.data.courseName || '',
          issuedDate: data.data.issuedDate || '',
          issuerName: data.data.issuerName || '',
          description: data.data.description || '',
          fontFamily: data.data.fontFamily || 'Times New Roman',
          fontSize: data.data.fontSize || 20,
          margin: data.data.margin || 1,
          orientation: data.data.orientation || 'portrait'
        };
        setCertificateData(saved);
        setCustomSections(data.data.customSections || []);
      }
    } catch (err) {
      console.error('Save certificate error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to save certificate'}`);
    } finally {
      setIsSaving(false);
    }
  };

  // export handlers
  const handleExportPDF = async () => {
    setIsExporting(true);
    setError(null);
    try {
      exportCertificatePDF(certificateData);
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
    try {      await exportCertificateWord(certificateData);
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
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </button>
            <button
              onClick={() => navigate('/templates')}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Templates
            </button>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={isSaving || isExporting || isLoading}
              className="flex items-center gap-2"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSaving ? 'Saving...' : 'Save Certificate'}
            </Button>
            <Button
              onClick={handleExportPDF}
              disabled={isSaving || isExporting || isLoading}
              variant="secondary"
              className="flex items-center gap-2"
            >
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
            <Button
              onClick={handleExportWord}
              disabled={isSaving || isExporting || isLoading}
              variant="secondary"
              className="flex items-center gap-2"
            >
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Download className="h-4 w-4" />
              Export Word
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Certificate Editor</h1>
          <p className="text-muted-foreground mt-2">
            {resolvedCertificateId ? 'Edit certificate' : 'Create and save certificates'}
          </p>
        </div>

        {isLoading && (
          <Card className="mb-6 border-blue-500 bg-blue-50">
            <CardContent className="pt-6 text-blue-700 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading certificate...
            </CardContent>
          </Card>
        )}
        {error && (
          <Card className="mb-6 border-red-500 bg-red-50">
            <CardContent className="pt-6 text-red-700">{error}</CardContent>
          </Card>
        )}
        {successMessage && (
          <Card className="mb-6 border-green-500 bg-green-50">
            <CardContent className="pt-6 text-green-700">{successMessage}</CardContent>
          </Card>
        )}

        {/* Certificate form */}
        <div className="space-y-6">
          {/* Formatting */}
          <Card>
            <CardHeader>
              <CardTitle>Formatting</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label>Font Family</Label>
                  <select
                    className="mt-1 block w-full rounded border px-2 py-1"
                    value={certificateData.fontFamily}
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
                    value={certificateData.fontSize}
                    onChange={e =>
                      handleChange('fontSize', parseInt(e.target.value || '20', 10))
                    }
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
                    value={certificateData.margin}
                    onChange={e => handleChange('margin', parseFloat(e.target.value || '1'))}
                  />
                </div>
                <div>
                  <Label>Orientation</Label>
                  <select
                    className="mt-1 block w-full rounded border px-2 py-1"
                    value={certificateData.orientation}
                    onChange={e => handleChange('orientation', e.target.value as 'portrait' | 'landscape')}
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Certificate info */}
          <Card>
            <CardHeader>
              <CardTitle>Certificate Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="certificateId">Certificate ID *</Label>
                  <Input
                    id="certificateId"
                    value={certificateData.certificateId}
                    onChange={e => handleChange('certificateId', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="recipientName">Recipient Name *</Label>
                  <Input
                    id="recipientName"
                    value={certificateData.recipientName}
                    onChange={e => handleChange('recipientName', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="courseName">Course Name</Label>
                  <Input
                    id="courseName"
                    value={certificateData.courseName}
                    onChange={e => handleChange('courseName', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="issuerName">Issuer Name</Label>
                  <Input
                    id="issuerName"
                    value={certificateData.issuerName}
                    onChange={e => handleChange('issuerName', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="issuedDate">Issued Date</Label>
                <Input
                  id="issuedDate"
                  type="text"
                  placeholder="e.g., January 15, 2026"
                  value={certificateData.issuedDate}
                  onChange={e => handleChange('issuedDate', e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  className="mt-1 block w-full rounded border px-2 py-1 min-h-20"
                  value={certificateData.description}
                  onChange={e => handleChange('description', e.target.value)}
                  placeholder="Optional description or message"
                />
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
          className="mt-12 border-4 border-gray-300 bg-background"
          style={{
            fontFamily: certificateData.fontFamily,
            fontSize: certificateData.fontSize + 'pt',
            padding: certificateData.margin + 'in',
            aspectRatio: certificateData.orientation === 'landscape' ? '1.41' : '0.71',
            maxWidth: certificateData.orientation === 'landscape' ? '100%' : '80%',
            margin: '0 auto'
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: (certificateData.fontSize + 8) + 'pt', fontWeight: 'bold', marginBottom: '20px' }}>
              Certificate of Completion
            </h2>

            <p style={{ fontSize: (certificateData.fontSize + 2) + 'pt', fontWeight: 'bold', marginBottom: '15px' }}>
              {certificateData.recipientName || '_______________'}
            </p>

            <p style={{ marginBottom: '8px' }}>has successfully completed the course</p>

            <p style={{ fontSize: (certificateData.fontSize + 2) + 'pt', fontWeight: 'bold', marginBottom: '15px' }}>
              {certificateData.courseName || '_______________'}
            </p>

            {certificateData.description && (
              <p style={{ marginBottom: '15px' }}>
                {certificateData.description}
              </p>
            )}

            <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
              Issued by: {certificateData.issuerName || '_______________'}
            </p>

            <p style={{ fontSize: (certificateData.fontSize - 2) + 'pt', marginBottom: '20px' }}>
              Date: {certificateData.issuedDate || '_______________'}
            </p>

            <p style={{ fontSize: (certificateData.fontSize - 4) + 'pt', marginTop: '30px', paddingTop: '20px', borderTop: '1px solid black' }}>
              Certificate ID: {certificateData.certificateId || '_______________'}
            </p>

            {customSections.length > 0 && (
              <div className="mt-6 text-left" style={{ paddingTop: '20px', borderTop: '1px solid #ccc' }}>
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
    </div>
  );
}
