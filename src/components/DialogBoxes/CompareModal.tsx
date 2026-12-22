import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Loader2 } from "lucide-react";
import { exportRowsToXlsx, xlsxBlobSize, formatFileSize } from "@/lib/exportXlsx";
import PMTilesMap from "../Maps/PMTilesMap";

interface CompareModalProps { }

const cropStateMap: Record<string, string[]> = {
  Paddy: [
    "Andhra Pradesh",
    "Assam",
    "Haryana",
    "Karnataka",
    "Madhya Pradesh",
    "Maharashtra",
    "Odisha",
    "Tamil Nadu"
  ],
  Wheat: [
    "Haryana",
    "Madhya Pradesh",
    "Maharashtra",
    "Rajasthan",
  ],
};

const seasonMap: Record<string, string[]> = {
  Paddy: ["Kharif 2025"],
  Wheat: ["Rabi 2025"],
};

const statePrefixes: Record<string, string> = {
  "Andhra Pradesh": "ap",
  "Assam": "as",
  "Haryana": "hr",
  "Karnataka": "ka",
  "Madhya Pradesh": "mp",
  "Maharashtra": "mh",
  "Odisha": "od",
  "Tamil Nadu": "tn",
  "Rajasthan": "rj",
};

const getPmtilesUrl = (level: string, state: string, crop: string) => {
  const baseUrl = import.meta.env.VITE_REACT_DATA_URL;
  const cropLower = crop.toLowerCase();
  const prefix = statePrefixes[state];
  const isValidCropState = cropStateMap[crop]?.includes(state);

  if (prefix && isValidCropState) {
    return `${baseUrl}/pmfby/layers/${level}/${cropLower}/${prefix}_${cropLower}${cropLower === "paddy" && level === "district" ? "" : "_yield"}_${level}.pmtiles`;
  }
  return "";
};

