import { FolderOpen, LayoutGrid } from "lucide-react";

interface CategorySidebarProps {
  categories: { id: string; name: string }[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
}

const CategorySidebar = ({ categories, selectedCategory, onSelectCategory }: CategorySidebarProps) => {
  return (
    <aside className="w-64 shrink-0 border-r bg-card p-4 hidden md:block">
      <h2 className="font-display font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4 px-2">
        Categories
      </h2>
      <nav className="space-y-1">
        <button
          onClick={() => onSelectCategory(null)}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            selectedCategory === null
              ? "bg-primary text-primary-foreground"
              : "text-foreground hover:bg-muted"
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          All Documents
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              selectedCategory === cat.id
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-muted"
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            {cat.name}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default CategorySidebar;
