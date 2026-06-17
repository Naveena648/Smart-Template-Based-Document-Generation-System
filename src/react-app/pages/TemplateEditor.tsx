import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { ArrowLeft, FileText, FileDown, Loader2, AlertCircle, Download } from "lucide-react";
import { Button } from "@/react-app/components/ui/button";
import { Input } from "@/react-app/components/ui/input";
import { Textarea } from "@/react-app/components/ui/textarea";
import { Label } from "@/react-app/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import DocumentPreview from "@/react-app/components/DocumentPreview";
import { predefinedTemplates, type PredefinedTemplate, type TemplatePlaceholder } from "@/data/templates";
import API_BASE_URL from "@/react-app/lib/api";
import jsPDF from "jspdf";
import { Document, Packer, Paragraph, TextRun, convertInchesToTwip } from "docx";

type FormData = Record<string, string>;

/**
 * TemplateEditor Page
 * Allows users to:
 * - Fill form data for selected template
 * - See live preview of document
 * - Export to PDF using jsPDF
 * - Export to Word using docx
 */
export default function TemplateEditor() {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const [template, setTemplate] = useState<PredefinedTemplate | null>(null);
  const [formData, setFormData] = useState<FormData>({});
  const [fontFamily, setFontFamily] = useState('Times New Roman');
  const [fontSize, setFontSize] = useState(12);
  
  // Loading states
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !user) {
      navigate("/login");
    }
  }, [user, isPending, navigate]);

  // Load template and initialize form data
  useEffect(() => {
    const found = predefinedTemplates.find((t) => t.id === templateId);
    if (found) {
      setTemplate(found);
      // Initialize form data with empty values (no defaults to let user fill)
      const initialData: FormData = {};
      found.placeholders.forEach((p) => {
        initialData[p.key] = "";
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

  /**
   * Export document as PDF using jsPDF
   */
  const exportToPDF = async () => {
    if (!template) return;
    
    setIsExportingPdf(true);
    setExportError(null);

    try {
      const fileName = formData["title"] || formData["fullName"] || template.name;
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // Set document properties
      pdf.setProperties({
        title: fileName,
        author: user.name || user.email,
        subject: template.description,
      });

      // Add margins
      const margin = 15;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const maxWidth = pageWidth - 2 * margin;

      // Set font
      pdf.setFont(template.settings.fontFamily, "normal");
      pdf.setFontSize(template.settings.fontSize);

      let yPosition = margin;

      // Add each section
      template.sections.forEach((section) => {
        // Section title
        pdf.setFont(template.settings.fontFamily, "bold");
        pdf.setFontSize(template.settings.fontSize + 2);

        // Prepare section content
        let sectionContent = section.content;
        Object.entries(formData).forEach(([key, value]) => {
          const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
          sectionContent = sectionContent.replace(regex, value || "");
        });

        if (sectionContent.trim()) {
          // Add section title
          const titleLines = pdf.splitTextToSize(section.title, maxWidth);
          titleLines.forEach((line: string) => {
            if (yPosition > pageHeight - margin) {
              pdf.addPage();
              yPosition = margin;
            }
            pdf.text(line, margin, yPosition);
            yPosition += 5;
          });

          // Add section content
          pdf.setFont(template.settings.fontFamily, "normal");
          pdf.setFontSize(template.settings.fontSize);
          yPosition += 3;

          const contentLines = pdf.splitTextToSize(sectionContent, maxWidth);
          contentLines.forEach((line: string) => {
            if (yPosition > pageHeight - margin) {
              pdf.addPage();
              yPosition = margin;
            }
            pdf.text(line, margin, yPosition);
            yPosition += 4;
          });

          yPosition += 5;
        }
      });

      // Save PDF
      pdf.save(`${fileName}.pdf`);
    } catch (err) {
      console.error("PDF export error:", err);
      setExportError("Failed to export PDF. Please try again.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  /**
   * Export document as Word using docx
   */
  const exportToWord = async () => {
    if (!template) return;

    setIsExportingWord(true);
    setExportError(null);

    try {
      const fileName = formData["title"] || formData["fullName"] || template.name;
      const sections: Paragraph[] = [];

      // Add title
      sections.push(
        new Paragraph({
          children: [
            new TextRun({
              text: fileName,
              size: template.settings.fontSize * 2 * 2,
              bold: true,
            }),
          ],
          spacing: { line: 240 }, // line spacing in docx is in twips (1/20 of a point)
        })
      );

      sections.push(new Paragraph({ text: "" })); // Empty line

      // Add each section
      template.sections.forEach((section) => {
        // Prepare section content
        let sectionContent = section.content;
        Object.entries(formData).forEach(([key, value]) => {
          const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
          sectionContent = sectionContent.replace(regex, value || "");
        });

        if (sectionContent.trim()) {
          // Add section title
          sections.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: section.title,
                  size: (template.settings.fontSize + 2) * 2,
                  bold: true,
                }),
              ],
              spacing: { line: 240 },
            })
          );

          // Add section content (split by newlines)
          sectionContent.split("\n").forEach((line) => {
            sections.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: line || " ",
                    size: template.settings.fontSize * 2,
                  }),
                ],
                spacing: { line: Math.round(template.settings.lineSpacing * 240) },
              })
            );
          });

          sections.push(new Paragraph({ text: "" })); // Empty line between sections
        }
      });

      // Create Word document
      const doc = new Document({
        sections: [
          {
            children: sections,
            properties: {
              page: {
                margin: {
                  top: convertInchesToTwip(template.settings.marginTop),
                  bottom: convertInchesToTwip(template.settings.marginBottom),
                  left: convertInchesToTwip(template.settings.marginLeft),
                  right: convertInchesToTwip(template.settings.marginRight),
                },
              },
            },
          },
        ],
      });

      // Generate and save Word file
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${fileName}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Word export error:", err);
      setExportError("Failed to export Word document. Please try again.");
    } finally {
      setIsExportingWord(false);
    }
  };

  /**
   * Handle form input changes
   */
  const handleInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // generate plain text content with placeholders replaced
  const generateContentString = () => {
    if (!template) return '';
    let content = '';
    template.sections.forEach((section) => {
      let sectionContent = section.content;
      Object.entries(formData).forEach(([key, value]) => {
        const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
        sectionContent = sectionContent.replace(regex, value || '');
      });
      content += section.title + '\n' + sectionContent + '\n\n';
    });
    return content.trim();
  };

  // Save document to backend
  const saveDocument = async () => {
    if (!template) return;
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    // prepare payload with font settings
    const titleField = formData['title'] || formData['fullName'] || template.name;
    const payload = {
      title: titleField,
      content: generateContentString(),
      templateType: template.id,
      userId: user?.id || user?._id || '',
      fontFamily: fontFamily,
      fontSize: fontSize
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/templates/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save document');
      }
      setSaveSuccess('Document saved successfully');
      console.log('Saved document response', data);
    } catch (err: any) {
      console.error('Save error', err);
      setSaveError(err.message || 'Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Render form input based on field type
   */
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
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Template not found</CardTitle>
            <CardDescription>The template you requested does not exist.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/dashboard">
              <Button className="w-full">Return to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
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
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Create {template.name}</h1>
                <p className="text-sm text-muted-foreground">{template.description}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form Column */}
          <div className="space-y-6">
            {exportError && (
              <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-red-700 dark:text-red-300">{exportError}</p>
              </div>
            )}

            {/* Required Fields */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Required Information
                </CardTitle>
                <CardDescription>Fill in all required fields</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {requiredFields.length > 0 ? (
                  requiredFields.map((placeholder) => (
                    <div key={placeholder.key} className="space-y-2">
                      <Label htmlFor={placeholder.key} className="flex items-center gap-1">
                        {placeholder.label}
                        <span className="text-red-500">*</span>
                      </Label>
                      {renderInput(placeholder)}
                      {placeholder.description && (
                        <p className="text-xs text-muted-foreground">{placeholder.description}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No required fields</p>
                )}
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

            {/* Font Settings Section */}
            <Card>
              <CardHeader>
                <CardTitle>Font Settings</CardTitle>
                <CardDescription>Customize fonts for your document</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fontFamily">Font Family</Label>
                  <select
                    id="fontFamily"
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Arial">Arial</option>
                    <option value="Calibri">Calibri</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Verdana">Verdana</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="fontSize">Font Size: <span className="font-bold text-primary">{fontSize}pt</span></Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="fontSize"
                      type="range"
                      min="8"
                      max="24"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="flex-1"
                    />
                    <select
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="w-20 px-2 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="8">8</option>
                      <option value="10">10</option>
                      <option value="12">12</option>
                      <option value="14">14</option>
                      <option value="16">16</option>
                      <option value="18">18</option>
                      <option value="20">20</option>
                      <option value="24">24</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export Section */}
            <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export Document
                </CardTitle>
                <CardDescription>Download your document in your preferred format</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={exportToPDF}
                  disabled={isExportingPdf || isExportingWord}
                  className="w-full"
                  variant="default"
                >
                  {isExportingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4 mr-2" />
                      Export as PDF
                    </>
                  )}
                </Button>
                <Button
                  onClick={exportToWord}
                  disabled={isExportingWord || isExportingPdf}
                  className="w-full"
                  variant="secondary"
                >
                  {isExportingWord ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating Word...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 mr-2" />
                      Export as Word (.docx)
                    </>
                  )}
                </Button>

                {/* Save to backend */}
                <Button
                  onClick={saveDocument}
                  disabled={isSaving}
                  className="w-full"
                  variant="outline"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Document'
                  )}
                </Button>
                {saveError && (
                  <p className="text-sm text-red-500">{saveError}</p>
                )}
                {saveSuccess && (
                  <p className="text-sm text-green-600">{saveSuccess}</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Preview Column */}
          <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-100px)]">
            <DocumentPreview template={template} formData={formData} />
          </div>
        </div>
      </main>
    </div>
  );
}
