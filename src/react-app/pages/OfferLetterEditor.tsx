import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { Label } from '@/react-app/components/ui/label';
import { Textarea } from '@/react-app/components/ui/textarea';
import { Loader2, Plus, Trash2 } from 'lucide-react';
// html2pdf.js sometimes trips Vite's import analysis, import from the dist build
import html2pdf from 'html2pdf.js/dist/html2pdf';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, AlignmentType } from 'docx';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface OfferLetterData {
  fromName: string;
  fromAddress: string;
  toName: string;
  toAddress: string;
  position: string;
  salary: string;
  joiningDate: string;
  companyName: string;
  offerDate: string;
  resume?: string;
  cvDetails: string;
  templateName?: string;
  customSections?: { title: string; content: string }[];
}

const defaultOffer: OfferLetterData = {
  fromName: '',
  fromAddress: '',
  toName: '',
  toAddress: '',
  position: '',
  salary: '',
  joiningDate: '',
  companyName: '',
  offerDate: '',
  resume: '',
  cvDetails: '',
  templateName: ''
};

export default function OfferLetterEditor() {
  const navigate = useNavigate();
  const { offerId, id } = useParams<{ offerId?: string; id?: string }>();
  const resolvedOfferId = offerId || id;

  const [offerData, setOfferData] = useState<OfferLetterData>(defaultOffer);
  const [customSections, setCustomSections] = useState<{ title: string; content: string }[]>([]);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(!!resolvedOfferId);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resolvedOfferId) loadOffer(resolvedOfferId);
  }, [resolvedOfferId]);

  const loadOffer = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      let o: any = null;

      const unifiedRes = await fetch(`${API_BASE_URL}/api/documents/${id}`);
      if (unifiedRes.ok) {
        const unifiedData = await unifiedRes.json();
        o = unifiedData?.document?.data || null;
      }

      if (!o) {
        const res = await fetch(`${API_BASE_URL}/api/offerletters/${id}`);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        o = data.offer || null;
      }

      if (o) {
        setOfferData({
          fromName: o.fromName || '',
          fromAddress: o.fromAddress || '',
          toName: o.toName || '',
          toAddress: o.toAddress || '',
          position: o.position || '',
          salary: o.salary || '',
          joiningDate: o.joiningDate ? new Date(o.joiningDate).toISOString().slice(0,10) : '',
          companyName: o.companyName || '',
          offerDate: o.offerDate ? new Date(o.offerDate).toISOString().slice(0,10) : '',
          resume: o.resume || '',
          cvDetails: o.cvDetails || '',
          templateName: o.templateName || ''
        });
        setCustomSections(o.customSections || []);
      }
    } catch (err) {
      console.error('Load offer error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to load offer'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof OfferLetterData, value: any) => {
    setOfferData(prev => ({ ...prev, [field]: value } as OfferLetterData));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    // validate required
    const { fromName, fromAddress, toName, toAddress, position, salary, joiningDate, companyName } = offerData;
    if (!fromName || !fromAddress || !toName || !toAddress || !position || !salary || !joiningDate || !companyName) {
      setError('❌ Please fill all required fields');
      setIsSaving(false);
      return;
    }

    try {
      const form = new FormData();
      Object.entries(offerData).forEach(([k,v]) => {
        if (v !== undefined && v !== null) form.append(k, String(v));
      });
      if (resumeFile) form.append('resume', resumeFile);
      if (customSections.length) {
        form.append('customSections', JSON.stringify(customSections));
      }

      const response = await fetch(`${API_BASE_URL}/api/offerletters`, {
        method: 'POST',
        body: form
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `status ${response.status}`);
      }
      const data = await response.json();
      if (data.offer) {
        setOfferData(prev => ({ ...prev, ...{
          ...data.offer,
          joiningDate: data.offer.joiningDate ? new Date(data.offer.joiningDate).toISOString().slice(0,10) : '',
          offerDate: data.offer.offerDate ? new Date(data.offer.offerDate).toISOString().slice(0,10) : ''
        }} as OfferLetterData));
      }
      setSuccessMessage('✅ Offer letter saved!');
      setTimeout(() => setSuccessMessage(null), 3000);
      // redirect to dashboard to refresh docs
      navigate('/dashboard');
    } catch (err) {
      console.error('Save offer error', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to save offer letter'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    setIsExporting(true);
    try {
      // dynamic import in case bundler still complains
      const h2p = html2pdf;
      const opt = {
        margin: 10,
        filename: 'offer-letter.pdf',
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      h2p().set(opt).from(previewRef.current).save();
    } catch (err) {
      console.error(err);
      setError('❌ Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWord = async () => {
    if (!previewRef.current) return;
    setIsExporting(true);
    try {
      const text = previewRef.current.innerText || '';
      const doc = new Document({
        sections: [{ properties: {}, children: [new Paragraph({ text, alignment: AlignmentType.LEFT })] }]
      });
      const blob = await Packer.toBlob(doc);
      saveAs(blob, 'offer-letter.docx');
    } catch (err) {
      console.error(err);
      setError('❌ Failed to export Word');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) return <div className="p-8 text-center"><Loader2 className="h-8 w-8 animate-spin"/></div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/')}>Back to Dashboard</Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/templates')}>Templates</Button>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={isSaving || isExporting} className="flex items-center gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save
            </Button>
            <Button onClick={handleExportPDF} disabled={isSaving || isExporting} variant="secondary" className="flex items-center gap-2">
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              Export PDF
            </Button>
            <Button onClick={handleExportWord} disabled={isSaving || isExporting} variant="secondary" className="flex items-center gap-2">
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              Export Word
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {error && <Card className="mb-6 border-red-500 bg-red-50"><CardContent className="text-red-700">{error}</CardContent></Card>}
        {successMessage && <Card className="mb-6 border-green-500 bg-green-50"><CardContent className="text-green-700">{successMessage}</CardContent></Card>}

        <Card>
          <CardHeader><CardTitle>Offer Letter Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>From Name</Label>
                <Input value={offerData.fromName} onChange={e=>handleChange('fromName',e.target.value)} />
              </div>
              <div>
                <Label>From Address</Label>
                <Input value={offerData.fromAddress} onChange={e=>handleChange('fromAddress',e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>To Name</Label>
                <Input value={offerData.toName} onChange={e=>handleChange('toName',e.target.value)} />
              </div>
              <div>
                <Label>To Address</Label>
                <Input value={offerData.toAddress} onChange={e=>handleChange('toAddress',e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Company Name</Label>
                <Input value={offerData.companyName} onChange={e=>handleChange('companyName',e.target.value)} />
              </div>
              <div>
                <Label>Position</Label>
                <Input value={offerData.position} onChange={e=>handleChange('position',e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Salary</Label>
                <Input value={offerData.salary} onChange={e=>handleChange('salary',e.target.value)} />
              </div>
              <div>
                <Label>Joining Date</Label>
                <Input type="date" value={offerData.joiningDate} onChange={e=>handleChange('joiningDate',e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Resume (optional)</Label>
              <input type="file" className="mt-1" onChange={handleFileChange} />
            </div>
            <div>
              <Label>CV Details</Label>
              <textarea className="mt-1 block w-full rounded border px-2 py-1" value={offerData.cvDetails} onChange={e=>handleChange('cvDetails',e.target.value)} />
            </div>

            {/* Custom sections */}
            <div className="space-y-4 mt-4">
              <Button size="sm" variant="outline" onClick={() => setCustomSections(prev => [...prev, { title: '', content: '' }])} className="flex items-center gap-1">
                <Plus className="h-4 w-4" />
                Add Custom Section
              </Button>
              {customSections.map((sec, idx) => (
                <div key={idx} className="border border-gray-300 p-4 rounded-md">
                  <div className="flex justify-between items-center mb-2">
                    <Label>Section Title</Label>
                    <button onClick={() => setCustomSections(prev => prev.filter((_, i) => i !== idx))} className="text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <Input
                    value={sec.title}
                    placeholder="Title"
                    onChange={e => {
                      const arr = [...customSections];
                      arr[idx] = { ...arr[idx], title: e.target.value };
                      setCustomSections(arr);
                    }}
                  />
                  <Textarea
                    className="mt-2"
                    value={sec.content}
                    placeholder="Content"
                    onChange={e => {
                      const arr = [...customSections];
                      arr[idx] = { ...arr[idx], content: e.target.value };
                      setCustomSections(arr);
                    }}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <div ref={previewRef} style={{width:'210mm',minHeight:'297mm',padding:'20mm',margin:'10mm auto',backgroundColor:'white',fontFamily:'Times New Roman',fontSize:'14px'}}>
          <h1 style={{textAlign:'center',marginBottom:'20px'}}>Offer Letter</h1>
          <p><strong>From:</strong> {offerData.fromName}<br />{offerData.fromAddress}</p>
          <p><strong>To:</strong> {offerData.toName}<br />{offerData.toAddress}</p>
          <p><strong>Company:</strong> {offerData.companyName}</p>
          <p><strong>Position:</strong> {offerData.position}</p>
          <p><strong>Salary:</strong> {offerData.salary}</p>
          <p><strong>Joining Date:</strong> {offerData.joiningDate}</p>
          {customSections.length > 0 && customSections.map((sec, idx) => (
            <div key={idx} style={{ marginTop: '20px' }}>
              <h3 style={{ fontWeight: 'bold' }}>{sec.title}</h3>
              <p>{sec.content}</p>
            </div>
          ))}
          <p style={{marginTop:'40px'}}>Sincerely,<br />{offerData.fromName}</p>
        </div>
      </div>
    </div>
  );
}
