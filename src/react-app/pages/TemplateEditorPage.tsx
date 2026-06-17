/**
 * Template Editor Page
 * Unified editor for all template types (Resume, Invoice, Offer Letter, Certificate, Report, Syllabus)
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/react-app/contexts/AuthContext';
import { TemplateType, initializeTemplateData } from '@/lib/templateUtils';
import TemplateEditorForm from '@/react-app/components/TemplateEditorForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function TemplateEditorPage() {
  const { templateType } = useParams<{ templateType: string }>();
  const navigate = useNavigate();
  const { user, isPending: authLoading } = useAuth();
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

  const [documentId, setDocumentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Validate template type
  const validTemplateTypes: TemplateType[] = ['resume', 'invoice', 'offer-letter', 'certificate', 'report', 'syllabus'];
  const isValidTemplate = templateType && validTemplateTypes.includes(templateType as TemplateType);

  
  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Redirect if invalid template
  useEffect(() => {
    if (!authLoading && !isValidTemplate) {
      navigate('/dashboard');
    }
  }, [isValidTemplate, authLoading, navigate]);

  const handleSaveDocument = async (data: any) => {
    if (!user || !token) {
      setError('Authentication required');
      return;
    }

    setIsSaving(true);
    setSuccessMessage(null);

    try {
      const title = data.fullName || data.title || data.courseTitle || `${templateType}_${Date.now()}`;

      const payload = {
        templateType: templateType,
        title,
        content: data,
        fontFamily: data.fontFamily || 'Times New Roman',
        fontSize: typeof data.fontSize === 'number' ? data.fontSize : 12,
        margin: typeof data.margin === 'number' ? data.margin : 1
      };

      const response = await fetch(`${API_BASE_URL}/api/templates/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to save template (status ${response.status})`);
      }

      const result = await response.json();
      const savedId = result._id || (result.template && result.template._id) || null;
      setDocumentId(savedId);
      setSuccessMessage(`Template saved successfully! ID: ${savedId}`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Error saving template:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleGeneratePDF = async () => {
    if (!user || !token || !documentId) {
      alert('Please save the document first before generating PDF');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/documents/${documentId}/generate-pdf`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      // Download PDF
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${templateType}_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setSuccessMessage('PDF generated and downloaded successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isValidTemplate) {
    return null;
  }

  const initialData = initializeTemplateData(templateType as TemplateType);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground capitalize">
            {templateType?.replace('-', ' ')} Editor
          </h1>
          <p className="text-muted-foreground mt-2">
            Create and edit your {templateType} document below. Tables support dynamic row addition.
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <Card className="mb-6 border-green-500 bg-green-50">
            <CardContent className="pt-6 text-green-700">
              {successMessage}
            </CardContent>
          </Card>
        )}

        {/* Editor Form */}
        <TemplateEditorForm
          templateType={templateType as TemplateType}
          initialData={initialData}
          onSave={handleSaveDocument}
          onGeneratePDF={handleGeneratePDF}
          isSaving={isSaving}
          isGenerating={isGenerating}
        />

        {/* Document Info */}
        {documentId && (
          <Card className="mt-8 bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">Document Saved</CardTitle>
            </CardHeader>
            <CardContent className="text-blue-800">
              <p>Document ID: <code className="bg-blue-100 px-2 py-1 rounded">{documentId}</code></p>
              <p className="mt-2 text-sm">You can now generate a PDF or continue editing.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
