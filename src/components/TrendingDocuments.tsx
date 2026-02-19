import { FileText, TrendingUp, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface TrendingDoc {
  id: string;
  name: string;
  file_type: string;
  file_path: string;
  download_count: number;
  averageRating: number;
  totalRatings: number;
}

interface TrendingDocumentsProps {
  documents: TrendingDoc[];
}

const TrendingDocuments = ({ documents }: TrendingDocumentsProps) => {
  if (documents.length === 0) return null;

  const handleDownload = async (doc: TrendingDoc) => {
    const { data } = supabase.storage.from("documents").getPublicUrl(doc.file_path);
    window.open(data.publicUrl, "_blank");
    // Increment download count
    await supabase
      .from("documents")
      .update({ download_count: doc.download_count + 1 })
      .eq("id", doc.id);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-5 w-5 text-accent" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Trending Documents
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {documents.map((doc, i) => (
          <button
            key={doc.id}
            onClick={() => handleDownload(doc)}
            className="flex items-center gap-4 rounded-xl border bg-card p-4 text-left transition-all hover:shadow-card-hover hover:border-accent/30 group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-accent text-accent-foreground font-bold text-sm shrink-0">
              #{i + 1}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-sm text-card-foreground truncate group-hover:text-accent transition-colors">
                {doc.name}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Star className="h-3 w-3 fill-accent text-accent" />
                  {doc.averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {doc.download_count} downloads
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TrendingDocuments;
