import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import { type PredefinedTemplate } from "@/data/templates";

interface DocumentPreviewProps {
  template: PredefinedTemplate | null;
  formData: Record<string, string>;
}

/**
 * DocumentPreview Component
 * Displays a live preview of the document with current form data
 * Updates in real-time as user modifies the form
 */
export default function DocumentPreview({ template, formData }: DocumentPreviewProps) {
  if (!template) {
    return (
      <Card className="h-full bg-muted/30">
        <CardHeader>
          <CardTitle>Document Preview</CardTitle>
          <CardDescription>
            Select a template to see the preview
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            No template selected
          </div>
        </CardContent>
      </Card>
    );
  }

  /**
   * Replace template placeholders with actual form data
   * Converts {{key}} to form values
   */
  const renderContent = (content: string): string => {
    let result = content;
    
    Object.entries(formData).forEach(([key, value]) => {
      // Replace {{key}} with the form value
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      result = result.replace(regex, value || `[${key}]`);
    });
    
    return result;
  };

  /**
   * Convert multi-line text to formatted HTML
   */
  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, idx) => (
      <p key={idx} className="mb-2 whitespace-pre-wrap">
        {line || '\u00A0'}
      </p>
    ));
  };

  return (
    <Card className="h-full flex flex-col bg-background">
      <CardHeader className="border-b bg-background">
        <CardTitle>Document Preview</CardTitle>
        <CardDescription>
          Real-time preview - Updates as you edit
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto p-8 bg-background">
        <div
          className="prose prose-sm dark:prose-invert max-w-none"
          style={{
            fontSize: `${template.settings.fontSize}pt`,
            fontFamily: template.settings.fontFamily,
            lineHeight: template.settings.lineSpacing,
          }}
        >
          {/* Render each section with replaced placeholders */}
          {template.sections &&
            template.sections.map((section) => (
              <section key={section.id} className="mb-6">
                {/* Section title - only if content exists */}
                {renderContent(section.content).trim() && (
                  <>
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-wide">
                      {section.title}
                    </h2>
                    <div className="mb-4 text-sm text-gray-700">
                      {renderFormattedText(renderContent(section.content))}
                    </div>
                  </>
                )}
              </section>
            ))}

          {/* If no sections, show a message */}
          {(!template.sections || template.sections.length === 0) && (
            <div className="text-muted-foreground italic">
              No content to preview. Fill in the form on the left.
            </div>
          )}
        </div>
      </CardContent>

      {/* Footer with page info */}
      <div className="border-t bg-muted/50 px-8 py-3 text-xs text-muted-foreground">
        <div className="flex justify-between">
          <span>Template: {template.name}</span>
          <span>Type: {template.type}</span>
        </div>
      </div>
    </Card>
  );
}
