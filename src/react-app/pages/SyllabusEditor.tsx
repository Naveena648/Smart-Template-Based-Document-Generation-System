import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { Button } from "@/react-app/components/ui/button";
import { Input } from "@/react-app/components/ui/input";
import { Label } from "@/react-app/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import { Loader2, Download, Plus, Trash2, Eye, EyeOff, FileText, ArrowLeft } from "lucide-react";
import { Textarea } from "@/react-app/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/react-app/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableCell } from "@/react-app/components/ui/table";

// sanity check for invalid imports
console.log('UI components imported', { Select, Table });
import { exportSyllabusToPDF, exportSyllabusToWord } from "@/react-app/lib/exportSyllabus";
import API_BASE_URL from "@/react-app/lib/api";

/**
 * Syllabus Editor Component
 * Provides editable form for creating academic syllabi with:
 * - Form fields for course information
 * - Dynamic module management
 * - Dynamic course outcomes management
 * - Live preview with university-style table format
 * - Export to PDF and Word formats
 */

interface CourseOutcome {
  id: string;
  description: string;
}

interface Module {
  id: string;
  title: string;
  description: string;
  hours: string;
}

interface LearningResource {
  id: string;
  type: "textbook" | "reference";
  title: string;
  author: string;
}

interface SyllabusData {
  courseCode: string;
  courseTitle: string;
  semester: string;
  category: string;
  periodsPerWeek: {
    L: string; // Lecture
    T: string; // Tutorial
    P: string; // Practical
    S: string; // Self-study
    C: string; // Credit
  };
  prerequisites: string;
  courseType: string;
  courseObjectives: string;
  outcomes: CourseOutcome[];
  modules: Module[];
  guidedSelfStudyTopics: string;
  learningResources: LearningResource[];
  totalHours: string;
  customSections?: { title: string; content: string }[];
}

const initialSyllabusData: SyllabusData = {
  courseCode: "",
  courseTitle: "",
  semester: "",
  category: "",
  periodsPerWeek: {
    L: "",
    T: "",
    P: "",
    S: "",
    C: "",
  },
  prerequisites: "",
  courseType: "",
  courseObjectives: "",
  outcomes: [
    { id: "1", description: "" },
    { id: "2", description: "" },
  ],
  modules: [
    { id: "1", title: "Module I", description: "", hours: "" },
    { id: "2", title: "Module II", description: "", hours: "" },
    { id: "3", title: "Module III", description: "", hours: "" },
    { id: "4", title: "Module IV", description: "", hours: "" },
  ],
  guidedSelfStudyTopics: "",
  learningResources: [
    { id: "1", type: "textbook", title: "", author: "" },
    { id: "2", type: "reference", title: "", author: "" },
  ],
  totalHours: "",
};

