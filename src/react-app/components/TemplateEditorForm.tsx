/**
 * Template Editor Form
 * Comprehensive form component for editing all template types
 */

import { useState } from 'react';
import { TemplateType, TemplateData, getTemplateConfig, initializeTemplateData } from '@/lib/templateUtils';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { Textarea } from '@/react-app/components/ui/textarea';
import { Label } from '@/react-app/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Plus, X, Loader2 } from 'lucide-react';

interface TemplateEditorFormProps {
  templateType: TemplateType;
  initialData?: TemplateData;
  onSave: (data: TemplateData) => Promise<void>;
  onGeneratePDF: (data: TemplateData) => Promise<void>;
  onGenerateWord: (data: TemplateData) => Promise<void>; // NEW
  isSaving?: boolean;
  isGenerating?: boolean;
  isGeneratingWord?: boolean; // NEW
}

export default function TemplateEditorForm({
  templateType,
  initialData,
  onSave,
  onGeneratePDF,
  onGenerateWord, // NEW
  isSaving = false,
  isGenerating = false,
  isGeneratingWord = false // NEW
}: TemplateEditorFormProps) {
  const [data, setData] = useState<TemplateData>(initialData || initializeTemplateData(templateType));
  const [errors, setErrors] = useState<string[]>([]);

  // Ensure font and margin defaults exist on the data object
  if (typeof data.fontFamily === 'undefined' || typeof data.fontSize === 'undefined' || typeof data.margin === 'undefined') {
    setData(prev => ({ ...prev, fontFamily: prev.fontFamily || 'Times New Roman', fontSize: prev.fontSize || 12, margin: prev.margin || 1 }));
  }

  const config = getTemplateConfig(templateType);

  const handleFieldChange = (key: string, value: any) => {
    // Handle nested object paths like 'contactInfo.email'
    if (key.includes('.')) {
      const parts = key.split('.');
      const newData = { ...data };
      let current = newData;

      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
          current[parts[i]] = {};
        }
        current = current[parts[i]];
      }

      current[parts[parts.length - 1]] = value;
      setData(newData);
    } else {
      setData(prev => ({ ...prev, [key]: value }));
    }
  };

  const handleTableRowChange = (fieldKey: string, rowIndex: number, colIndex: number, value: string) => {
    const newData = { ...data };
    if (!newData[fieldKey]) {
      newData[fieldKey] = { rows: [] };
    }
    if (!newData[fieldKey].rows) {
      newData[fieldKey].rows = [];
    }
    if (!newData[fieldKey].rows[rowIndex]) {
      newData[fieldKey].rows[rowIndex] = [];
    }
    newData[fieldKey].rows[rowIndex][colIndex] = value;
    setData(newData);
  };

  const addTableRow = (fieldKey: string) => {
    const newData = { ...data };
    if (!newData[fieldKey]) {
      newData[fieldKey] = { rows: [] };
    }
    if (!newData[fieldKey].rows) {
      newData[fieldKey].rows = [];
    }

    const headers = config[fieldKey]?.headers || [];
    const newRow = headers.map(() => '');
    newData[fieldKey].rows.push(newRow);
    setData(newData);
  };

  const removeTableRow = (fieldKey: string, rowIndex: number) => {
    const newData = { ...data };
    if (newData[fieldKey]?.rows) {
      newData[fieldKey].rows.splice(rowIndex, 1);
    }
    setData(newData);
  };

  const handleSave = async () => {
    try {
      setErrors([]);
      await onSave(data);
    } catch (err) {
      console.error('TemplateEditorForm handleSave error:', err);
      setErrors([err instanceof Error ? err.message : 'Failed to save document']);
    }
  };

  const handleGeneratePDF = async () => {
    try {
      await onGeneratePDF(data);
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Failed to generate PDF']);
    }
  };

  const handleGenerateWord = async () => {
    try {
      setErrors([]);
      await onGenerateWord(data);
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Failed to generate Word document']);
    }
  };

  return (
    <div className="space-y-6">
      {/* Error Messages */}
      {errors.length > 0 && (
        <Card className="border-red-500 bg-red-50">
          <CardContent className="pt-6">
            <ul className="list-disc list-inside space-y-1 text-red-700 text-sm">
              {errors.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Form Fields */}
      <Card>
        <CardHeader>
          <CardTitle>Edit {templateType.replace('-', ' ').toUpperCase()}</CardTitle>
          <CardDescription>Fill in the details below. Tables support dynamic row addition.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            {/* Font and margin controls */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Font Family</Label>
                <select
                  className="mt-1 block w-full rounded border px-2 py-1"
                  value={data.fontFamily as string}
                  onChange={(e) => handleFieldChange('fontFamily', e.target.value)}
                >
                  <option>Times New Roman</option>
                  <option>Arial</option>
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
                  value={data.fontSize as number}
                  onChange={(e) => handleFieldChange('fontSize', parseInt(e.target.value || '12', 10))}
                />
              </div>
              <div>
                <Label>Page Margin (inches)</Label>
                <input
                  type="number"
                  step={0.25}
                  min={0.25}
                  max={2}
                  className="mt-1 block w-full rounded border px-2 py-1"
                  value={data.margin as number}
                  onChange={(e) => handleFieldChange('margin', parseFloat(e.target.value || '1'))}
                />
              </div>
            </div>
          {Object.entries(config).map(([fieldKey, fieldConfig]) => {
            if (fieldConfig.type === 'table') {
              const tableData = data[fieldKey] || { rows: [] };
              const headers = fieldConfig.headers || [];

              return (
                <div key={fieldKey} className="space-y-3">
                  <Label className="text-base font-semibold">{fieldConfig.label}</Label>

                  <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-gray-100">
                          {headers.map((header, idx) => (
                            <th key={`${fieldKey}-header-${idx}`} className="border p-2 text-left">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tableData.rows && tableData.rows.length > 0 ? (
                          tableData.rows.map((row: string[], rowIdx: number) => (
                            <tr key={`${fieldKey}-row-${rowIdx}`} className="hover:bg-gray-50">
                              {headers.map((_, colIdx: number) => (
                                <td key={`${fieldKey}-cell-${rowIdx}-${colIdx}`} className="border p-2">
                                  <Input
                                    value={row[colIdx] || ''}
                                    onChange={(e) =>
                                      handleTableRowChange(fieldKey, rowIdx, colIdx, e.target.value)
                                    }
                                    className="text-xs h-8"
                                    placeholder={`${fieldKey} ${rowIdx + 1}-${colIdx + 1}`}
                                  />
                                </td>
                              ))}
                              <td className="border p-2 bg-red-50">
                                <button
                                  type="button"
                                  onClick={() => removeTableRow(fieldKey, rowIdx)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Delete row"
                                >
                                  <X size={16} />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={headers.length} className="border p-4 text-center text-gray-500">
                              No rows. Click "Add Row" to add the first row.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <Button
                    type="button"
                    onClick={() => addTableRow(fieldKey)}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Add Row
                  </Button>
                </div>
              );
            } else if (fieldConfig.type === 'textarea') {
              const value = fieldKey.includes('.')
                ? fieldKey.split('.').reduce((obj, key) => obj?.[key], data) || ''
                : data[fieldKey] || '';

              return (
                <div key={fieldKey} className="space-y-2">
                  <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                  <Textarea
                    id={fieldKey}
                    value={value as string}
                    onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                    placeholder={`Enter ${fieldConfig.label.toLowerCase()}`}
                    rows={4}
                  />
                </div>
              );
            } else {
              const value = fieldKey.includes('.')
                ? fieldKey.split('.').reduce((obj, key) => obj?.[key], data) || ''
                : data[fieldKey] || '';

              return (
                <div key={fieldKey} className="space-y-2">
                  <Label htmlFor={fieldKey}>{fieldConfig.label}</Label>
                  <Input
                    id={fieldKey}
                    type={fieldConfig.type}
                    value={value as string}
                    onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                    placeholder={`Enter ${fieldConfig.label.toLowerCase()}`}
                    required={fieldConfig.required}
                  />
                </div>
              );
            }
          })}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end">
        <Button
          type="button" // IMPORTANT
          onClick={handleSave}
          disabled={isSaving || isGenerating || isGeneratingWord}
          className="flex items-center gap-2"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Report
        </Button>

        <Button
          type="button" // IMPORTANT
          onClick={handleGeneratePDF}
          disabled={isSaving || isGenerating || isGeneratingWord}
          variant="secondary"
          className="flex items-center gap-2"
        >
          {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
          Export to PDF
        </Button>

        <Button
          type="button" // IMPORTANT
          onClick={handleGenerateWord}
          disabled={isSaving || isGenerating || isGeneratingWord}
          variant="outline"
          className="flex items-center gap-2"
        >
          {isGeneratingWord && <Loader2 className="h-4 w-4 animate-spin" />}
          Export to Word
        </Button>
      </div>
    </div>
  );
}
