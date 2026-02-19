import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare, Mail, User } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  suggestion: "Suggestion",
  document_request: "Document Request",
  category_request: "Category Request",
  general: "General",
};

const AdminFeedbackList = () => {
  const { data: feedback = [] } = useQuery({
    queryKey: ["feedback"],
    queryFn: async () => {
      const { data } = await supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  return (
    <div className="rounded-xl border bg-card p-6 mb-6 shadow-card">
      <h2 className="font-display font-bold text-lg text-card-foreground mb-4 flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-secondary" />
        User Feedback ({feedback.length})
      </h2>

      {feedback.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4 text-center">No feedback yet.</p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {feedback.map((fb: any) => (
            <div key={fb.id} className="rounded-lg border bg-background p-4 animate-fade-in">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold rounded-full bg-secondary/10 text-secondary px-2 py-0.5">
                  {TYPE_LABELS[fb.type] || fb.type}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(fb.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-foreground mb-2">{fb.message}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {fb.name && (
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3" /> {fb.name}
                  </span>
                )}
                {fb.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" /> {fb.email}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminFeedbackList;