export default function SyllabusEditor() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { syllabusId, id } = useParams<{ syllabusId?: string; id?: string }>();
  const resolvedSyllabusId = syllabusId || id;
  
  const [syllabusData, setSyllabusData] = useState<SyllabusData>(initialSyllabusData);
  const [customSections, setCustomSections] = useState<{ title: string; content: string }[]>([]);
  const [showPreview, setShowPreview] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [fontFamily, setFontFamily] = useState('Times New Roman');
  const [fontSize, setFontSize] = useState(12);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !user) {
      navigate("/login");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (resolvedSyllabusId) {
      loadSyllabus(resolvedSyllabusId);
    }
  }, [resolvedSyllabusId]);

  const loadSyllabus = async (targetId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/documents/${targetId}`);
      if (!res.ok) return;

      const payload = await res.json();
      if (!payload?.success || !payload?.document?.data) return;

      const d = payload.document.data;
      const content = d.content || d;

      setSyllabusData((prev) => ({
        ...prev,
        ...content,
      }));
      setCustomSections(Array.isArray(content.customSections) ? content.customSections : []);
      if (d.fontFamily) setFontFamily(d.fontFamily);
      if (d.fontSize) setFontSize(d.fontSize);
    } catch (error) {
      console.error('Load syllabus error:', error);
    }
  };

  /**
   * Update course information field
   */
  const updateCourseInfo = (field: keyof Omit<SyllabusData, "periodsPerWeek" | "outcomes" | "modules" | "learningResources">, value: string) => {
    setSyllabusData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  /**
   * Update periods per week field
   */
  const updatePeriodsPerWeek = (key: keyof SyllabusData["periodsPerWeek"], value: string) => {
    setSyllabusData((prev) => ({
      ...prev,
      periodsPerWeek: {
        ...prev.periodsPerWeek,
        [key]: value,
      },
    }));
  };

  /**
   * Update course outcome description
   */
  const updateOutcome = (id: string, description: string) => {
    setSyllabusData((prev) => ({
      ...prev,
      outcomes: prev.outcomes.map((o) =>
        o.id === id ? { ...o, description } : o
      ),
    }));
  };

  /**
   * Add new course outcome
   */
  const addOutcome = () => {
    setSyllabusData((prev) => ({
      ...prev,
      outcomes: [
        ...prev.outcomes,
        { id: Date.now().toString(), description: "" },
      ],
    }));
  };

  /**
   * Remove course outcome
   */
  const removeOutcome = (id: string) => {
    setSyllabusData((prev) => ({
      ...prev,
      outcomes: prev.outcomes.filter((o) => o.id !== id),
    }));
  };

  /**
   * Update module information
   */
  const updateModule = (id: string, field: keyof Module, value: string) => {
    setSyllabusData((prev) => ({
      ...prev,
      modules: prev.modules.map((m) =>
        m.id === id ? { ...m, [field]: value } : m
      ),
    }));
  };

  /**
   * Update learning resource
   */
  const updateLearningResource = (id: string, field: keyof LearningResource, value: string | "textbook" | "reference") => {
    setSyllabusData((prev) => ({
      ...prev,
      learningResources: prev.learningResources.map((r) =>
        r.id === id ? { ...r, [field]: value } : r
      ),
    }));
  };

  /**
   * Add new learning resource
   */
  const addLearningResource = () => {
    setSyllabusData((prev) => ({
      ...prev,
      learningResources: [
        ...prev.learningResources,
        { id: Date.now().toString(), type: "textbook", title: "", author: "" },
      ],
    }));
  };

  /**
   * Remove learning resource
   */
  const removeLearningResource = (id: string) => {
    setSyllabusData((prev) => ({
      ...prev,
      learningResources: prev.learningResources.filter((r) => r.id !== id),
    }));
  };

  /**
   * Handle PDF export
   */
  const handleExportPDF = async () => {
    try {
      setIsSaving(true);
      await exportSyllabusToPDF({ ...syllabusData, customSections });
      // You can optionally save to backend here
    } catch (error) {
      console.error("Error exporting PDF:", error);
      alert("Failed to export PDF");
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Handle Word export
   */
  const handleExportWord = async () => {
    try {
      setIsSaving(true);
      await exportSyllabusToWord({ ...syllabusData, customSections });
      // You can optionally save to backend here
    } catch (error) {
      console.error("Error exporting Word:", error);
      alert("Failed to export Word document");
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Save syllabus to MongoDB
   */
  const handleSaveSyllabus = async () => {
    if (!user) {
      setSaveMessage({ type: 'error', text: 'User not authenticated' });
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const payload = {
        title: syllabusData.courseTitle || 'Untitled Syllabus',
        templateType: 'syllabus',
        content: { ...syllabusData, customSections },
        userId: user.id,
        fontFamily: fontFamily,
        fontSize: fontSize
      };

      const response = await fetch(`${API_BASE_URL}/api/templates/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save syllabus');
      }

      setSaveMessage({ type: 'success', text: 'Syllabus saved successfully!' });
      console.log('Syllabus saved:', data);

      // Clear message after 3 seconds
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error: any) {
      console.error('Save error:', error);
      setSaveMessage({ type: 'error', text: error.message || 'Failed to save syllabus' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const textbooks = syllabusData.learningResources.filter((r) => r.type === "textbook");
  const referenceBooks = syllabusData.learningResources.filter((r) => r.type === "reference");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center" style={{ gap: '10px' }}>
            <button
              onClick={() => navigate("/dashboard")}
              className="p-2 hover:bg-slate-100 rounded-lg transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => navigate("/templates")}
              className="p-2 hover:bg-slate-100 rounded-lg transition"
            >
              Templates
            </button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <FileText className="h-6 w-6" />
                Syllabus Editor
              </h1>
              <p className="text-sm text-slate-500">Create and edit academic syllabus</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              className="gap-2"
            >
              {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showPreview ? "Hide" : "Show"} Preview
            </Button>
            <Button
              size="sm"
              variant="default"
              onClick={handleSaveSyllabus}
              disabled={isSaving}
              className="gap-2 bg-green-600 hover:bg-green-700"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : '💾'}
              Save Syllabus
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportPDF}
              disabled={isSaving}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              {isSaving ? "Exporting..." : "PDF"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportWord}
              disabled={isSaving}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              {isSaving ? "Exporting..." : "Word"}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className={`grid gap-8 ${showPreview ? "grid-cols-2" : "grid-cols-1"}`}>
          {/* Form Section */}
          <div className="space-y-8">
            {/* Save Status Message */}
            {saveMessage && (
              <div className={`rounded-lg p-4 flex items-center gap-2 ${
                saveMessage.type === 'success' 
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}>
                {saveMessage.type === 'success' ? '✅' : '❌'} {saveMessage.text}
              </div>
            )}

            {/* Font Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Font Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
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
                  <div>
                    <Label htmlFor="fontSize">Font Size: <span className="font-bold text-primary">{fontSize}pt</span></Label>
                    <select
                      id="fontSize"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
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

            {/* Course Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Course Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="courseCode">Course Code</Label>
                    <Input
                      id="courseCode"
                      placeholder="e.g., CS101"
                      value={syllabusData.courseCode}
                      onChange={(e) => updateCourseInfo("courseCode", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="courseTitle">Course Title</Label>
                    <Input
                      id="courseTitle"
                      placeholder="e.g., Introduction to Computer Science"
                      value={syllabusData.courseTitle}
                      onChange={(e) => updateCourseInfo("courseTitle", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="semester">Semester</Label>
                    <Input
                      id="semester"
                      placeholder="e.g., 1"
                      value={syllabusData.semester}
                      onChange={(e) => updateCourseInfo("semester", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      placeholder="e.g., Core"
                      value={syllabusData.category}
                      onChange={(e) => updateCourseInfo("category", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="courseType">Course Type</Label>
                    <Input
                      id="courseType"
                      placeholder="e.g., Theory"
                      value={syllabusData.courseType}
                      onChange={(e) => updateCourseInfo("courseType", e.target.value)}
                    />
                  </div>
                </div>

                {/* Periods Per Week */}
                <div>
                  <Label>Periods Per Week</Label>
                  <div className="grid grid-cols-5 gap-2 mt-2">
                    {["L", "T", "P", "S", "C"].map((label) => (
                      <div key={label}>
                        <Label className="text-xs text-slate-500 mb-1 block">
                          {label === "L" && "Lecture"}
                          {label === "T" && "Tutorial"}
                          {label === "P" && "Practical"}
                          {label === "S" && "Self-Study"}
                          {label === "C" && "Credit"}
                        </Label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={syllabusData.periodsPerWeek[label as keyof typeof syllabusData.periodsPerWeek]}
                          onChange={(e) => updatePeriodsPerWeek(label as keyof typeof syllabusData.periodsPerWeek, e.target.value)}
                          className="text-center"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="prerequisites">Prerequisites</Label>
                  <Textarea
                    id="prerequisites"
                    placeholder="List any prerequisites"
                    value={syllabusData.prerequisites}
                    onChange={(e) => updateCourseInfo("prerequisites", e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Course Objectives */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Course Objectives</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Describe the main objectives of this course"
                  value={syllabusData.courseObjectives}
                  onChange={(e) => updateCourseInfo("courseObjectives", e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Course Outcomes */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Course Outcomes</CardTitle>
                <Button size="sm" variant="outline" onClick={addOutcome} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {syllabusData.outcomes.map((outcome) => (
                  <div key={outcome.id} className="flex gap-2">
                    <div className="flex-1">
                      <Label className="text-xs text-slate-500">CO {syllabusData.outcomes.indexOf(outcome) + 1}</Label>
                      <Textarea
                        placeholder={`Course Outcome ${syllabusData.outcomes.indexOf(outcome) + 1}`}
                        value={outcome.description}
                        onChange={(e) => updateOutcome(outcome.id, e.target.value)}
                        rows={2}
                        className="mt-1"
                      />
                    </div>
                    {syllabusData.outcomes.length > 2 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeOutcome(outcome.id)}
                        className="mt-7"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Modules */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Modules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {syllabusData.modules.map((module) => (
                  <div key={module.id} className="border rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`module-title-${module.id}`} className="text-sm">
                          Title
                        </Label>
                        <Input
                          id={`module-title-${module.id}`}
                          value={module.title}
                          onChange={(e) => updateModule(module.id, "title", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor={`module-hours-${module.id}`} className="text-sm">
                          Hours
                        </Label>
                        <Input
                          id={`module-hours-${module.id}`}
                          type="number"
                          value={module.hours}
                          onChange={(e) => updateModule(module.id, "hours", e.target.value)}
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor={`module-desc-${module.id}`} className="text-sm">
                        Description
                      </Label>
                      <Textarea
                        id={`module-desc-${module.id}`}
                        value={module.description}
                        onChange={(e) => updateModule(module.id, "description", e.target.value)}
                        placeholder="Module content and topics"
                        rows={3}
                        className="mt-1"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Guided Self Study Topics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Guided Self Study Topics</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="List guided self study topics"
                  value={syllabusData.guidedSelfStudyTopics}
                  onChange={(e) => updateCourseInfo("guidedSelfStudyTopics", e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Learning Resources */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Learning Resources</CardTitle>
                <Button size="sm" variant="outline" onClick={addLearningResource} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {syllabusData.learningResources.map((resource) => (
                  <div key={resource.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-end gap-4">
                      <div className="flex-1">
                        <Label htmlFor={`resource-type-${resource.id}`} className="text-sm">
                          Type
                        </Label>
                        <Select
                          value={resource.type}
                          onValueChange={(value: string) => updateLearningResource(resource.id, "type", value as "textbook" | "reference")}
                        >
                          <SelectTrigger id={`resource-type-${resource.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="textbook">Textbook</SelectItem>
                            <SelectItem value="reference">Reference</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {syllabusData.learningResources.length > 2 && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => removeLearningResource(resource.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor={`resource-title-${resource.id}`} className="text-sm">
                          Title
                        </Label>
                        <Input
                          id={`resource-title-${resource.id}`}
                          value={resource.title}
                          onChange={(e) => updateLearningResource(resource.id, "title", e.target.value)}
                          placeholder="Book title"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`resource-author-${resource.id}`} className="text-sm">
                          Author
                        </Label>
                        <Input
                          id={`resource-author-${resource.id}`}
                          value={resource.author}
                          onChange={(e) => updateLearningResource(resource.id, "author", e.target.value)}
                          placeholder="Author name"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Total Hours */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Total Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  type="number"
                  placeholder="Total course hours"
                  value={syllabusData.totalHours}
                  onChange={(e) => updateCourseInfo("totalHours", e.target.value)}
                />
              </CardContent>
            </Card>

            {/* Custom sections UI */}
            <div className="space-y-4">
              <Button size="sm" variant="outline" onClick={() => setCustomSections(prev => [...prev, { title: '', content: '' }])} className="flex items-center gap-1">
                <Plus className="h-4 w-4" />
                Add Custom Section
              </Button>
              {customSections.map((sec, idx) => (
                <div key={idx} className="border border-gray-300 p-4 rounded-md mb-4">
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
          </div>

          {/* Preview Section */}
          {showPreview && (
            <div className="sticky top-28 max-h-[calc(100vh-120px)] overflow-y-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Live Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* University-style Syllabus Preview */}
                  <div className="bg-background border-2 border-slate-800 p-6 text-sm space-y-4">
                    {/* Header */}
                    <div className="text-center border-b-2 border-slate-800 pb-4">
                      <h1 className="text-lg font-bold">SYLLABUS</h1>
                      <p className="text-xs text-slate-600">Academic Course Syllabus</p>
                    </div>

                    {/* Course Details Table */}
                    <table className="w-full border-collapse text-xs">
                      <tbody>
                        <tr className="border border-slate-400">
                          <td className="border border-slate-400 bg-slate-100 font-bold p-2 w-1/4">Course Code</td>
                          <td className="border border-slate-400 p-2">{syllabusData.courseCode || "—"}</td>
                          <td className="border border-slate-400 bg-slate-100 font-bold p-2 w-1/4">Semester</td>
                          <td className="border border-slate-400 p-2">{syllabusData.semester || "—"}</td>
                        </tr>
                        <tr className="border border-slate-400">
                          <td className="border border-slate-400 bg-slate-100 font-bold p-2">Course Title</td>
                          <td colSpan={3} className="border border-slate-400 p-2">{syllabusData.courseTitle || "—"}</td>
                        </tr>
                        <tr className="border border-slate-400">
                          <td className="border border-slate-400 bg-slate-100 font-bold p-2">Category</td>
                          <td className="border border-slate-400 p-2">{syllabusData.category || "—"}</td>
                          <td className="border border-slate-400 bg-slate-100 font-bold p-2">Course Type</td>
                          <td className="border border-slate-400 p-2">{syllabusData.courseType || "—"}</td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Periods Table */}
                    {(syllabusData.periodsPerWeek.L || syllabusData.periodsPerWeek.T || syllabusData.periodsPerWeek.P) && (
                      <div className="mt-4">
                        <p className="font-bold text-xs mb-2">Periods Per Week</p>
                        <table className="w-full border-collapse">
                          <thead>
                            <tr >
                              <td className="border border-slate-400 bg-slate-100 font-bold p-2 text-xs">L</td>
                              <td className="border border-slate-400 bg-slate-100 font-bold p-2 text-xs">T</td>
                              <td className="border border-slate-400 bg-slate-100 font-bold p-2 text-xs">P</td>
                              <td className="border border-slate-400 bg-slate-100 font-bold p-2 text-xs">S</td>
                              <td className="border border-slate-400 bg-slate-100 font-bold p-2 text-xs">C</td>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="border border-slate-400 p-2 text-center">{syllabusData.periodsPerWeek.L || "—"}</td>
                              <td className="border border-slate-400 p-2 text-center">{syllabusData.periodsPerWeek.T || "—"}</td>
                              <td className="border border-slate-400 p-2 text-center">{syllabusData.periodsPerWeek.P || "—"}</td>
                              <td className="border border-slate-400 p-2 text-center">{syllabusData.periodsPerWeek.S || "—"}</td>
                              <td className="border border-slate-400 p-2 text-center">{syllabusData.periodsPerWeek.C || "—"}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Prerequisites */}
                    {syllabusData.prerequisites && (
                      <div className="border border-slate-400 p-2">
                        <p className="font-bold text-xs">Prerequisites</p>
                        <p className="text-xs mt-1">{syllabusData.prerequisites}</p>
                      </div>
                    )}

                    {/* Course Objectives */}
                    {syllabusData.courseObjectives && (
                      <div className="border border-slate-400 p-2">
                        <p className="font-bold text-xs">Course Objectives</p>
                        <p className="text-xs mt-1 whitespace-pre-wrap">{syllabusData.courseObjectives}</p>
                      </div>
                    )}

                    {/* Course Outcomes */}
                    {syllabusData.outcomes.some((o) => o.description) && (
                      <div className="border border-slate-400 p-2">
                        <p className="font-bold text-xs mb-2">Course Outcomes</p>
                        <ul className="text-xs space-y-1 ml-4">
                          {syllabusData.outcomes.map((outcome) => (
                            outcome.description && (
                              <li key={outcome.id} className="list-disc">
                                {outcome.description}
                              </li>
                            )
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Modules */}
                    {syllabusData.modules.some((m) => m.title || m.description) && (
                      <div className="mt-4">
                        <p className="font-bold text-xs mb-2">Course Content</p>
                        {/* basic 3‑column table: Module Name | Topics | Hours */}
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableCell>Module Name</TableCell>
                              <TableCell>Topics</TableCell>
                              <TableCell>Hours</TableCell>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {syllabusData.modules.map((module) => (
                              <TableRow key={module.id}>
                                <TableCell>{module.title || "—"}</TableCell>
                                <TableCell>{module.description || "—"}</TableCell>
                                <TableCell>{module.hours || "—"}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}

                    {/* Learning Resources */}
                    {syllabusData.learningResources.some((r) => r.title) && (
                      <div className="mt-4">
                        <p className="font-bold text-xs mb-2">Learning Resources</p>
                        {textbooks.length > 0 && (
                          <div className="mb-3">
                            <p className="font-semibold text-xs mb-1">Textbooks</p>
                            <ul className="text-xs space-y-1 ml-4">
                              {textbooks.map((book) => (
                                book.title && (
                                  <li key={book.id} className="list-disc">
                                    {book.title} {book.author && `- ${book.author}`}
                                  </li>
                                )
                              ))}
                            </ul>
                          </div>
                        )}
                        {referenceBooks.length > 0 && (
                          <div>
                            <p className="font-semibold text-xs mb-1">Reference Books</p>
                            <ul className="text-xs space-y-1 ml-4">
                              {referenceBooks.map((book) => (
                                book.title && (
                                  <li key={book.id} className="list-disc">
                                    {book.title} {book.author && `- ${book.author}`}
                                  </li>
                                )
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Total Hours */}
                    {syllabusData.totalHours && (
                      <div className="border border-slate-400 p-2 font-bold text-xs">
                        Total Course Hours: {syllabusData.totalHours}
                      </div>
                    )}

                    {/* Custom sections preview */}
                    {customSections.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {customSections.map((sec, idx) => (
                          <div key={idx}>
                            <p className="font-bold text-xs">{sec.title}</p>
                            <p className="text-xs whitespace-pre-wrap">{sec.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
