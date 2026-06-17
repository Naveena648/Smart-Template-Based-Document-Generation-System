import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { Button } from "@/react-app/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import { Input } from "@/react-app/components/ui/input";
import { Label } from "@/react-app/components/ui/label";
import { Textarea } from "@/react-app/components/ui/textarea";
import {
  ArrowLeft,
  Download,
  GripVertical,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import TableEditor from "@/react-app/components/TableEditor";
import {
  SECTION_TYPE_DESCRIPTIONS,
  SECTION_TYPE_LABELS,
  type DynamicTemplate,
  type ModuleItem,
  type SectionType,
  type TemplateSection,
} from "@/shared/dynamicTemplateTypes";
import { generatePDF, generateWord } from "@/react-app/lib/documentExport";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const SECTION_TYPES: SectionType[] = ["heading", "text", "module", "table", "field"];

function createSection(type: SectionType, order: number): TemplateSection {
  return {
    id: `section-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    label: SECTION_TYPE_LABELS[type],
    content: "",
    order,
    modules: type === "module" ? [{ title: "Module 1", description: "" }] : undefined,
    table:
      type === "table"
        ? {
            headers: ["Column 1", "Column 2"],
            rows: [["", ""]],
          }
        : undefined,
    fieldKey: type === "field" ? "customField" : undefined,
  };
}

export default function DynamicTemplateEditor() {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const { user, isPending } = useAuth();

  const [templateName, setTemplateName] = useState("Untitled Template");
  const [sections, setSections] = useState<TemplateSection[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [past, setPast] = useState<TemplateSection[][]>([]);
  const [future, setFuture] = useState<TemplateSection[][]>([]);

  function recordHistory(prev: TemplateSection[]) {
    setPast((p) => [...p, prev]);
    setFuture([]);
  }

  function undo() {
    setPast((p) => {
      if (p.length === 0) return p;
      const last = p[p.length - 1];
      setFuture((f) => [sections, ...f]);
      setSections(last);
      return p.slice(0, -1);
    });
  }

  function redo() {
    setFuture((f) => {
      if (f.length === 0) return f;
      const [next, ...rest] = f;
      setPast((p) => [...p, sections]);
      setSections(next);
      return rest;
    });
  }

  useEffect(() => {
    if (!isPending && !user) navigate("/login");
  }, [isPending, user, navigate]);

  // Determine whether the route param is a known template type
  const isTemplateTypeRoute =
    templateId && [
      'resume',
      'invoice',
      'offer-letter',
      'certificate',
      'report',
      'syllabus',
    ].includes(templateId);

  useEffect(() => {
    // only fetch from the backend when we have a real template ID
    if (user && templateId && !isTemplateTypeRoute) {
      void loadTemplate(templateId);
    }
  }, [user, templateId, isTemplateTypeRoute]);

  async function loadTemplate(id: string) {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/templates/${id}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to load template");
      const data: DynamicTemplate = await res.json();
      setTemplateName(data.templateName);
      setSections((data.sections || []).sort((a, b) => a.order - b.order));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load template");
    } finally {
      setIsLoading(false);
    }
  }

  function updateSection(sectionId: string, patch: Partial<TemplateSection>) {
    setSections((prev) => {
      recordHistory(prev);
      const next = prev.map((section) => (section.id === sectionId ? { ...section, ...patch } : section));

      // If the patch contains a table change and we have a templateId, persist the table change to backend
      if (patch && (patch as any).table && templateId) {
        // Fire-and-forget async save (debounced minimally)
        void (async () => {
          try {
            const payload = { templateId, sectionId, table: (patch as any).table };
            await fetch(`${API_BASE_URL}/api/documents/update`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify(payload),
            });
          } catch (err) {
            console.warn('Failed to persist table change:', err);
          }
        })();
      }

      return next;
    });
  }

  function deleteSection(sectionId: string) {
    setSections((prev) => {
      recordHistory(prev);
      return prev.filter((section) => section.id !== sectionId).map((section, index) => ({ ...section, order: index }));
    });
  }

  function addSection(type: SectionType) {
    setSections((prev) => {
      recordHistory(prev);
      return [...prev, createSection(type, prev.length)];
    });
  }

  function reorderSections(sourceId: string, targetId: string) {
    if (sourceId === targetId) return;
    setSections((prev) => {
      recordHistory(prev);
      const next = [...prev];
      const sourceIdx = next.findIndex((section) => section.id === sourceId);
      const targetIdx = next.findIndex((section) => section.id === targetId);
      if (sourceIdx < 0 || targetIdx < 0) return prev;
      const [moved] = next.splice(sourceIdx, 1);
      next.splice(targetIdx, 0, moved);
      return next.map((section, index) => ({ ...section, order: index }));
    });
  }

  function updateModule(sectionId: string, moduleIndex: number, patch: Partial<ModuleItem>) {
    const section = sections.find((item) => item.id === sectionId);
    if (!section || !section.modules) return;
    const prev = sections;
    recordHistory(prev);
    const nextModules = section.modules.map((moduleItem, index) =>
      index === moduleIndex ? { ...moduleItem, ...patch } : moduleItem
    );
    updateSection(sectionId, { modules: nextModules });
  }

  function addModule(sectionId: string) {
    const section = sections.find((item) => item.id === sectionId);
    if (!section) return;
    const prev = sections;
    recordHistory(prev);
    const modules = [...(section.modules || []), { title: `Module ${(section.modules || []).length + 1}`, description: "" }];
    updateSection(sectionId, { modules });
  }

  function deleteModule(sectionId: string, moduleIndex: number) {
    const section = sections.find((item) => item.id === sectionId);
    if (!section || !section.modules) return;
    const prev = sections;
    recordHistory(prev);
    updateSection(
      sectionId,
      { modules: section.modules.filter((_, index) => index !== moduleIndex) }
    );
  }

  function updateTableHeader(sectionId: string, headerIndex: number, value: string) {
    const section = sections.find((item) => item.id === sectionId);
    if (!section?.table) return;
    const prev = sections;
    recordHistory(prev);
    const headers = [...section.table.headers];
    headers[headerIndex] = value;
    updateSection(sectionId, { table: { ...section.table, headers } });
  }

  function updateTableCell(sectionId: string, rowIndex: number, cellIndex: number, value: string) {
    const section = sections.find((item) => item.id === sectionId);
    if (!section?.table) return;
    const prev = sections;
    recordHistory(prev);
    const rows = section.table.rows.map((row, rIdx) =>
      rIdx === rowIndex
        ? row.map((cell, cIdx) =>
            cIdx === cellIndex
              ? { ...(typeof cell === 'object' ? cell : {}), content: value }
              : cell
          )
        : row
    );
    updateSection(sectionId, { table: { ...section.table, rows } });
  }

  function addTableColumn(sectionId: string) {
    const section = sections.find((item) => item.id === sectionId);
    if (!section?.table) return;
    const prev = sections;
    recordHistory(prev);
    const headers = [...section.table.headers, `Column ${section.table.headers.length + 1}`];
    const rows = section.table.rows.map((row) => [...row, { content: "" }]);
    updateSection(sectionId, { table: { headers, rows } });
  }

  function addTableRow(sectionId: string) {
    const section = sections.find((item) => item.id === sectionId);
    if (!section?.table) return;
    const prev = sections;
    recordHistory(prev);
    const rows = [...section.table.rows, new Array(section.table.headers.length).fill({ content: "" })];
    updateSection(sectionId, { table: { ...section.table, rows } });
  }

  // keep previous save logic private, call via handleSave only
  async function saveTemplate() {
    // guard already handled by outer call
    setIsSaving(true);
    setError("");
    setSuccess("");
    try {
      if (!templateName.trim()) throw new Error("Template name is required");

      const payload = {
        templateName: templateName.trim(),
        sections: sections.map((section, index) => ({
          id: section.id,
          type: section.type,
          label: section.label,
          content: section.content,
          order: index,
          ...(section.style && { style: section.style }),
          ...(section.modules && { modules: section.modules }),
          ...(section.table && { table: section.table }),
          ...(section.fieldKey && { fieldKey: section.fieldKey }),
        })),
      } as DynamicTemplate;

      const url = "http://localhost:5000/api/templates";
      const method = "POST";

      console.log('\n========== FRONTEND SAVE START ==========');
      console.log('📤 [saveTemplate] Sending POST to', url);
      console.log('📦 [saveTemplate] Payload:', { templateName: payload.templateName, sectionCount: payload.sections.length });

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      console.log('📥 [saveTemplate] Response received (waiting for body...)');
      console.log('📊 [saveTemplate] Response status:', res.status);
      console.log('✓ [saveTemplate] Response ok:', res.ok);

      // Enforce 201 Created status
      if (res.status !== 201) {
        const text = await res.text().catch(() => '<no body>');
        console.error('❌ [saveTemplate] Expected 201 but got', res.status);
        console.error('❌ [saveTemplate] Response body:', text);
        throw new Error(`Server returned ${res.status} instead of 201 Created`);
      }

      const saved: DynamicTemplate = await res.json();
      console.log('✅ [saveTemplate] Response JSON parsed');
      console.log('🆔 [saveTemplate] Saved _id:', saved._id);
      console.log('📥 [saveTemplate] Full response:', saved);
      
      setSuccess("✅ Template saved successfully!");
      
      console.log('\n✓ [saveTemplate] SAVE COMPLETE - navigating...');
      if (saved._id) navigate(`/templates/${saved._id}/edit`);
      console.log('========== FRONTEND SAVE SUCCESS ==========\n');
    } catch (err) {
      console.error('\n========== FRONTEND SAVE FAILED ==========');
      console.error('❌ [saveTemplate] Error:', err instanceof Error ? err.message : String(err));
      if (err instanceof Error) {
        console.error('❌ [saveTemplate] Stack:', err.stack);
      }
      console.error('========== END ERROR ==========\n');
      setError(err instanceof Error ? err.message : "Failed to save template");
    } finally {
      setIsSaving(false);
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isSaving) return; // extra guard
    void saveTemplate();
  }

  // Auto-save when editing an existing template (debounced)
  // auto-save removed to prevent firing on load; saving is now user‑initiated via handleSave


  const previewSections = useMemo(
    () => [...sections].sort((a, b) => a.order - b.order),
    [sections]
  );

  if (isPending || !user || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
            <h1 className="text-lg font-semibold">Template Editor</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={undo}>
              Undo
            </Button>
            <Button variant="outline" onClick={redo}>
              Redo
            </Button>
            <Button variant="outline" onClick={() => generatePDF({ templateName, sections })}>
              <Download className="mr-2 h-4 w-4" />
              PDF
            </Button>
            <Button variant="outline" onClick={() => generateWord({ templateName, sections })}>
              <Download className="mr-2 h-4 w-4" />
              Word
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-2">
        <section className="space-y-4">
          {error && <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          {success && <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{success}</div>}

          <Card>
            <CardHeader>
              <CardTitle>Template Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Label htmlFor="templateName">Template Name</Label>
              <Input
                id="templateName"
                value={templateName}
                onChange={(event) => setTemplateName(event.target.value)}
                placeholder="Syllabus Template"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Add Section</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SECTION_TYPES.map((type) => (
                <Button key={type} variant="outline" onClick={() => addSection(type)}>
                  <Plus className="mr-2 h-4 w-4" />
                  {SECTION_TYPE_LABELS[type]}
                </Button>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-3">
            {previewSections.map((section) => (
              <Card
                key={section.id}
                draggable
                onDragStart={() => setDraggedId(section.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (draggedId) reorderSections(draggedId, section.id);
                  setDraggedId(null);
                }}
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-slate-400" />
                      {SECTION_TYPE_LABELS[section.type]}
                    </span>
                    <Button variant="ghost" onClick={() => deleteSection(section.id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-slate-500">{SECTION_TYPE_DESCRIPTIONS[section.type]}</p>
                  <div>
                    <Label>Label</Label>
                    <Input value={section.label} onChange={(event) => updateSection(section.id, { label: event.target.value })} />
                  </div>
                  {section.type === "field" && (
                    <div>
                      <Label>Field Key</Label>
                      <Input
                        value={section.fieldKey || ""}
                        onChange={(event) => updateSection(section.id, { fieldKey: event.target.value })}
                        placeholder="courseCode"
                      />
                    </div>
                  )}
                  {(section.type === "heading" || section.type === "text" || section.type === "field") && (
                    <div>
                      <Label>Content</Label>
                      <Textarea value={section.content} onChange={(event) => updateSection(section.id, { content: event.target.value })} rows={4} />
                    </div>
                  )}

                  {section.type === "module" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Syllabus Modules</Label>
                        <Button variant="outline" size="sm" onClick={() => addModule(section.id)}>
                          <Plus className="mr-1 h-3 w-3" />
                          Module
                        </Button>
                      </div>
                      {(section.modules || []).map((moduleItem, index) => (
                        <div key={`${section.id}-module-${index}`} className="rounded border p-2">
                          <div className="mb-2 flex justify-end">
                            <Button variant="ghost" size="sm" onClick={() => deleteModule(section.id, index)}>
                              <Trash2 className="h-3 w-3 text-red-600" />
                            </Button>
                          </div>
                          <Input
                            value={moduleItem.title}
                            onChange={(event) => updateModule(section.id, index, { title: event.target.value })}
                            placeholder="Module title"
                          />
                          <Textarea
                            className="mt-2"
                            value={moduleItem.description || ""}
                            onChange={(event) => updateModule(section.id, index, { description: event.target.value })}
                            placeholder="Module details"
                            rows={2}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {section.type === "table" && section.table && (
                    <div className="space-y-2">
                      {/* Use TableEditor component for advanced table editing */}
                      {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
                      {/* @ts-ignore */}
                      <TableEditor section={section} onChange={(patch) => updateSection(section.id, patch)} />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[70vh] overflow-y-auto space-y-5">
              <h1 className="text-3xl font-bold">{templateName || "Untitled Template"}</h1>
              {previewSections.map((section) => (
                <div key={`preview-${section.id}`} className="rounded border bg-background p-3">
                  <h3 className="mb-2 font-semibold">{section.label || SECTION_TYPE_LABELS[section.type]}</h3>
                  {(section.type === "heading" || section.type === "text" || section.type === "field") && (
                    <p className="whitespace-pre-wrap text-sm text-slate-700">{section.content || "(empty)"}</p>
                  )}
                  {section.type === "module" && (
                    <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                      {(section.modules || []).map((moduleItem, index) => (
                        <li key={`preview-module-${section.id}-${index}`}>
                          <p className="font-medium">{moduleItem.title}</p>
                          {moduleItem.description && <p>{moduleItem.description}</p>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.type === "table" && section.table && (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr>
                            {section.table.headers.map((header, index) => (
                              <th key={`preview-table-header-${section.id}-${index}`} className="border bg-slate-100 p-2 text-left">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rIdx) => (
                            <tr key={`preview-table-row-${section.id}-${rIdx}`}>
                              {row.map((cell, cIdx) => (
                                <td key={`preview-table-cell-${section.id}-${rIdx}-${cIdx}`} className="border p-2">
                                  {typeof cell === 'object' ? cell.content : cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
