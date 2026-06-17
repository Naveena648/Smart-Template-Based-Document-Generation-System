import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { Button } from "@/react-app/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/react-app/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/react-app/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/react-app/components/ui/dropdown-menu";
import {
  FileText,
  Plus,
  Loader2,
  LogOut,
  FolderOpen,
  Clock,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Available templates with their configuration
const AVAILABLE_TEMPLATES = [
  {
    id: "resume",
    name: "Resume",
    description: "Professional resume template for job applications",
    color: "from-blue-500 to-cyan-500",
    icon: FileText,
  },
  {
    id: "invoice",
    name: "Invoice",
    description: "Professional invoice for billing clients",
    color: "from-green-500 to-emerald-500",
    icon: FileText,
  },
  {
    id: "offer-letter",
    name: "Offer Letter",
    description: "Employment offer letter template",
    color: "from-purple-500 to-pink-500",
    icon: FileText,
  },
  {
    id: "report",
    name: "Report",
    description: "Professional business or academic report",
    color: "from-orange-500 to-amber-500",
    icon: FileText,
  },
  {
    id: "certificate",
    name: "Certificate",
    description: "Award or achievement certificate",
    color: "from-rose-500 to-red-500",
    icon: FileText,
  },
  {
    id: "syllabus",
    name: "Syllabus",
    description: "Academic course syllabus template",
    color: "from-indigo-500 to-violet-500",
    icon: FileText,
  },
];

/**
 * Dashboard Page
 * Shows authenticated user's template dashboard with:
 * - New Document section
 * - My Documents section
 * - Recent documents
 * - Available templates (Resume, Invoice, Offer Letter, Report, Certificate, Syllabus)
 */
export default function DashboardPage() {
  const { user, isPending, logout } = useAuth();
  const navigate = useNavigate();
  
  // State for saved documents
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [docsError, setDocsError] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !user) {
      navigate("/login");
    }
  }, [user, isPending, navigate]);

  // Fetch all documents on dashboard load
  useEffect(() => {
    if (user) {
      fetchDocuments();
    }
  }, [user]);

  /**
   * Fetch all saved documents from unified public API
   */
  const fetchDocuments = async () => {
    try {
      setIsLoadingDocs(true);
      setDocsError(null);

      const response = await fetch(`${API_BASE_URL}/api/documents`);
      if (!response.ok) {
        throw new Error(`Failed to fetch documents (status ${response.status})`);
      }

      const payload = await response.json();
      if (payload?.success && Array.isArray(payload.documents)) {
        setDocuments(payload.documents);
      } else {
        setDocuments([]);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocsError(error instanceof Error ? error.message : 'Failed to load documents');
    } finally {
      setIsLoadingDocs(false);
    }
  };

  /**
   * Handle logout
   * Clears auth state and redirects to home
   */
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      navigate("/");
    }
  };

  /**
   * Navigate to template editor
   * Routes to appropriate editor based on template type
   * @param templateId - The template to create/edit
   */
  const handleCreateFromTemplate = (templateId: string) => {
    // Route to dedicated Resume Editor for resume template
    if (templateId === "resume") {
      navigate("/templates/resume/edit");
    } 
    // Route to Syllabus Editor for syllabus template
    else if (templateId === "syllabus") {
      navigate("/templates/syllabus/edit");
    } 
    // Route to Dynamic Template Editor for other templates
    else {
      navigate(`/templates/${templateId}/edit`, { state: { template: templateId } });
    }
  };

  /**
   * When the user clicks on one of their saved documents in the dashboard
   * we need to route them to the appropriate editor and include the ID
   * so that the editor knows to load an existing record.
   */
  const handleDocClick = (doc: any) => {
    if (!doc || !doc.templateType || !doc._id) return;

    // Template records from /api/templates/* use dynamic editor routing by template id.
    if (doc.templateType === 'template') {
      navigate(`/templates/${doc._id}/edit`);
      return;
    }

    navigate(`/templates/${doc.templateType}/edit/${doc._id}`);
  };

  const formatDate = (value: any) => {
    if (!value) return 'No date';
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? 'No date' : parsed.toLocaleDateString();
  };

  // show all files in recent list as requested.
  const recentDocs = documents.slice(0, 5);

  // Show loading state while checking authentication
  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  const userInitials = user.name
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase() || user.email[0].toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-purple-600">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight">DocuForge</span>
            </Link>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
                  <Avatar className="h-9 w-9">
                    <AvatarImage
                      src={user.picture || undefined}
                      alt={user.name || user.email}
                    />
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {/* User Info */}
                <div className="flex items-center gap-2 p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      src={user.picture || undefined}
                      alt={user.name || user.email}
                    />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-sm font-medium truncate">
                      {user.name || "User"}
                    </span>
                    <span className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </span>
                  </div>
                </div>

                <DropdownMenuSeparator />

                {/* Logout */}
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>

      {/* Content Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user.name?.split(" ")[0] || "User"}!
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Create professional documents using our ready-to-use templates
          </p>
        </div>

        {/* New Document Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Plus className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">New Document</h2>
          </div>
          <p className="text-muted-foreground mb-6">Start from a template</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {AVAILABLE_TEMPLATES.map((template) => {
              const IconComponent = template.icon;
              return (
                <div
                  key={template.id}
                  onClick={() => handleCreateFromTemplate(template.id)}
                  className="group text-left cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleCreateFromTemplate(template.id);
                    }
                  }}
                >
                  <Card className="h-full hover:shadow-lg hover:border-primary/50 transition-all duration-300 overflow-hidden">
                    {/* Template Header with Gradient */}
                    <div
                      className={`h-24 bg-gradient-to-br ${template.color} flex items-center justify-center group-hover:shadow-inner transition-all`}
                    >
                      <IconComponent className="w-12 h-12 text-white opacity-90 group-hover:opacity-100 transition-opacity" />
                    </div>

                    {/* Template Info */}
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between group-hover:text-primary transition-colors">
                        {template.name}
                        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </CardHeader>

                    {/* Template Footer */}
                    <CardContent>
                      <Button
                        className="w-full"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCreateFromTemplate(template.id);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Document
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>

        {/* My Documents Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <FolderOpen className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">My Documents</h2>
          </div>
          <p className="text-muted-foreground mb-6">View and edit your created documents</p>
          
          {isLoadingDocs ? (
            <Card className="text-center py-12">
              <CardContent>
                <Loader2 className="w-8 h-8 text-primary mx-auto mb-4 animate-spin" />
                <p className="text-muted-foreground">Loading your documents...</p>
              </CardContent>
            </Card>
          ) : docsError ? (
            <Card className="text-center py-12 border-red-200">
              <CardContent>
                <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-4" />
                <p className="text-red-600">{docsError}</p>
              </CardContent>
            </Card>
          ) : documents.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No documents yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Create your first document from a template above
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {documents.map((doc: any) => (
                <Card
                  key={doc._id}
                  className="hover:shadow-lg transition-shadow cursor-pointer group"
                >
                  <CardHeader>
                    <CardTitle className="group-hover:text-primary transition-colors text-lg">
                      {doc.title || 'Untitled Document'}
                    </CardTitle>
                    <CardDescription className="capitalize">
                      {doc.templateType || 'Unknown'} • {formatDate(doc.createdAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-sm text-muted-foreground">
                      <p><strong>Font:</strong> {doc.fontFamily || 'Times New Roman'} ({doc.fontSize || 12}pt)</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDocClick(doc);
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Documents Section */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Recent</h2>
          </div>
          <p className="text-muted-foreground mb-6">Continue editing your recent documents</p>
          {recentDocs.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No recent documents</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Your recently edited documents will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {recentDocs.map((doc: any) => (
                <Card
                  key={doc._id}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleDocClick(doc)}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">
                      {doc.title || 'Untitled Document'}
                    </CardTitle>
                    <CardDescription className="capitalize">
                      {doc.templateType || 'Unknown'} • {formatDate(doc.createdAt)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDocClick(doc);
                      }}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12 bg-background/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-muted-foreground">
              © 2024 DocuForge. All rights reserved.
            </p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
