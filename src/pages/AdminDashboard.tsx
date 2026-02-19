import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import StarRating from "@/components/StarRating";
import AdminThemeSettings from "@/components/AdminThemeSettings";
import AdminFeedbackList from "@/components/AdminFeedbackList";
import {
  Upload, Trash2, Edit3, X, FolderPlus, LogOut, FileText, FolderOpen,
} from "lucide-react";
import { toast } from "sonner";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [editingDoc, setEditingDoc] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<string>("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) navigate("/admin");
    });
  }, [navigate]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("*").order("name");
      return data || [];
    },
  });

  const { data: documents = [] } = useQuery({
    queryKey: ["admin-documents"],
    queryFn: async () => {
      const { data } = await supabase
        .from("documents")
        .select("*, categories(name)")
        .order("upload_date", { ascending: false });
      return data || [];
    },
  });

  const { data: ratings = [] } = useQuery({
    queryKey: ["ratings"],
    queryFn: async () => {
      const { data } = await supabase.from("ratings").select("*");
      return data || [];
    },
  });

  const getRatingInfo = (docId: string) => {
    const docRatings = ratings.filter((r) => r.document_id === docId);
    const avg = docRatings.length
      ? docRatings.reduce((sum, r) => sum + r.rating, 0) / docRatings.length
      : 0;
    return { averageRating: avg, totalRatings: docRatings.length };
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);

    for (const file of Array.from(files)) {
      const filePath = `${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (uploadError) {
        toast.error(`Failed to upload ${file.name}`);
        continue;
      }

      const { error: insertError } = await supabase.from("documents").insert({
        name: file.name.replace(/\.[^/.]+$/, ""),
        file_path: filePath,
        file_type: file.type,
        file_size: file.size,
        category_id: uploadCategory || null,
      });

      if (insertError) {
        toast.error(`Failed to save metadata for ${file.name}`);
      } else {
        toast.success(`Uploaded ${file.name}`);
      }
    }

    queryClient.invalidateQueries({ queryKey: ["admin-documents"] });
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    setUploading(false);
    e.target.value = "";
  };

  const handleDelete = async (id: string, filePath: string) => {
    await supabase.storage.from("documents").remove([filePath]);
    await supabase.from("documents").delete().eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["admin-documents"] });
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    toast.success("Document deleted");
  };

  const handleRename = async (id: string) => {
    if (!editName.trim()) return;
    await supabase.from("documents").update({ name: editName }).eq("id", id);
    setEditingDoc(null);
    queryClient.invalidateQueries({ queryKey: ["admin-documents"] });
    queryClient.invalidateQueries({ queryKey: ["documents"] });
    toast.success("Document renamed");
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    const { error } = await supabase.from("categories").insert({ name: newCategoryName.trim() });
    if (error) {
      toast.error("Failed to create category");
    } else {
      toast.success("Category created");
      setNewCategoryName("");
      setShowCategoryForm(false);
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    await supabase.from("categories").delete().eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    toast.success("Category deleted");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              Manage documents, categories, themes, and view feedback
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive hover:text-destructive-foreground hover:border-destructive"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {/* Upload section */}
        <div className="rounded-xl border bg-card p-6 mb-6 shadow-card">
          <h2 className="font-display font-bold text-lg text-card-foreground mb-4 flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Upload Documents
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="rounded-lg border bg-background px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">No category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <label className="flex-1 flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 px-4 py-4 cursor-pointer transition-colors hover:bg-primary/10 hover:border-primary/50">
              <Upload className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">
                {uploading ? "Uploading..." : "Click to upload files"}
              </span>
              <input
                type="file"
                multiple
                accept="*/*"
                onChange={handleUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        {/* Theme & Branding */}
        <AdminThemeSettings />

        {/* Categories management */}
        <div className="rounded-xl border bg-card p-6 mb-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-card-foreground flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-secondary" />
              Categories
            </h2>
            <button
              onClick={() => setShowCategoryForm(!showCategoryForm)}
              className="flex items-center gap-1.5 rounded-lg gradient-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              New
            </button>
          </div>

          {showCategoryForm && (
            <div className="flex gap-2 mb-4 animate-fade-in">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Category name"
                className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                onKeyDown={(e) => e.key === "Enter" && handleCreateCategory()}
              />
              <button
                onClick={handleCreateCategory}
                className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground"
              >
                Add
              </button>
              <button
                onClick={() => setShowCategoryForm(false)}
                className="rounded-lg border px-2 py-2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No categories yet.</p>
            ) : (
              categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5"
                >
                  <span className="text-sm font-medium text-foreground">{cat.name}</span>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* User Feedback */}
        <AdminFeedbackList />

        {/* Documents list */}
        <div className="rounded-xl border bg-card p-6 shadow-card">
          <h2 className="font-display font-bold text-lg text-card-foreground mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" />
            Documents ({documents.length})
          </h2>

          {documents.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No documents uploaded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => {
                const { averageRating, totalRatings } = getRatingInfo(doc.id);
                return (
                  <div
                    key={doc.id}
                    className="flex items-center gap-4 rounded-lg border bg-background p-4 animate-fade-in"
                  >
                    <div className="flex-1 min-w-0">
                      {editingDoc === doc.id ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="flex-1 rounded-md border bg-card px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                            onKeyDown={(e) => e.key === "Enter" && handleRename(doc.id)}
                            autoFocus
                          />
                          <button
                            onClick={() => handleRename(doc.id)}
                            className="text-xs font-medium text-secondary"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingDoc(null)}
                            className="text-xs text-muted-foreground"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="font-medium text-sm text-foreground truncate">
                            {doc.name}
                          </p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-muted-foreground">
                              {doc.file_type.split("/").pop()?.toUpperCase()}
                            </span>
                            {(doc as any).categories?.name && (
                              <span className="text-xs text-secondary font-medium">
                                {(doc as any).categories.name}
                              </span>
                            )}
                            <div className="flex items-center gap-1">
                              <StarRating rating={Math.round(averageRating)} size="sm" />
                              <span className="text-xs text-muted-foreground">
                                ({totalRatings})
                              </span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingDoc(doc.id);
                          setEditName(doc.name);
                        }}
                        className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id, doc.file_path)}
                        className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
