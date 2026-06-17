/**
 * Resume Editor
 * Specialized editor for Resume template with structured fields
 * No mixing with other template types - PUBLIC ACCESS (NO AUTHENTICATION)
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Input } from '@/react-app/components/ui/input';
import { Textarea } from '@/react-app/components/ui/textarea';
import { Label } from '@/react-app/components/ui/label';
import { ArrowLeft, Plus, Trash2, Download, Loader2, X } from 'lucide-react';
import { exportResumePDF, exportResumeWord } from '@/react-app/lib/resumeExport';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface Education {
  degree: string;
  institution: string;
  year: string;
}

interface Experience {
  company: string;
  role: string;
  duration: string;
}

interface CustomSection {
  title: string;
  content: string;
}

interface ResumeData {
  // Basic Info
  fullName: string;
  email: string;
  phone: string;
  address: string;
  objective: string;

  // Arrays
  education: Education[];
  experience: Experience[];
  skills: string[];
  hobbies: string[];
  customSections: CustomSection[];

  // Formatting
  fontFamily: string;
  fontSize: number;
  margin: number;
}

const INITIAL_RESUME_DATA: ResumeData = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  objective: '',
  education: [{ degree: '', institution: '', year: '' }],
  experience: [{ company: '', role: '', duration: '' }],
  skills: [''],
  hobbies: [''],
  customSections: [],
  fontFamily: 'Times New Roman',
  fontSize: 12,
  margin: 1,
};

export default function ResumeEditor() {
  const navigate = useNavigate();
  const { resumeId, id } = useParams<{ resumeId?: string; id?: string }>();
  const resolvedResumeId = resumeId || id;

  const [resumeData, setResumeData] = useState<ResumeData>(INITIAL_RESUME_DATA);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(!!resolvedResumeId);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (resolvedResumeId) {
      loadResume(resolvedResumeId);
    }
  }, [resolvedResumeId]);

  const loadResume = async (targetId: string) => {
    setIsLoading(true);
    setError(null);

    try {
      let payload: any = null;

      const unifiedRes = await fetch(`${API_BASE_URL}/api/documents/${targetId}`);
      if (unifiedRes.ok) {
        const unifiedData = await unifiedRes.json();
        payload = unifiedData?.document?.data || null;
      }

      if (!payload) {
        const resumeRes = await fetch(`${API_BASE_URL}/api/resumes/${targetId}`);
        if (!resumeRes.ok) {
          throw new Error(`Failed to load resume (status ${resumeRes.status})`);
        }
        const resumeDataResponse = await resumeRes.json();
        payload = resumeDataResponse?.resume || resumeDataResponse;
      }

      if (payload) {
        setResumeData({
          fullName: payload.fullName || '',
          email: payload.email || '',
          phone: payload.phone || '',
          address: payload.address || '',
          objective: payload.objective || '',
          education: Array.isArray(payload.education) && payload.education.length ? payload.education : [{ degree: '', institution: '', year: '' }],
          experience: Array.isArray(payload.experience) && payload.experience.length ? payload.experience : [{ company: '', role: '', duration: '' }],
          skills: Array.isArray(payload.skills) && payload.skills.length ? payload.skills : [''],
          hobbies: Array.isArray(payload.hobbies) && payload.hobbies.length ? payload.hobbies : [''],
          customSections: Array.isArray(payload.customSections) ? payload.customSections : [],
          fontFamily: payload.fontFamily || 'Times New Roman',
          fontSize: payload.fontSize || 12,
          margin: payload.margin || 1,
        });
        setDocumentId(targetId);
      }
    } catch (err) {
      console.error('Error loading resume:', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to load resume'}`);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update basic info fields
   */
  const handleBasicInfoChange = (field: keyof Omit<ResumeData, 'education' | 'experience' | 'skills' | 'hobbies' | 'fontFamily' | 'fontSize' | 'margin'>, value: string) => {
    setResumeData(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Update formatting fields
   */
  const handleFormatChange = (field: 'fontFamily' | 'fontSize' | 'margin', value: any) => {
    setResumeData(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Update education entry
   */
  const handleEducationChange = (index: number, field: keyof Education, value: string) => {
    setResumeData(prev => {
      const newEdu = [...prev.education];
      newEdu[index] = { ...newEdu[index], [field]: value };
      return { ...prev, education: newEdu };
    });
  };

  /**
   * Add new education entry
   */
  const addEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, { degree: '', institution: '', year: '' }]
    }));
  };

  /**
   * Remove education entry
   */
  const removeEducation = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  /**
   * Update experience entry
   */
  const handleExperienceChange = (index: number, field: keyof Experience, value: string) => {
    setResumeData(prev => {
      const newExp = [...prev.experience];
      newExp[index] = { ...newExp[index], [field]: value };
      return { ...prev, experience: newExp };
    });
  };

  /**
   * Add new experience entry
   */
  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, { company: '', role: '', duration: '' }]
    }));
  };

  /**
   * Remove experience entry
   */
  const removeExperience = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  /**
   * Update skill entry
   */
  const handleSkillChange = (index: number, value: string) => {
    setResumeData(prev => {
      const newSkills = [...prev.skills];
      newSkills[index] = value;
      return { ...prev, skills: newSkills };
    });
  };

  /**
   * Add new skill entry
   */
  const addSkill = () => {
    setResumeData(prev => ({
      ...prev,
      skills: [...prev.skills, '']
    }));
  };

  /**
   * Remove skill entry
   */
  const removeSkill = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  /**
   * Update hobby entry
   */
  const handleHobbyChange = (index: number, value: string) => {
    setResumeData(prev => {
      const newHobbies = [...prev.hobbies];
      newHobbies[index] = value;
      return { ...prev, hobbies: newHobbies };
    });
  };

  /**
   * Add new hobby entry
   */
  const addHobby = () => {
    setResumeData(prev => ({
      ...prev,
      hobbies: [...prev.hobbies, '']
    }));
  };

  /**
   * Remove hobby entry
   */
  const removeHobby = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      hobbies: prev.hobbies.filter((_, i) => i !== index)
    }));
  };

  /**
   * Update custom section
   */
  const handleCustomSectionChange = (index: number, field: keyof CustomSection, value: string) => {
    setResumeData(prev => {
      const newSections = [...prev.customSections];
      newSections[index] = { ...newSections[index], [field]: value };
      return { ...prev, customSections: newSections };
    });
  };

  /**
   * Add new custom section
   */
  const addCustomSection = () => {
    setResumeData(prev => ({
      ...prev,
      customSections: [...prev.customSections, { title: '', content: '' }]
    }));
  };

  /**
   * Remove custom section
   */
  const removeCustomSection = (index: number) => {
    setResumeData(prev => ({
      ...prev,
      customSections: prev.customSections.filter((_, i) => i !== index)
    }));
  };

  /**
   * Save resume to database (public endpoint, no auth required)
   */
  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const payload = {
        fullName: resumeData.fullName,
        email: resumeData.email,
        phone: resumeData.phone,
        address: resumeData.address,
        objective: resumeData.objective,
        education: resumeData.education,
        experience: resumeData.experience,
        skills: resumeData.skills,
        hobbies: resumeData.hobbies,
        customSections: resumeData.customSections,
        fontFamily: resumeData.fontFamily,
        fontSize: resumeData.fontSize,
        margin: resumeData.margin
      };

      const response = await fetch(`${API_BASE_URL}/api/resumes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to save resume (status ${response.status})`);
      }

      const result = await response.json();
      const savedId = result._id || (result.resume && result.resume._id);
      setDocumentId(savedId);
      setSuccessMessage(`✅ Resume saved successfully! ID: ${savedId}`);
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      console.error('Error saving resume:', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to save resume'}`);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Export resume as PDF (local export, no server needed)
   */
  const handleExportPDF = () => {
    setIsExporting(true);
    setError(null);

    try {
      exportResumePDF(resumeData);
      setSuccessMessage('✅ PDF exported successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Error exporting PDF:', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to export PDF'}`);
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Export resume as Word document (local export, no server needed)
   */
  const handleExportWord = async () => {
    setIsExporting(true);
    setError(null);

    try {
      await exportResumeWord(resumeData);
      setSuccessMessage('✅ Word document exported successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Error exporting Word:', err);
      setError(`❌ ${err instanceof Error ? err.message : 'Failed to export Word document'}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center" style={{ gap: '10px' }}>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </button>
            <button
              onClick={() => navigate('/templates')}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Templates
            </button>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={isSaving || isExporting || isLoading}
              className="flex items-center gap-2"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Resume
            </Button>
            <Button
              onClick={handleExportPDF}
              disabled={isSaving || isExporting || isLoading}
              variant="secondary"
              className="flex items-center gap-2"
            >
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
            <Button
              onClick={handleExportWord}
              disabled={isSaving || isExporting || isLoading}
              variant="secondary"
              className="flex items-center gap-2"
            >
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              <Download className="h-4 w-4" />
              Export Word
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Resume Editor</h1>
          <p className="text-muted-foreground mt-2">
            Create your professional resume with structured fields
          </p>
        </div>

        {/* Messages */}
        {error && (
          <Card className="mb-6 border-red-500 bg-red-50">
            <CardContent className="pt-6 text-red-700">
              {error}
            </CardContent>
          </Card>
        )}

        {successMessage && (
          <Card className="mb-6 border-green-500 bg-green-50">
            <CardContent className="pt-6 text-green-700">
              {successMessage}
            </CardContent>
          </Card>
        )}

        {/* Form */}
        <div className="space-y-6">
          {/* Formatting Section */}
          <Card>
            <CardHeader>
              <CardTitle>Formatting</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Font Family</Label>
                  <select
                    className="mt-1 block w-full rounded border px-2 py-1"
                    value={resumeData.fontFamily}
                    onChange={(e) => handleFormatChange('fontFamily', e.target.value)}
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
                    value={resumeData.fontSize}
                    onChange={(e) => handleFormatChange('fontSize', parseInt(e.target.value || '12', 10))}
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
                    value={resumeData.margin}
                    onChange={(e) => handleFormatChange('margin', parseFloat(e.target.value || '1'))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={resumeData.fullName}
                  onChange={(e) => handleBasicInfoChange('fullName', e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={resumeData.email}
                    onChange={(e) => handleBasicInfoChange('email', e.target.value)}
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    value={resumeData.phone}
                    onChange={(e) => handleBasicInfoChange('phone', e.target.value)}
                    placeholder="+91 555 123 4567"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={resumeData.address}
                  onChange={(e) => handleBasicInfoChange('address', e.target.value)}
                  placeholder="123 Main St, City, State 12345"
                />
              </div>
              <div>
                <Label htmlFor="objective">Career Objective</Label>
                <Textarea
                  id="objective"
                  value={resumeData.objective}
                  onChange={(e) => handleBasicInfoChange('objective', e.target.value)}
                  placeholder="Describe your career goals and objectives..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Education */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Education</CardTitle>
              <Button
                onClick={addEducation}
                size="sm"
                variant="outline"
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Education
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resumeData.education.map((edu, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">Education {index + 1}</h4>
                    <button
                      onClick={() => removeEducation(index)}
                      className="text-red-600 hover:text-red-800 p-1"
                      title="Delete education"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div>
                    <Label>Degree</Label>
                    <Input
                      value={edu.degree}
                      onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                      placeholder="B.S. in Computer Science"
                    />
                  </div>
                  <div>
                    <Label>Institution</Label>
                    <Input
                      value={edu.institution}
                      onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                      placeholder="University Name"
                    />
                  </div>
                  <div>
                    <Label>Year</Label>
                    <Input
                      value={edu.year}
                      onChange={(e) => handleEducationChange(index, 'year', e.target.value)}
                      placeholder="2020"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Experience */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Experience</CardTitle>
              <Button
                onClick={addExperience}
                size="sm"
                variant="outline"
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Experience
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resumeData.experience.map((exp, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">Experience {index + 1}</h4>
                    <button
                      onClick={() => removeExperience(index)}
                      className="text-red-600 hover:text-red-800 p-1"
                      title="Delete experience"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div>
                    <Label>Company</Label>
                    <Input
                      value={exp.company}
                      onChange={(e) => handleExperienceChange(index, 'company', e.target.value)}
                      placeholder="Company Name"
                    />
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={exp.role}
                      onChange={(e) => handleExperienceChange(index, 'role', e.target.value)}
                      placeholder="Job Title"
                    />
                  </div>
                  <div>
                    <Label>Duration</Label>
                    <Input
                      value={exp.duration}
                      onChange={(e) => handleExperienceChange(index, 'duration', e.target.value)}
                      placeholder="Jan 2020 - Dec 2022"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Skills */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Skills</CardTitle>
              <Button
                onClick={addSkill}
                size="sm"
                variant="outline"
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {resumeData.skills.map((skill, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label className="text-xs">Skill {index + 1}</Label>
                    <Input
                      value={skill}
                      onChange={(e) => handleSkillChange(index, e.target.value)}
                      placeholder="e.g., JavaScript, React, Node.js"
                    />
                  </div>
                  <button
                    onClick={() => removeSkill(index)}
                    className="text-red-600 hover:text-red-800 p-2"
                    title="Delete skill"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Hobbies */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Hobbies</CardTitle>
              <Button
                onClick={addHobby}
                size="sm"
                variant="outline"
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Hobby
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {resumeData.hobbies.map((hobby, index) => (
                <div key={index} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <Label className="text-xs">Hobby {index + 1}</Label>
                    <Input
                      value={hobby}
                      onChange={(e) => handleHobbyChange(index, e.target.value)}
                      placeholder="e.g., Photography, Reading, Hiking"
                    />
                  </div>
                  <button
                    onClick={() => removeHobby(index)}
                    className="text-red-600 hover:text-red-800 p-2"
                    title="Delete hobby"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Custom Sections */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Custom Sections</CardTitle>
              <Button
                onClick={addCustomSection}
                size="sm"
                variant="outline"
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Custom Section
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resumeData.customSections.length === 0 ? (
                <p className="text-muted-foreground text-sm">No custom sections added yet. Click "Add Custom Section" to create one.</p>
              ) : (
                resumeData.customSections.map((section, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3 bg-background">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-sm">Custom Section {index + 1}</h4>
                      <button
                        onClick={() => removeCustomSection(index)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Delete custom section"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div>
                      <Label>Section Title</Label>
                      <Input
                        value={section.title}
                        onChange={(e) => handleCustomSectionChange(index, 'title', e.target.value)}
                        placeholder="e.g., Certifications, Languages, Awards"
                      />
                    </div>
                    <div>
                      <Label>Section Content</Label>
                      <Textarea
                        value={section.content}
                        onChange={(e) => handleCustomSectionChange(index, 'content', e.target.value)}
                        placeholder="Enter your content here..."
                        rows={4}
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Document Info */}
          {documentId && (
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-900">Document Saved</CardTitle>
              </CardHeader>
              <CardContent className="text-blue-800">
                <p>Document ID: <code className="bg-blue-100 px-2 py-1 rounded">{documentId}</code></p>
                <p className="mt-2 text-sm">You can now export to PDF/Word document anytime.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
