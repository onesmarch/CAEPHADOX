import { FileText, FileSpreadsheet, FileImage, File, Download } from "lucide-react";
import StarRating from "./StarRating";
import ShareButton from "./ShareButton";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

interface DocumentCardProps {
  id: string;
  name: string;
  fileType: string;
  filePath: string;
  uploadDate: string;
  categoryName?: string;
  averageRating: number;
  totalRatings: number;
  downloadCount?: number;
}

const getFileIcon = (type: string) => {
  if (type.includes("pdf")) return <FileText className="h-8 w-8 text-destructive" />;
  if (type.includes("sheet") || type.includes("excel") || type.includes("csv"))
    return <FileSpreadsheet className="h-8 w-8 text-secondary" />;
  if (type.includes("image")) return <FileImage className="h-8 w-8 text-primary" />;
  return <File className="h-8 w-8 text-muted-foreground" />;
};

const getFileExtension = (type: string) => {
  if (type.includes("pdf")) return "PDF";
  if (type.includes("word") || type.includes("doc")) return "DOC";
  if (type.includes("sheet") || type.includes("excel")) return "XLS";
  if (type.includes("image/png")) return "PNG";
  if (type.includes("image/jpeg") || type.includes("image/jpg")) return "JPG";
  if (type.includes("csv")) return "CSV";
  if (type.includes("presentation") || type.includes("ppt")) return "PPT";
  return type.split("/").pop()?.toUpperCase() || "FILE";
};

const DocumentCard = ({
  id,
  name,
  fileType,
  filePath,
  uploadDate,
  categoryName,
  averageRating,
  totalRatings,
  downloadCount = 0,
}: DocumentCardProps) => {
  const [isRating, setIsRating] = useState(false);
  const queryClient = useQueryClient();

  const handleRate = async (rating: number) => {
    if (isRating) return;
    setIsRating(true);
    await supabase.from("ratings").insert({ document_id: id, rating });
    queryClient.invalidateQueries({ queryKey: ["ratings"] });
    setIsRating(false);
  };

  const handleDownload = async () => {
    const { data } = supabase.storage.from("documents").getPublicUrl(filePath);
    window.open(data.publicUrl, "_blank");
    await supabase
      .from("documents")
      .update({ download_count: downloadCount + 1 })
      .eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["documents"] });
  };

  return (
    <div className="group rounded-lg border bg-card p-5 shadow-card transition-all hover:shadow-card-hover animate-fade-in">
      <div className="flex items-start justify-between mb-3">
        <div className="rounded-lg bg-muted p-3">{getFileIcon(fileType)}</div>
        <div className="flex items-center gap-1.5">
          <ShareButton docName={name} filePath={filePath} />
          <span className="text-xs font-semibold tracking-wider text-muted-foreground bg-muted px-2 py-1 rounded-md">
            {getFileExtension(fileType)}
          </span>
        </div>
      </div>

      <h3 className="font-display font-semibold text-card-foreground mb-1 line-clamp-2 leading-snug">
        {name}
      </h3>

      {categoryName && (
        <span className="inline-block text-xs font-medium text-secondary bg-secondary/10 px-2 py-0.5 rounded-full mb-2">
          {categoryName}
        </span>
      )}

      <p className="text-xs text-muted-foreground mb-3">
        {new Date(uploadDate).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StarRating rating={Math.round(averageRating)} onRate={handleRate} interactive />
          <span className="text-xs text-muted-foreground">({totalRatings})</span>
        </div>
        <button
          onClick={handleDownload}
          className="rounded-md bg-primary/10 p-2 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default DocumentCard;
