import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import CategorySidebar from "@/components/CategorySidebar";
import DocumentCard from "@/components/DocumentCard";
import TrendingDocuments from "@/components/TrendingDocuments";
import FeedbackForm from "@/components/FeedbackForm";
import { Search, FolderOpen } from "lucide-react";

const Index = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: documents = [] } = useQuery({
    queryKey: ["documents", selectedCategory, searchQuery],
    queryFn: async () => {
      let query = supabase.from("documents").select("*, categories(name)");
      if (selectedCategory) query = query.eq("category_id", selectedCategory);
      if (searchQuery) query = query.ilike("name", `%${searchQuery}%`);
      const { data, error } = await query.order("upload_date", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: ratings = [] } = useQuery({
    queryKey: ["ratings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("ratings").select("*");
      if (error) throw error;
      return data;
    },
  });

  const getRatingInfo = (docId: string) => {
    const docRatings = ratings.filter((r) => r.document_id === docId);
    const avg = docRatings.length
      ? docRatings.reduce((sum, r) => sum + r.rating, 0) / docRatings.length
      : 0;
    return { averageRating: avg, totalRatings: docRatings.length };
  };

  // Trending: top 3 by rating then download_count
  const trendingDocs = [...documents]
    .map((doc) => {
      const { averageRating, totalRatings } = getRatingInfo(doc.id);
      return { ...doc, averageRating, totalRatings, download_count: (doc as any).download_count || 0 };
    })
    .sort((a, b) => b.averageRating - a.averageRating || b.download_count - a.download_count)
    .slice(0, 3);

  const [showMobileCategories, setShowMobileCategories] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <CategorySidebar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <main className="flex-1 p-6">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">
              Document Library
            </h1>
            <p className="text-muted-foreground">
              Browse, download, and rate documents
            </p>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border bg-card pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <button
              onClick={() => setShowMobileCategories(!showMobileCategories)}
              className="md:hidden rounded-lg border bg-card p-2.5 text-muted-foreground hover:text-foreground"
            >
              <FolderOpen className="h-5 w-5" />
            </button>
          </div>

          {showMobileCategories && (
            <div className="md:hidden flex flex-wrap gap-2 mb-4 animate-fade-in">
              <button
                onClick={() => { setSelectedCategory(null); setShowMobileCategories(false); }}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  !selectedCategory ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => { setSelectedCategory(cat.id); setShowMobileCategories(false); }}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === cat.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Trending section */}
          {!selectedCategory && !searchQuery && (
            <TrendingDocuments documents={trendingDocs} />
          )}

          {/* Document grid */}
          {documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="rounded-2xl bg-muted p-6 mb-4">
                <FolderOpen className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground mb-1">
                No documents yet
              </h3>
              <p className="text-sm text-muted-foreground">
                Documents will appear here once uploaded by an admin.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {documents.map((doc) => {
                const { averageRating, totalRatings } = getRatingInfo(doc.id);
                return (
                  <DocumentCard
                    key={doc.id}
                    id={doc.id}
                    name={doc.name}
                    fileType={doc.file_type}
                    filePath={doc.file_path}
                    uploadDate={doc.upload_date}
                    categoryName={(doc as any).categories?.name}
                    averageRating={averageRating}
                    totalRatings={totalRatings}
                    downloadCount={(doc as any).download_count || 0}
                  />
                );
              })}
            </div>
          )}
        </main>
      </div>
      <FeedbackForm />
    </div>
  );
};

export default Index;
