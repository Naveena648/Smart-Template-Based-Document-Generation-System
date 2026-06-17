import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { ArrowLeft, FileText, FileDown, Loader2, Check, AlertCircle } from "lucide-react";
import { Button } from "@/react-app/components/ui/button";
import { Input } from "@/react-app/components/ui/input";
import { Textarea } from "@/react-app/components/ui/textarea";
import { Label } from "@/react-app/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import { predefinedTemplates, type PredefinedTemplate, type TemplatePlaceholder } from "@/data/templates";

const API_BASE_URL = "http://localhost:5001";

type FormData = Record<string, string>;

export default function CreateDocument() {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const [template, setTemplate] = useState<PredefinedTemplate | null>(null);
  const [formData, setFormData] = useState<FormData>({});
  const [documentId, setDocumentId] = useState<number | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isGeneratingWord, setIsGeneratingWord] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [wordGenerated, setWordGenerated] = useState(false);
  const [pdfGenerated, setPdfGenerated] = useState(false);
  const [wordFileKey, setWordFileKey] = useState<string | null>(null);
  const [pdfFileKey, setPdfFileKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !user) {
      navigate("/login");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    const found = predefinedTemplates.find((t) => t.id === templateId);
    if (found) {
      setTemplate(found);
      // Initialize form data with default values
      const initialData: FormData = {};
      found.placeholders.forEach((p) => {
        initialData[p.key] = p.defaultValue || "";
      });
      setFormData(initialData);
    }
  }, [templateId]);

  // Show loading state while checking authentication
  if (isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  const handleInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const createDocument = async (): Promise<number | null> => {
    if (!template) return null;

    setIsCreating(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: template.id,
          name: formData["title"] || formData["fullName"] || formData["courseName"] || template.name,
          type: template.type,
          data: formData,
          sections: template.sections,
          settings: template.settings,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create document");
      }

      const result = await response.json();
      setDocumentId(result.id);
      return result.id;
    } catch (err) {
      setError("Failed to create document. Please try again.");
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  const generateWord = async () => {
    if (!template) return;

    setIsGeneratingWord(true);
    setError(null);

    try {
      let docId = documentId;
      if (!docId) {
        docId = await createDocument();
        if (!docId) return;
      }

      const response = await fetch(`${API_BASE_URL}/api/documents/${docId}/generate/word`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData["title"] || formData["fullName"] || formData["courseName"] || template.name,
          sections: template.sections,
          data: formData,
          settings: template.settings,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate Word document");
      }

      const result = await response.json();
      setWordFileKey(result.fileKey);
      setWordGenerated(true);
    } catch (err) {
      setError("Failed to generate Word document. Please try again.");
    } finally {
      setIsGeneratingWord(false);
    }
  };

  const generatePdf = async () => {
    if (!template) return;

    setIsGeneratingPdf(true);
    setError(null);

    try {
      let docId = documentId;
      if (!docId) {
        docId = await createDocument();
        if (!docId) return;
      }

      const response = await fetch(`${API_BASE_URL}/api/documents/${docId}/generate/pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData["title"] || formData["fullName"] || formData["courseName"] || template.name,
          sections: template.sections,
          data: formData,
          settings: template.settings,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate PDF document");
      }

      const result = await response.json();
      setPdfFileKey(result.fileKey);
      setPdfGenerated(true);
    } catch (err) {
      setError("Failed to generate PDF document. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const downloadFile = async (fileKey: string, filename: string) => {
    try {
      // Parse fileKey format: documents/${userId}/${docId}/${filename}
      // API route format: /api/files/:type/:userId/:docId/:filename
      const parts = fileKey.split("/");
      if (parts.length !== 4 || parts[0] !== "documents") {
        throw new Error("Invalid file key format");
      }
      
      const [, userId, docId, file] = parts;
      const downloadUrl = `${API_BASE_URL}/api/files/documents/${userId}/${docId}/${file}`;
      
      const response = await fetch(downloadUrl);
      if (!response.ok) throw new Error("Download failed");
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError("Failed to download file. Please try again.");
    }
  };

  const renderInput = (placeholder: TemplatePlaceholder) => {
    const value = formData[placeholder.key] || "";

    switch (placeholder.type) {
      case "textarea":
      case "list":
        return (
          <Textarea
            id={placeholder.key}
            value={value}
            onChange={(e) => handleInputChange(placeholder.key, e.target.value)}
            placeholder={placeholder.description || `Enter ${placeholder.label.toLowerCase()}`}
            rows={placeholder.type === "list" ? 4 : 3}
            className="resize-none"
          />
        );
      case "date":
        return (
          <Input
            id={placeholder.key}
            type="date"
            value={value}
            onChange={(e) => handleInputChange(placeholder.key, e.target.value)}
          />
        );
      case "email":
        return (
          <Input
            id={placeholder.key}
            type="email"
            value={value}
            onChange={(e) => handleInputChange(placeholder.key, e.target.value)}
            placeholder={`Enter ${placeholder.label.toLowerCase()}`}
          />
        );
      case "number":
        return (
          <Input
            id={placeholder.key}
            type="number"
            value={value}
            onChange={(e) => handleInputChange(placeholder.key, e.target.value)}
            placeholder={`Enter ${placeholder.label.toLowerCase()}`}
          />
        );
      default:
        return (
          <Input
            id={placeholder.key}
            type="text"
            value={value}
            onChange={(e) => handleInputChange(placeholder.key, e.target.value)}
            placeholder={`Enter ${placeholder.label.toLowerCase()}`}
          />
        );
    }
  };

  if (!template) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Template not found</h2>
          <Link to="/dashboard" className="text-primary hover:underline">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const requiredFields = template.placeholders.filter((p) => p.required);
  const optionalFields = template.placeholders.filter((p) => !p.required);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Create {template.name}</h1>
              <p className="text-sm text-muted-foreground">{template.description}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Required Fields */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Required Information
              </CardTitle>
              <CardDescription>Fill in the required fields to generate your document</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {requiredFields.map((placeholder) => (
                <div key={placeholder.key} className="space-y-2">
                  <Label htmlFor={placeholder.key}>
                    {placeholder.label}
                    <span className="text-red-500 ml-1">*</span>
                  </Label>
                  {renderInput(placeholder)}
                  {placeholder.description && (
                    <p className="text-xs text-muted-foreground">{placeholder.description}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Optional Fields */}
          {optionalFields.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
                <CardDescription>Optional fields to enhance your document</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {optionalFields.map((placeholder) => (
                  <div key={placeholder.key} className="space-y-2">
                    <Label htmlFor={placeholder.key}>{placeholder.label}</Label>
                    {renderInput(placeholder)}
                    {placeholder.description && (
                      <p className="text-xs text-muted-foreground">{placeholder.description}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Generate Actions */}
          <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileDown className="w-5 h-5" />
                Generate Document
              </CardTitle>
              <CardDescription>Choose your preferred format</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <Button
                    onClick={generateWord}
                    disabled={isGeneratingWord || isCreating}
                    className="w-full h-auto py-4 flex flex-col items-center gap-2"
                    variant={wordGenerated ? "secondary" : "default"}
                  >
                    {isGeneratingWord ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : wordGenerated ? (
                      <Check className="w-6 h-6 text-green-500" />
                    ) : (
                      <FileText className="w-6 h-6" />
                    )}
                    <span>{wordGenerated ? "Word Generated" : "Generate Word (.docx)"}</span>
                  </Button>
                  {wordGenerated && wordFileKey && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() =>
                        downloadFile(
                          wordFileKey,
                          `${formData["title"] || formData["fullName"] || template.name}.docx`
                        )
                      }
                    >
                      Download Word
                    </Button>
                  )}
                </div>

                <div className="flex-1 min-w-[200px]">
                  <Button
                    onClick={generatePdf}
                    disabled={isGeneratingPdf || isCreating}
                    className="w-full h-auto py-4 flex flex-col items-center gap-2"
                    variant={pdfGenerated ? "secondary" : "default"}
                  >
                    {isGeneratingPdf ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : pdfGenerated ? (
                      <Check className="w-6 h-6 text-green-500" />
                    ) : (
                      <FileText className="w-6 h-6" />
                    )}
                    <span>{pdfGenerated ? "PDF Generated" : "Generate PDF"}</span>
                  </Button>
                  {pdfGenerated && pdfFileKey && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() =>
                        downloadFile(
                          pdfFileKey,
                          `${formData["title"] || formData["fullName"] || template.name}.pdf`
                        )
                      }
                    >
                      Download PDF
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
