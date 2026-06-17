import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { Button } from "@/react-app/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import { FileText, Loader2, LogOut, Plus, Pencil, Trash2 } from "lucide-react";
import type { TemplateListItem } from "@/shared/dynamicTemplateTypes";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function TemplatesDashboard() {
  const { user, isPending, logout } = useAuth();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<TemplateListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !user) navigate("/login");
  }, [isPending, user, navigate]);

  useEffect(() => {
    if (user) {
      void loadTemplates();
    }
  }, [user]);

  async function loadTemplates() {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/templates`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to load templates");
      const data: TemplateListItem[] = await res.json();
      setTemplates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load templates");
    } finally {
      setIsLoading(false);
    }
  }

  async function deleteTemplate(templateId: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/templates/${templateId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete template");
      setTemplates((prev) => prev.filter((template) => template._id !== templateId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete template");
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  async function cloneTemplate(templateId: string) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/templates/${templateId}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch template');
      const data = await res.json();

      const payload = {
        templateName: `Copy of ${data.templateName}`,
        sections: data.sections || [],
      };

      const createRes = await fetch(`${API_BASE_URL}/api/templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (!createRes.ok) throw new Error('Failed to clone template');
      const created = await createRes.json();
      await loadTemplates();
      if (created._id) navigate(`/templates/${created._id}/edit`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clone template');
    }
  }

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">DocuForge Dashboard</h1>
              <p className="text-sm text-slate-500">Dynamic templates</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={() => navigate("/templates/new")}>
              <Plus className="mr-2 h-4 w-4" />
              New Template
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {error && (
          <div className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
          </div>
        ) : templates.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="mb-4 text-slate-600">No templates yet.</p>
              <Button onClick={() => navigate("/templates/new")}>
                <Plus className="mr-2 h-4 w-4" />
                Create Template
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {templates.map((template) => (
              <Card key={template._id}>
                <CardHeader>
                  <CardTitle className="text-lg">{template.templateName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-500">Sections: {template.sectionCount}</p>
                  <p className="text-xs text-slate-400">
                    Updated: {new Date(template.updatedAt).toLocaleString()}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button onClick={() => {
                        // choose editor based on template type when available
                        const type = template.templateType || '';
                        if (type === 'resume') navigate(`/templates/resume/edit/${template._id}`);
                        else if (type === 'invoice') navigate(`/templates/invoice/edit/${template._id}`);
                        else if (type === 'offer-letter') navigate(`/templates/offer-letter/edit/${template._id}`);
                        else if (type === 'certificate') navigate(`/templates/certificate/edit/${template._id}`);
                        else if (type === 'report') navigate(`/templates/report/edit/${template._id}`);
                        else if (type === 'syllabus') navigate(`/templates/syllabus/edit/${template._id}`);
                        else navigate(`/templates/${template._id}/edit`);
                      }}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button variant="outline" onClick={() => cloneTemplate(template._id)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Clone
                    </Button>
                    <Button variant="outline" onClick={() => deleteTemplate(template._id)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
