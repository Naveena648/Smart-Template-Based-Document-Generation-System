import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/react-app/contexts/AuthContext";
import { FileText, Loader2 } from "lucide-react";

export default function AuthCallbackPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If user is already authenticated, redirect to dashboard
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-purple-600">
          <FileText className="h-7 w-7 text-white" />
        </div>
        <div className="flex items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-lg font-medium">Signing you in...</span>
        </div>
      </div>
    </div>
  );
}
