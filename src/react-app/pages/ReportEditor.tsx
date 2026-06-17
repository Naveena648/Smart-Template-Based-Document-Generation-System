import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/react-app/contexts/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function ReportEditor() {
  const navigate = useNavigate();
  const { reportId, id } = useParams<{ reportId?: string; id?: string }>();
  const resolvedReportId = reportId || id;
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorDesignation, setAuthorDesignation] = useState('');
  const [organization, setOrganization] = useState('');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [customSections, setCustomSections] = useState<{ title: string; content: string }[]>([]);
  const [introduction, setIntroduction] = useState('');
  const [methodology, setMethodology] = useState('');
  const [findings, setFindings] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [references, setReferences] = useState('');

  useEffect(() => {
    if (resolvedReportId) {
      loadDocument(resolvedReportId);
    }
  }, [resolvedReportId]);

  const loadDocument = async (targetId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${targetId}`);
      if (!res.ok) return;

      const data = await res.json();
      if (!data?.success || !data?.document?.data) return;

      const d = data.document.data;
      setTitle(d.title || '');
      setSubtitle(d.subtitle || '');
      setAuthorName(d.authorName || '');
      setAuthorDesignation(d.authorDesignation || '');
      setOrganization(d.organization || '');
      setExecutiveSummary(d.executiveSummary || '');
      setIntroduction(d.introduction || '');
      setMethodology(d.methodology || '');
      setFindings(d.findings || '');
      setConclusion(d.conclusion || '');
      setRecommendations(d.recommendations || '');
      setReferences(d.references || '');
      setCustomSections(Array.isArray(d.customSections) ? d.customSections : []);
    } catch (error) {
      console.error('Load report error:', error);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !authorName.trim()) {
      alert('Please fill required fields: Title and Author Name');
      return;
    }

    try {
      const payload = {
        title,
        subtitle,
        authorName,
        authorDesignation,
        organization,
        executiveSummary,
        introduction,
        methodology,
        findings,
        conclusion,
        recommendations,
        references,
        customSections,
        templateName: title,
        userId: user?._id
      };

      const res = await fetch(`${API_BASE_URL}/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        alert('Save failed: ' + (err.error || JSON.stringify(err)));
        return;
      }

      alert('Report saved successfully');
      navigate('/dashboard');
    } catch (error) {
      console.error('Save error:', error);
      alert('Save failed: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleExportPDF = async () => {
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const element = document.getElementById('report-preview');
      if (!element) return alert('Preview not found');

      html2pdf().set({
        margin: 10,
        filename: 'report.pdf',
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      }).from(element).save();
    } catch (err) {
      console.error('PDF export error:', err);
      alert('Failed to export PDF: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleExportWord = async () => {
    try {
      const [{ Document, Packer, Paragraph, HeadingLevel, AlignmentType }, { default: FileSaver }] = await Promise.all([
        import('docx'),
        import('file-saver')
      ]);

      const children: any[] = [];

      children.push(new Paragraph({ text: title || '', heading: HeadingLevel.HEADING1, alignment: AlignmentType.CENTER }));
      if (subtitle) children.push(new Paragraph({ text: subtitle, heading: HeadingLevel.HEADING2, alignment: AlignmentType.CENTER }));

      const addSection = (heading: string, body: string) => {
        if (!body) return;
        children.push(new Paragraph({ text: heading, heading: HeadingLevel.HEADING2 }));
        // split into paragraphs
        body.split('\n').forEach((p) => {
          children.push(new Paragraph({ text: p }));
        });
      };

      addSection('Executive Summary', executiveSummary);
      addSection('Introduction', introduction);
      addSection('Methodology', methodology);
      addSection('Findings', findings);
      addSection('Conclusion', conclusion);
      addSection('Recommendations', recommendations);

      // after building standard sections, append custom ones
      customSections.forEach(sec => {
        if (!sec.title) return;
        children.push(new Paragraph({ text: sec.title, heading: HeadingLevel.HEADING2 }));
        sec.content.split('\n').forEach((p) => children.push(new Paragraph({ text: p })));
      });
      addSection('References', references);

      const doc = new Document({
        sections: [
          {
            properties: {
              page: { margin: { top: 720, bottom: 720, left: 720, right: 720 } }
            },
            children
          }
        ]
      });

      const blob = await Packer.toBlob(doc);
      FileSaver.saveAs(blob, 'report.docx');
    } catch (err) {
      console.error('Word export error:', err);
      alert('Failed to export Word: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="p-6 bg-white min-h-screen">
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            style={{ backgroundColor: 'black', color: 'white', borderRadius: '6px', padding: '8px 14px' }}
          >
            Back to Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('/templates')}
            style={{ backgroundColor: 'black', color: 'white', borderRadius: '6px', padding: '8px 14px' }}
          >
            Templates
          </button>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            onClick={handleSave}
            style={{ backgroundColor: 'black', color: 'white', borderRadius: '6px', padding: '8px 14px' }}
          >
            Save Report
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            style={{ backgroundColor: 'black', color: 'white', borderRadius: '6px', padding: '8px 14px' }}
          >
            Export to PDF
          </button>
          <button
            type="button"
            onClick={handleExportWord}
            style={{ backgroundColor: 'black', color: 'white', borderRadius: '6px', padding: '8px 14px' }}
          >
            Export to Word
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="space-y-3">
            <input placeholder="Report Title" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 border" />
            <input placeholder="Subtitle" value={subtitle} onChange={e => setSubtitle(e.target.value)} className="w-full p-2 border" />
            <input placeholder="Author Name" value={authorName} onChange={e => setAuthorName(e.target.value)} className="w-full p-2 border" />
            <input placeholder="Author Designation" value={authorDesignation} onChange={e => setAuthorDesignation(e.target.value)} className="w-full p-2 border" />
            <input placeholder="Organization" value={organization} onChange={e => setOrganization(e.target.value)} className="w-full p-2 border" />

            <label>Executive Summary</label>
            <textarea value={executiveSummary} onChange={e => setExecutiveSummary(e.target.value)} className="w-full p-2 border" />

            <label>Introduction</label>
            <textarea value={introduction} onChange={e => setIntroduction(e.target.value)} className="w-full p-2 border" />

            <label>Methodology</label>
            <textarea value={methodology} onChange={e => setMethodology(e.target.value)} className="w-full p-2 border" />

            <label>Findings</label>
            <textarea value={findings} onChange={e => setFindings(e.target.value)} className="w-full p-2 border" />

            <label>Conclusion</label>
            <textarea value={conclusion} onChange={e => setConclusion(e.target.value)} className="w-full p-2 border" />

            <label>Recommendations</label>
            <textarea value={recommendations} onChange={e => setRecommendations(e.target.value)} className="w-full p-2 border" />

            <label>References</label>
            <textarea value={references} onChange={e => setReferences(e.target.value)} className="w-full p-2 border" />

            {/* Custom Sections UI */}
            <div className="mt-4 space-y-4">
              <button
                onClick={() => setCustomSections(prev => [...prev, { title: '', content: '' }])}
                className="btn btn-outline"
              >➕ Add Custom Section</button>
              {customSections.map((sec, idx) => (
                <div key={idx} className="border p-4 rounded">
                  <div className="flex justify-between items-center mb-2">
                    <input
                      placeholder="Section Title"
                      value={sec.title}
                      onChange={e => {
                        const arr = [...customSections];
                        arr[idx] = { ...arr[idx], title: e.target.value };
                        setCustomSections(arr);
                      }}
                      className="w-full p-2 border"
                    />
                    <button
                      onClick={() => setCustomSections(prev => prev.filter((_, i) => i !== idx))}
                      className="text-red-500 ml-2"
                    >❌</button>
                  </div>
                  <textarea
                    placeholder="Content"
                    value={sec.content}
                    onChange={e => {
                      const arr = [...customSections];
                      arr[idx] = { ...arr[idx], content: e.target.value };
                      setCustomSections(arr);
                    }}
                    className="w-full p-2 border"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={handleSave} className="btn btn-primary">Save Report</button>
              <button onClick={handleExportPDF} className="btn">Export to PDF</button>
              <button onClick={handleExportWord} className="btn">Export to Word</button>
            </div>
          </div>
        </div>

        <div>
          <div id="report-preview" style={{
            width: '210mm',
            minHeight: '297mm',
            padding: '20mm',
            margin: '10mm auto',
            backgroundColor: 'white',
            border: '1px solid #d1d5db',
            boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
            fontFamily: 'Times New Roman, serif',
            fontSize: '14px',
            lineHeight: 1.6
          }}>
            <h1 style={{ textAlign: 'center', fontWeight: '700' }}>{title}</h1>
            {subtitle && <h2 style={{ textAlign: 'center', fontWeight: '600' }}>{subtitle}</h2>}
            <p style={{ textAlign: 'center', marginBottom: '12px' }}>{authorName}{authorDesignation ? ` — ${authorDesignation}` : ''}{organization ? `, ${organization}` : ''}</p>

            <section>
              <h3 style={{ fontWeight: 700 }}>Executive Summary</h3>
              <p style={{ textAlign: 'justify' }}>{executiveSummary}</p>
            </section>

            <section>
              <h3 style={{ fontWeight: 700 }}>Introduction</h3>
              <p style={{ textAlign: 'justify' }}>{introduction}</p>
            </section>

            <section>
              <h3 style={{ fontWeight: 700 }}>Methodology</h3>
              <p style={{ textAlign: 'justify' }}>{methodology}</p>
            </section>

            <section>
              <h3 style={{ fontWeight: 700 }}>Findings</h3>
              <p style={{ textAlign: 'justify' }}>{findings}</p>
            </section>

            <section>
              <h3 style={{ fontWeight: 700 }}>Conclusion</h3>
              <p style={{ textAlign: 'justify' }}>{conclusion}</p>
            </section>

            <section>
              <h3 style={{ fontWeight: 700 }}>Recommendations</h3>
              <p style={{ textAlign: 'justify' }}>{recommendations}</p>
            </section>

            <section>
              <h3 style={{ fontWeight: 700 }}>References</h3>
              <p style={{ textAlign: 'justify' }}>{references}</p>
            </section>
            {customSections.map((sec, idx) => (
              <section key={idx} style={{ marginTop: '16px' }}>
                <h3 style={{ fontWeight: 700 }}>{sec.title}</h3>
                <p style={{ textAlign: 'justify' }}>{sec.content}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
