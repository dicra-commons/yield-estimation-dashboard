import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import TrendGraph from "@/components/Graphs/TrendGraph";
import { X } from "lucide-react";
import { exportRowsToXlsx, xlsxBlobSize, formatFileSize } from "@/lib/exportXlsx";

interface SideDrawerProps {
  clickedFeature: any | null;
  season: string;
  state: string;
  level: "village" | "district";
  onClose?: (feature?: any) => void;
}

export default function SideDrawer({
  clickedFeature,
  season,
  state,
  level,
  onClose,
}: SideDrawerProps) {
  if (!clickedFeature) return null;

  const [showFullDescription, setShowFullDescription] = useState(false);


  const defaultData = {
    rua: state || "Unknown",
    crop: "Unknown",
    season: season,
    area: "120",
    avgYield: "3.8",
    methodology: "COP",
    description:
      "The semi-physical approach integrates satellite-derived vegetation indices with climate data to estimate crop productivity within a simplified light-use efficiency framework. Fraction of absorbed photosynthetically active radiation (fAPAR) is derived from NDVI, while temperature and water availability scalars are incorporated from ERA5 and LSWI, respectively. Unlike purely empirical models, this method is grounded in biophysical principles but remains less complex than fully mechanistic crop growth models, thereby offering a balance between scientific robustness and operational feasibility for large-scale yield estimation.",
  };

  const data = clickedFeature || defaultData;

  const description =
    data.description ||
    "The semi-physical approach integrates satellite-derived vegetation indices with climate data to estimate crop productivity within a simplified light-use efficiency framework. Fraction of absorbed photosynthetically active radiation (fAPAR) is derived from NDVI, while temperature and water availability scalars are incorporated from ERA5 and LSWI, respectively. Unlike purely empirical models, this method is grounded in biophysical principles but remains less complex than fully mechanistic crop growth models, thereby offering a balance between scientific robustness and operational feasibility for large-scale yield estimation.";

  const formatText = (str?: string | null): string =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  // One place builds the export so the size note and the download agree.
  const buildExport = () => {

    const mainName = level === "district" ? data.dist_name : data.town_village_name;
    const subName = data.name;

    const iuName = mainName && subName
      ? `${formatText(mainName)}, ${formatText(subName)}`
      : data.rua;

    // const isPaddy = data.crop === "Paddy";
    const basePrefix = "yield_";

    const trendYears = Object.keys(clickedFeature)
      .filter((key) => key.startsWith(basePrefix))
      .sort((a, b) => {
        const yearA = Number(a.replace(basePrefix, ""));
        const yearB = Number(b.replace(basePrefix, ""));
        return yearA - yearB;
      });

    const levelHeader = level === "district" ? "District Name" : "Village (IU) Name";

    const rowData: Record<string, any> = {
      [levelHeader]: iuName,
      "State": state,
      "Crop": data.crop || "Paddy",
      "Season": data.season,
      "Methodology": data.methodology || "Semi Physical",
    };

    trendYears.forEach((key) => {
      const year = key.replace(basePrefix, "");
      const val = clickedFeature[key];
      rowData[year] = val !== null && val !== undefined ? Number(val) : "NA";
    });

    const headers = [
      levelHeader,
      "State",
      "Crop",
      "Season",
      "Methodology",
    ];

    trendYears.forEach((key) => {
      const year = key.replace(basePrefix, "");
      headers.push(year);
    });

    const fileName = `${iuName.replace(/[^a-zA-Z0-9]+/g, "_")}_yield_data.xlsx`;
    return { rowData, headers, fileName };
  };

  const [exportSize, setExportSize] = useState(0);
  useEffect(() => {
    if (!clickedFeature) { setExportSize(0); return; }
    let live = true;
    const { rowData, headers } = buildExport();
    xlsxBlobSize([rowData], headers, "IU Yield Data").then((n) => { if (live) setExportSize(n); }).catch(() => { if (live) setExportSize(0); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clickedFeature, level, state]);

  const handleExportExcel = async () => {
    if (!clickedFeature) return;
    const { rowData, headers, fileName } = buildExport();
    await exportRowsToXlsx([rowData], headers, fileName, "IU Yield Data");
  };

  return (
    <div className="fixed inset-0 z-[100] md:absolute md:top-6 md:right-6 md:bottom-6 md:z-20 md:inset-auto">
      <div
        className="relative w-full h-full md:w-[50vw] lg:w-[35vw] xl:w-[30vw]
          bg-white dark:bg-card dark:text-foreground dark:border dark:border-border overflow-y-auto shadow-xl rounded-none md:rounded-md p-4 no-scrollbar
          transition-all duration-500"
      >
        <div className="space-y-6" style={{ padding: "20px" }}>
          <div>
            <h2>
              {onClose && (
                <button
                  onClick={() => {
                    if (onClose) onClose(clickedFeature);
                  }}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white dark:bg-secondary shadow hover:bg-gray-100 dark:hover:bg-accent transition z-20"
                  aria-label="Close panel"
                >
                  <X size={20} className="text-gray-700 dark:text-foreground" />
                </button>
              )}
              {/* RUA Heading */}
              <div className="space-y-6 ">
                <h3 className="text-2xl font-bold">
                  <div className="text-sm font-normal text-md text-gray-500 dark:text-muted-foreground">
                    {level === "district" ? "DISTRICT" : "INSURANCE UNIT (IU)"}
                  </div>
                  {(level === "district" ? data.dist_name : data.town_village_name) && data.name ? (
                    <>
                      {formatText(level === "district" ? data.dist_name : data.town_village_name)},{" "}
                      <span className="font-normal text-md">
                        {formatText(data.name)}
                      </span>
                    </>
                  ) : (
                    data.rua
                  )}
                </h3>

                {/* Crop / Season / Area */}
                <div className="grid grid-cols-1 gap-6">
                  <p className="text-base">
                    <span className="text-gray-500 dark:text-muted-foreground">AREA:</span>{" "}
                    <span>
                      {data.area ? (Number(data.area)).toFixed(2) : "NA"} ha
                    </span>
                  </p>
                </div>
                <div className="h-[1px] w-full bg-gray-200 dark:bg-border"></div>

              </div>
            </h2>
            {/* Avg Yield */}
            <div className="flex flex-col">
              <div className="flex justify-between items-center mt-5 mb-2">
                <span className="text-md text-gray-500 dark:text-muted-foreground">AVG. YIELD</span>
              </div>
              {(() => {
                const year = season.split(" ")[1];
                const yieldField = `yield_${year}`;
                const yieldValue = (data as any)[yieldField];
                return (
                  <span className="text-xl">
                    <span>
                      {yieldValue ? (
                        <>
                          <span className="font-bold" style={{ fontSize: "40px" }}>
                            {(yieldValue).toFixed(5)}
                          </span>{" "}
                          ton/ha
                        </>
                      ) : (
                        "NA"
                      )}
                    </span>
                  </span>
                );
              })()}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { label: "CROP", value: data.crop },
              { label: "SEASON", value: data.season },
            ].map((item, i) => (
              <div key={i} className="flex flex-col">
                <span className="text-md text-gray-500 dark:text-muted-foreground">{item.label}</span>
                <span className="text-xl">{item.value}</span>
              </div>
            ))}
          </div>

          <div className="h-[1px] w-full bg-gray-200"></div>

          {/* Methodology */}
          {clickedFeature && (
            <div className="flex flex-col">
              <span className="text-md text-gray-500 dark:text-muted-foreground">METHODOLOGY</span>
              <span className="text-xl">{data.methodology || "Semi Physical"}</span>
            </div>
          )}

          {/* Description */}
          {clickedFeature && (
            <div className="flex flex-col">
              <span
                className={`text-justify text-[15px] transition-all duration-300 ${!showFullDescription ? "line-clamp-4 overflow-hidden" : ""
                  }`}
              >
                {description}
              </span>
              {description.split(" ").length > 50 && (
                <button
                  className="text-sm mt-1 self-start"
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  style={{ color: "#C47B55" }}
                >
                  {showFullDescription ? "Read Less" : "Read More"}
                </button>
              )}
            </div>
          )}
          <div className="h-[1px] w-full bg-gray-200"></div>
          <div className="relative">
            <div
              className={`transition-opacity duration-300 ${!clickedFeature
                ? "opacity-20 pointer-events-none blur-sm"
                : "opacity-100"
                }`}
            >
              {/* Trend Graph */}
              <div className="flex flex-col mb-2">
                <span className="text-md text-gray-500 dark:text-muted-foreground">TREND</span>
                <TrendGraph clickedFeature={clickedFeature} level={level} />
              </div>
              <div className="h-[1px] w-full bg-gray-200"></div>
              <div className="flex flex-col mb-2 mt-6">
                <span className="text-gray-500 dark:text-muted-foreground" style={{ fontSize: "12px", marginBottom: "6px" }}>
                  Source: DiCRA - YES-TECH Model ver1.0
                </span>
                <span className="text-gray-500 dark:text-muted-foreground" style={{ fontSize: "12px" }}>
                  Disclaimer: The yield estimations provided on this website are
                  model-based projections and are intended for informational
                  purposes only. Field validation using CCE data is yet to be
                  conducted.
                </span>
              </div>
              <div className="flex flex-col mb-2 mt-4">
                <Button
                  onClick={handleExportExcel}
                  className="w-full text-md bg-[#C47B55] hc:bg-[#AB613B] text-white hover:bg-[#F2E4D9] hover:text-black hover:shadow-md transition-shadow duration-200 cursor-pointer"
                >
                  Export Data (Excel{exportSize ? `, ${formatFileSize(exportSize)}` : ""})
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