export const CompareModal: React.FC<CompareModalProps> = () => {
  const [compareLevel, setCompareLevel] = useState<"village" | "district">("village");
  const [compareState, setCompareState] = useState("Andhra Pradesh");
  const [compareCrop, setCompareCrop] = useState("Paddy");
  const [compareSeason, setCompareSeason] = useState("Kharif 2025");
  const [compareBoundary, setCompareBoundary] = useState("");
  const [compareBoundaryList, setCompareBoundaryList] = useState<string[]>([]);
  const [compareLoading, setCompareLoading] = useState(true);
  const [compareSearchQuery, setCompareSearchQuery] = useState("");
  const [compareList, setCompareList] = useState<any[]>([]);
  const [visibleCount, setVisibleCount] = useState(10);
  const [compareFeatures, setCompareFeatures] = useState<any[]>([]);

  const comparePmtilesUrl = getPmtilesUrl(compareLevel, compareState, compareCrop);

  const [prevUrl, setPrevUrl] = useState(comparePmtilesUrl);
  if (comparePmtilesUrl !== prevUrl) {
    setPrevUrl(comparePmtilesUrl);
    setCompareFeatures([]);
    setCompareBoundaryList([]);
    setCompareBoundary("");
    setCompareLoading(true);
  }

  // Reset visibleCount when query or selection changes
  useEffect(() => {
    setVisibleCount(10);
  }, [compareSearchQuery, compareLevel, compareState, compareCrop]);

  const filteredOptions = React.useMemo(() => {
    if (!compareSearchQuery) return compareBoundaryList;
    const query = compareSearchQuery.toLowerCase();
    return compareBoundaryList.filter((opt) =>
      opt.toLowerCase().includes(query)
    );
  }, [compareBoundaryList, compareSearchQuery]);


  // Update compare season when crop changes
  useEffect(() => {
    const validSeasons = seasonMap[compareCrop];
    if (validSeasons && !validSeasons.includes(compareSeason)) {
      setCompareSeason(validSeasons[0]);
    }
    // Also reset state if it's not valid for the new crop
    const validStates = cropStateMap[compareCrop] ?? [];
    if (!validStates.includes(compareState)) {
      setCompareState(validStates[0] ?? "");
    }
  }, [compareCrop]);

  // Fetch boundary options from loaded PMTiles features
  useEffect(() => {
    if (compareFeatures.length > 0) {
      const names = compareFeatures
        .map((f: any) => {
          const name = compareLevel === "district" ? (f.dist_name || f.name) : (f.town_village_name || f.name);
          return name?.trim() ?? "";
        })
        .filter((name) => name.length > 0 && name.toUpperCase() !== "<NULL>" && name.toUpperCase() !== "NULL");

      const uniqueNames = Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
      setCompareBoundaryList(uniqueNames);
      setCompareLoading(false);
    }
  }, [compareFeatures, compareLevel]);

  const handleAddCompare = () => {
    if (!compareBoundary) return;

    const isAlreadyAdded = compareList.some(
      (item) =>
        item.level === compareLevel &&
        item.state === compareState &&
        item.crop === compareCrop &&
        item.season === compareSeason &&
        item.name.toLowerCase() === compareBoundary.toLowerCase()
    );

    if (isAlreadyAdded) {
      alert("This boundary is already added to comparison.");
      return;
    }

    let foundFeature: any = null;

    if (!foundFeature && compareFeatures.length > 0) {
      foundFeature = compareFeatures.find((f: any) => {
        const featureName =
          compareLevel === "district"
            ? f.dist_name || f.name
            : f.town_village_name || f.name;
        return featureName?.toLowerCase() === compareBoundary.toLowerCase();
      });
    }

    let areaVal = "120";
    let yieldData: Record<string, number | string> = {
      yield_2020: "NA",
      yield_2021: "NA",
      yield_2022: "NA",
      yield_2023: "NA",
      yield_2024: "NA",
      yield_2025: "NA",
    };

    if (foundFeature) {
      areaVal = foundFeature.area ? String(foundFeature.area) : "120";
      const years = ["2020", "2021", "2022", "2023", "2024", "2025"];
      years.forEach((y) => {
        const val = foundFeature[`yield_${y}`];
        yieldData[`yield_${y}`] = val !== undefined && val !== null ? Number(val) : "NA";
      });
    } else {
      alert("Yield data not available or not yet loaded for the selected boundary. Please try again or select another boundary.");
      return;
    }

    const newItem = {
      id: `${compareLevel}-${compareState}-${compareCrop}-${compareSeason}-${compareBoundary}-${Date.now()}`,
      level: compareLevel,
      state: compareState,
      crop: compareCrop,
      season: compareSeason,
      name: compareBoundary,
      area: areaVal,
      ...yieldData,
    };

    setCompareList((prev) => [...prev, newItem]);
    setCompareBoundary("");
    setCompareSearchQuery("");
  };

  const handleRemoveCompare = (id: string) => {
    setCompareList((prev) => prev.filter((item) => item.id !== id));
  };

  // One place builds the rows so the size note and the download agree.
  const buildCompareRows = () => {
    const exportRows = compareList.map((item) => {
      const unitLabel = "ton/ha";

      const row: any = {
        "Village (IU) / District name": item.name,
        "Boundary": item.level === "district" ? "District" : "Village",
        "State": item.state,
        "Crop": item.crop,
        "Season": item.season.split(" ")[0],
        "Area (ha)": item.area !== "NA" ? (Number(item.area)).toFixed(2) : "NA",
      };

      const years = ["2020", "2021", "2022", "2023", "2024", "2025"];
      years.forEach(y => {
        row[`${y} (${unitLabel})`] = item[`yield_${y}`];
      });

      return row;
    });

    return exportRows;
  };

  const [compareExportSize, setCompareExportSize] = useState(0);
  useEffect(() => {
    if (compareList.length === 0) { setCompareExportSize(0); return; }
    let live = true;
    const rows = buildCompareRows();
    xlsxBlobSize(rows, Object.keys(rows[0]), "Compare Yields").then((n) => { if (live) setCompareExportSize(n); }).catch(() => { if (live) setCompareExportSize(0); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compareList]);

  const handleExportCompareExcel = async () => {
    if (compareList.length === 0) return;
    const exportRows = buildCompareRows();

    await exportRowsToXlsx(
      exportRows,
      Object.keys(exportRows[0]),
      "yield_comparison_report.xlsx",
      "Compare Yields",
    );
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 md:min-h-[70vh]">
      {/* Body */}
      <div className="flex-1 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden min-h-0">
        {/* Sidebar Filters */}
        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-gray-100 dark:border-border bg-gray-50/50 dark:bg-sidebar/50 p-4 md:p-6 md:overflow-y-auto space-y-4 md:space-y-5 shrink-0">
          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5 block">
              Select Boundary
            </label>
            <div className="flex bg-gray-100 dark:bg-muted p-1 rounded-md border border-gray-200 dark:border-border">
              <button
                type="button"
                onClick={() => setCompareLevel("village")}
                className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-all duration-200 cursor-pointer ${compareLevel === "village"
                  ? "bg-white dark:bg-card text-[#C47B55] hc:text-[#AB613B] shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hc:text-gray-600 hc:hover:text-gray-800"
                  }`}
              >
                Village (IU)
              </button>
              <button
                type="button"
                onClick={() => setCompareLevel("district")}
                className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-all duration-200 cursor-pointer ${compareLevel === "district"
                  ? "bg-white dark:bg-card text-[#C47B55] hc:text-[#AB613B] shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hc:text-gray-600 hc:hover:text-gray-800"
                  }`}
              >
                District
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5 block">State</label>
            <Select value={compareState} onValueChange={setCompareState}>
              <SelectTrigger className="w-full bg-white dark:bg-card text-md" aria-label="Select State">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent className="z-[9999] bg-white dark:bg-popover" position="popper" sideOffset={5}>
                {(cropStateMap[compareCrop] ?? [])
                  .slice()
                  .sort()
                  .map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5 block">Crop</label>
            <Select value={compareCrop} onValueChange={setCompareCrop}>
              <SelectTrigger className="w-full bg-white dark:bg-card text-md" aria-label="Select Crop">
                <SelectValue placeholder="Select Crop" />
              </SelectTrigger>
              <SelectContent className="z-[9999] bg-white dark:bg-popover" position="popper" sideOffset={5}>
                {["Paddy", "Wheat"].map((cr) => (
                  <SelectItem key={cr} value={cr}>
                    {cr}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5 block">Season</label>
            <Select value={compareSeason} onValueChange={setCompareSeason}>
              <SelectTrigger className="w-full bg-white dark:bg-card text-md" aria-label="Select Season">
                <SelectValue placeholder="Select Season" />
              </SelectTrigger>
              <SelectContent className="z-[9999] bg-white dark:bg-popover" position="popper" sideOffset={5}>
                {(seasonMap[compareCrop] || []).map((se) => (
                  <SelectItem key={se} value={se}>
                    {se.split(" ")[0]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1.5 block">
              Select {compareLevel === "district" ? "District" : "Village"}
            </label>
            <Select value={compareBoundary} onValueChange={setCompareBoundary}>
              <SelectTrigger className="w-full bg-white dark:bg-card text-md" aria-label={`Select ${compareLevel === "district" ? "District" : "Village"}`}>
                <SelectValue placeholder={`Select ${compareLevel === "district" ? "District" : "Village"}`} />
              </SelectTrigger>
              <SelectContent className="p-0 w-[var(--radix-select-trigger-width)] md:w-[300px] z-[9999] bg-white dark:bg-popover" position="popper" sideOffset={5}>
                <div className="p-2 border-b dark:border-border bg-white dark:bg-popover sticky top-0 z-10">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={compareSearchQuery}
                    onChange={(e) => setCompareSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full border dark:border-border bg-transparent text-foreground placeholder:text-muted-foreground rounded px-2 py-1 text-sm outline-none"
                  />
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {compareLoading ? (
                    <div className="p-4 flex flex-col items-center justify-center text-gray-500 dark:text-muted-foreground gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-[#C47B55]" />
                      <span className="text-sm font-medium">Loading...</span>
                    </div>
                  ) : (
                    (() => {
                      return (
                        <>
                          {filteredOptions.slice(0, visibleCount).map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                          {filteredOptions.length === 0 && (
                            <div className="p-2 text-sm text-gray-500">No results found</div>
                          )}
                          {filteredOptions.length > visibleCount && (
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                setVisibleCount((v) => v + 50);
                              }}
                              className="cursor-pointer text-center py-2 hover:bg-gray-50 text-sm font-medium"
                              style={{ color: "#C47B55" }}
                            >
                              Show more...
                            </div>
                          )}
                        </>
                      );
                    })()
                  )}
                </div>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleAddCompare}
            disabled={!compareBoundary || compareLoading}
            className="w-full bg-[#C47B55] hc:bg-[#AB613B] hover:bg-[#F2E4D9] hover:text-black transition duration-200 mt-2 md:mt-6 text-white text-md cursor-pointer disabled:opacity-50 font-medium"
          >
            Add to Comparison
          </Button>
        </div>

        {/* Table Area */}
        <div className="flex-1 p-4 md:p-6 flex flex-col min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
            <span className="text-sm font-medium text-gray-500 dark:text-muted-foreground">
              {compareList.length} boundar{compareList.length === 1 ? "y" : "ies"} selected for comparison
            </span>
            {compareList.length > 0 && (
              <Button
                onClick={handleExportCompareExcel}
                className="w-full sm:w-auto bg-white dark:bg-card hover:bg-gray-50 dark:hover:bg-accent text-gray-700 dark:text-foreground border border-gray-200 dark:border-border text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:text-black dark:hover:text-white font-medium"
              >
                Export Comparison (Excel{compareExportSize ? `, ${formatFileSize(compareExportSize)}` : ""})
              </Button>
            )}
          </div>

          <div className="flex-1 border border-gray-200 dark:border-border rounded-lg overflow-hidden flex flex-col bg-white dark:bg-card">
            {compareList.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 text-center">
                <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-muted flex items-center justify-center mb-4 text-[#C47B55]/70 border border-gray-100 dark:border-border font-bold text-xl">
                  VS
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-foreground">No Village or District Selected</h3>
                <p className="text-sm text-gray-500 dark:text-muted-foreground max-w-sm mt-1">
                  Choose a state, crop, season, and selection boundary from the <span className="md:hidden">filter panel above</span><span className="hidden md:inline">left filter panel</span>, and click "Add to Comparison".
                </p>
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-gray-200 dark:divide-border">
                  {compareList.map((item) => {
                    const unit = "ton/ha";
                    const years = ["2020", "2021", "2022", "2023", "2024", "2025"];
                    return (
                      <div key={item.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h4 className="font-semibold text-gray-900 dark:text-foreground text-sm break-words">
                              {item.name}
                            </h4>
                            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-[#C47B55]/10 text-[#C47B55]">
                              {item.level === "district" ? "District" : "Village"}
                            </span>
                          </div>
                          <button
                            onClick={() => handleRemoveCompare(item.id)}
                            className="text-red-500 hover:text-red-700 dark:hover:text-red-400 p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer shrink-0"
                            title="Remove from comparison"
                            aria-label={`Remove ${item.name} from comparison`}
                          >
                            <X size={16} />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-600 dark:text-muted-foreground">
                          <div>
                            <span className="block text-[11px] uppercase tracking-wider text-gray-400 dark:text-muted-foreground/70">State</span>
                            <span className="font-medium text-gray-800 dark:text-foreground">{item.state}</span>
                          </div>
                          <div>
                            <span className="block text-[11px] uppercase tracking-wider text-gray-400 dark:text-muted-foreground/70">Crop</span>
                            <span className="font-medium text-gray-800 dark:text-foreground">{item.crop}</span>
                          </div>
                          <div>
                            <span className="block text-[11px] uppercase tracking-wider text-gray-400 dark:text-muted-foreground/70">Season</span>
                            <span className="font-medium text-gray-800 dark:text-foreground">{item.season.split(" ")[0]}</span>
                          </div>
                          <div>
                            <span className="block text-[11px] uppercase tracking-wider text-gray-400 dark:text-muted-foreground/70">Area (ha)</span>
                            <span className="font-medium text-gray-800 dark:text-foreground">{item.area !== "NA" ? Number(item.area).toFixed(2) : "NA"}</span>
                          </div>
                        </div>

                        <div className="border-t border-gray-100 dark:border-border pt-2.5">
                          <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-muted-foreground/70 mb-2">
                            Yield ({unit})
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            {years.map((y) => {
                              const val = item[`yield_${y}`];
                              return (
                                <div
                                  key={y}
                                  className="flex items-center justify-between bg-gray-50 dark:bg-muted/60 rounded px-2.5 py-1.5 text-xs"
                                >
                                  <span className="font-medium text-gray-500 dark:text-muted-foreground">{y}</span>
                                  <span className="font-mono text-gray-900 dark:text-foreground">
                                    {val !== "NA" ? Number(val).toFixed(5) : "NA"}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block flex-1 overflow-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-muted border-b border-gray-200 dark:border-border text-xs font-semibold text-gray-600 dark:text-muted-foreground uppercase tracking-wider sticky top-0 z-10">
                        <th className="px-4 py-3 min-w-[150px]">Village (IU) / District name</th>
                        <th className="px-4 py-3">Boundary</th>
                        <th className="px-4 py-3">State</th>
                        <th className="px-4 py-3">Crop</th>
                        <th className="px-4 py-3">Area (ha)</th>
                        <th className="px-4 py-3">Season</th>
                        <th className="px-4 py-3 text-right">2020</th>
                        <th className="px-4 py-3 text-right">2021</th>
                        <th className="px-4 py-3 text-right">2022</th>
                        <th className="px-4 py-3 text-right">2023</th>
                        <th className="px-4 py-3 text-right">2024</th>
                        <th className="px-4 py-3 text-right">2025</th>
                        <th className="px-4 py-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-border text-sm text-gray-700 dark:text-foreground">
                      {compareList.map((item) => {
                        const unit = "ton/ha";
                        return (
                          <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-accent/50 transition">
                            <td className="px-4 py-3.5 font-medium text-gray-900 dark:text-foreground">{item.name}</td>
                            <td className="px-4 py-3.5">
                              {item.level === "district" ? "District" : "Village"}
                            </td>
                            <td className="px-4 py-3.5">{item.state}</td>
                            <td className="px-4 py-3.5">{item.crop}</td>
                            <td className="px-4 py-3.5">{item.area !== "NA" ? Number(item.area).toFixed(2) : "NA"}</td>
                            <td className="px-4 py-3.5">{item.season.split(" ")[0]}</td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs">
                              {item.yield_2020 !== "NA" ? `${Number(item.yield_2020).toFixed(5)} ${unit}` : "NA"}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs">
                              {item.yield_2021 !== "NA" ? `${Number(item.yield_2021).toFixed(5)} ${unit}` : "NA"}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs">
                              {item.yield_2022 !== "NA" ? `${Number(item.yield_2022).toFixed(5)} ${unit}` : "NA"}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs">
                              {item.yield_2023 !== "NA" ? `${Number(item.yield_2023).toFixed(5)} ${unit}` : "NA"}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs">
                              {item.yield_2024 !== "NA" ? `${Number(item.yield_2024).toFixed(5)} ${unit}` : "NA"}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs">
                              {item.yield_2025 !== "NA" ? `${Number(item.yield_2025).toFixed(5)} ${unit}` : "NA"}
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <button
                                onClick={() => handleRemoveCompare(item.id)}
                                className="text-red-500 hover:text-red-700 dark:hover:text-red-400 p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                                title="Remove from comparison"
                              >
                                <X size={16} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {/* Hidden map for data extraction */}
      {comparePmtilesUrl && (
        <div style={{ position: "absolute", width: "100%", height: "100%", opacity: 0, pointerEvents: "none", zIndex: -100, top: 0, left: 0 }}>
          <PMTilesMap
            pmtilesUrl={comparePmtilesUrl}
            season={compareSeason}
            onFeatureClick={() => { }}
            onFeaturesLoaded={(features) => {
              setCompareFeatures(features);
              console.log("Loaded compare features:", features.length);
            }}
          />
        </div>
      )}
    </div>
  );
};
