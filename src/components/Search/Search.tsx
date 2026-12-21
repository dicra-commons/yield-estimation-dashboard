import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SearchDropdownProps {
  datasetKey: "Gujarat" | "Maharashtra" | "Telangana" | "Uttar Pradesh" | "West Bengal" | "Punjab" | "Chhattisgarh" | "Odisha" | "Bihar" | "Andhra Pradesh" | "Madhya Pradesh" | "Tamil Nadu" | "Haryana" | "Rajasthan" | "Assam" | "Karnataka";
  value: string;
  onChange: (val: string) => void;
}

interface Item {
  id: number;
  name: string;
}

const SearchDropdown: React.FC<SearchDropdownProps> = ({
  datasetKey,
  value,
  onChange,
}) => {
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(20);
  const [dataset, setDataset] = useState<Item[]>([]);
  const [filtered, setFiltered] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);

  // Load JSON dynamically when state changes
  useEffect(() => {
    setLoading(true);
    setQuery("");
    setVisibleCount(20);

    fetch(`${import.meta.env.BASE_URL}search/${datasetKey}.json`)
      .then((res) => res.json())
      .then((data: Item[]) => {
        if (!Array.isArray(data)) {
          setDataset([]);
          return;
        }
        const mapByName = new Map<string, Item>();
        data.forEach((d) => {
          const name = d.name?.trim() ?? "";
          if (name.length > 0 && !mapByName.has(name.toLowerCase())) {
            mapByName.set(name.toLowerCase(), { id: d.id, name });
          }
        });
        setDataset(Array.from(mapByName.values()));
      })
      .catch((err) => {
        console.error("Failed to load village search data:", err);
        setDataset([]);
      })
      .finally(() => setLoading(false));
  }, [datasetKey]);

  // Filter locally
  useEffect(() => {
    const q = query.trim().toLowerCase();
    const results = dataset.filter((item) =>
      item.name.toLowerCase().includes(q)
    );
    let finalFiltered = results.slice(0, visibleCount);
    if (value && !finalFiltered.find(opt => `${opt.id}|${opt.name}` === value)) {
      const selectedItem = dataset.find(opt => `${opt.id}|${opt.name}` === value);
      if (selectedItem) {
        finalFiltered = [selectedItem, ...finalFiltered];
      }
    }
    setFiltered(finalFiltered);
  }, [query, dataset, visibleCount, value]);

  return (
    <Select value={value || ""} onValueChange={onChange}>
      <SelectTrigger
        className="w-full text-md bg-white dark:bg-card border border-gray-200 dark:border-border dark:text-foreground"
        aria-label={`Select village (${datasetKey})`}
      >
        <SelectValue
          placeholder={`Select village (${datasetKey})`}
        />
      </SelectTrigger>

      <SelectContent className="p-0 w-[300px] bg-white dark:bg-popover dark:border-border dark:text-popover-foreground z-50">
        {/* Search */}
        <div className="p-2 border-b dark:border-border bg-white dark:bg-popover sticky top-0 z-10">
          <input
            type="text"
            placeholder={`Search ${datasetKey} village...`}
            value={query}
            disabled={loading}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(20);
            }}
            className="w-full border dark:border-border bg-transparent text-foreground placeholder:text-muted-foreground rounded px-2 py-1 text-sm outline-none"
          />
        </div>

        {/* Results */}
        <div className="max-h-64 overflow-y-auto">
          {loading && (
            <div className="p-4 flex flex-col items-center justify-center text-gray-500 dark:text-muted-foreground gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-[#C47B55]" />
              <span className="text-sm font-medium">Loading villages...</span>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="p-2 text-sm text-gray-500 dark:text-muted-foreground">No villages found</div>
          )}

          {!loading &&
            filtered.map((opt) => (
              <SelectItem key={`${opt.id}-${opt.name}`} value={`${opt.id}|${opt.name}`}>
                {opt.name}
              </SelectItem>
            ))}

          {!loading &&
            filtered.length >= visibleCount &&
            visibleCount < dataset.length && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  setVisibleCount((v) => v + 20);
                }}
                className="cursor-pointer text-center py-2 hover:bg-gray-50 dark:hover:bg-accent text-sm font-medium"
                style={{ color: "#C47B55" }}
              >
                Show more...
              </div>
            )}
        </div>
      </SelectContent>
    </Select>
  );
};

export default SearchDropdown;
