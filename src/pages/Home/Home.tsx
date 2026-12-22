import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PMTilesMap from "../../components/Maps/PMTilesMap";
import SideDrawer from "@/components/SideDrawer/SideDrawer";
import SearchDropdown from "../../components/Search/Search";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { X, SlidersHorizontal } from "lucide-react";
import DicraLogo from "../../assets/images/common/dicra-nabard-undp.png";
import coverImg from "../../assets/images/common/paddy.jpg";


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

const DropdownField = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
}) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger className="w-full text-md" aria-label={`Select ${label}`}>
      <SelectValue placeholder={`Select ${label}`} />
    </SelectTrigger>
    <SelectContent>
      {options
        .filter(Boolean)
        .map((opt) => (
          <SelectItem key={opt} value={opt}>
            {opt}
          </SelectItem>
        ))}
    </SelectContent>
  </Select>
);



const DistrictSearchDropdown = ({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (val: string) => void;
}) => {
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(20);

  const filtered = options.filter((name) =>
    name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Select value={value || ""} onValueChange={onChange}>
      <SelectTrigger
        className="w-full text-md bg-white dark:bg-card border border-gray-200 dark:border-border dark:text-foreground"
        aria-label="Search district"
      >
        <SelectValue placeholder="Search district..." />
      </SelectTrigger>
      <SelectContent className="p-0 w-[300px] bg-white dark:bg-popover dark:border-border dark:text-popover-foreground z-50">
        <div className="p-2 border-b dark:border-border bg-white dark:bg-popover sticky top-0 z-10">
          <input
            type="text"
            placeholder="Search district..."
            aria-label="Search district"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(20);
            }}
            className="w-full border dark:border-border bg-transparent text-foreground placeholder:text-muted-foreground rounded px-2 py-1 text-sm outline-none"
          />
        </div>
        <div className="max-h-64 overflow-y-auto">
          {filtered.slice(0, visibleCount).map((opt) => (
            <SelectItem key={opt} value={opt}>
              {opt}
            </SelectItem>
          ))}
          {filtered.length === 0 && (
            <div className="p-2 text-sm text-gray-500 dark:text-muted-foreground">No districts found</div>
          )}
          {filtered.length > visibleCount && (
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

const Home: React.FC = () => {
  const [clickedFeature, setClickedFeature] = useState<any | null>(null);
  const [state, setState] = useState("Andhra Pradesh");
  const [crop, setCrop] = useState("Paddy");
  const [model, setModel] = useState("Semi Physical");
  const [village, setVillage] = useState("");
  const [level, setLevel] = useState<"village" | "district">("village");
  const [districtList, setDistrictList] = useState<string[]>([]);
  const [season, setSeason] = useState("Kharif 2025");
  const [pmtilesUrl, setPmtilesUrl] = useState(
    `${import.meta.env.VITE_REACT_DATA_URL}/pmfby/layers/paddy_yield_gl.pmtiles`
  );
  const [submittedSeason, setSubmittedSeason] = useState(season);
  const [submittedState, setSubmittedState] = useState(state);
  const seasonMap: Record<string, string[]> = {
    Paddy: ["Kharif 2025"],
    Wheat: ["Rabi 2025"],
  };
  const [isStartupDialogOpen, setIsStartupDialogOpen] = useState(true);
  const [isMobileLeftBarOpen, setIsMobileLeftBarOpen] = useState(false);
  const [focusFeature, setFocusFeature] = useState<any | null>(null);
  const desktopMapRef = useRef<{ resetView: () => void }>(null);
  const mobileMapRef = useRef<{ resetView: () => void }>(null);
  const availableStates = cropStateMap[crop] ?? [];


  useEffect(() => {
    const validSeasons = seasonMap[crop];
    if (!validSeasons.includes(season)) {
      setSeason(validSeasons[0]);
    }
  }, [crop]);

  useEffect(() => {
    if (!availableStates.length) return;

    const sortedStates = [...availableStates].sort((a, b) =>
      a.localeCompare(b)
    );

    if (!sortedStates.includes(state)) {
      setState(sortedStates[0]);
    }
  }, [availableStates, state]);



  useEffect(() => {
    setVillage("");
    setClickedFeature(null);
    handleSubmit();
  }, [level]);

  useEffect(() => {
    const handleOpen = () => setIsStartupDialogOpen(true);
    window.addEventListener("openStartupDialog", handleOpen);
    return () => window.removeEventListener("openStartupDialog", handleOpen);
  }, []);

  const handleSubmit = () => {
    setSubmittedSeason(season);
    setSubmittedState(state);

    const baseUrl = import.meta.env.VITE_REACT_DATA_URL;
    const cropLower = crop.toLowerCase();
    const prefix = statePrefixes[state];
    const isValidCropState = cropStateMap[crop]?.includes(state);

    if (prefix && isValidCropState) {
      setPmtilesUrl(
        `${baseUrl}/pmfby/layers/${level}/${cropLower}/${prefix}_${cropLower}${cropLower === "paddy" ? "" : "_yield"}_${level}.pmtiles`
      );
    } else {
      console.warn(
        `No matching ${level === "district" ? "District " : ""}PMTiles found for selection`
      );
    }
    setClickedFeature(null);
  };

  const renderFilterForm = (onCloseMobile?: () => void) => (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 block">
          State
        </label>
        <DropdownField
          label="State"
          value={state}
          onChange={setState}
          options={availableStates}
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 block">
          Select Boundary
        </label>
        <div className="flex bg-gray-100 dark:bg-muted p-1 rounded-md border border-gray-200 dark:border-border">
          <button
            type="button"
            onClick={() => setLevel("village")}
            className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-all duration-200 cursor-pointer ${level === "village"
              ? "bg-white dark:bg-card text-[#C47B55] hc:text-[#AB613B] shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hc:text-gray-600 hc:hover:text-gray-800"
              }`}
          >
            Village (IU)
          </button>
          <button
            type="button"
            onClick={() => setLevel("district")}
            className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-all duration-200 cursor-pointer ${level === "district"
              ? "bg-white dark:bg-card text-[#C47B55] hc:text-[#AB613B] shadow-sm"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hc:text-gray-600 hc:hover:text-gray-800"
              }`}
          >
            District
          </button>
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 block">
          Crop
        </label>
        <DropdownField
          label="Crop"
          value={crop}
          onChange={setCrop}
          options={["Paddy", "Wheat"]}
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 block">
          Season
        </label>
        <DropdownField
          label="Season"
          value={season}
          onChange={setSeason}
          options={seasonMap[crop]}
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 block">
          Model
        </label>
        <DropdownField
          label="Model"
          value={model}
          onChange={setModel}
          options={["Semi Physical"]}
        />
      </div>

      <Button
        onClick={() => {
          handleSubmit();
          if (onCloseMobile) onCloseMobile();
        }}
        className="w-full text-md bg-[#C47B55] hc:bg-[#AB613B] text-white hover:bg-[#F2E4D9] hover:text-black hover:shadow-md transition-shadow duration-200 mt-4 cursor-pointer"
      >
        Submit
      </Button>
    </div>
  );

  return (
    <div className="relative w-full h-auto mt-[60px] md:mt-[100px] overflow-hidden no-scrollbar px-2 sm:px-4 pb-2 md:pb-4">
      {/* Desktop view */}
      <div className="hidden md:block relative w-full h-[calc(100vh-120px)] mt-[0px]">
        {/* Map */}
        <div className="absolute inset-0 top-0 overflow-hidden">
          <PMTilesMap
            ref={desktopMapRef}
            key={pmtilesUrl}
            onFeatureClick={setClickedFeature}
            searchValue={village}
            pmtilesUrl={pmtilesUrl}
            season={submittedSeason}
            focusFeature={focusFeature}
            onFeaturesLoaded={(features) => {
              if (level === "district") {
                const names = features.map((f: any) => f.dist_name || f.name).filter(Boolean);
                const uniqueNames = Array.from(new Set(names)) as string[];
                setDistrictList(uniqueNames);
              }
            }}
          />
        </div>

        {/* Search container */}
        <div className="absolute top-6 right-6 z-20 w-80 bg-white dark:bg-card shadow-xl rounded-md">
          {level === "village" ? (
            <SearchDropdown
              key={submittedState}
              datasetKey={submittedState.toLowerCase() as any}
              value={village}
              onChange={(val: string) => setVillage(val)}
            />
          ) : (
            <DistrictSearchDropdown
              options={districtList}
              value={village}
              onChange={(val: string) => setVillage(val)}
            />
          )}
        </div>

        {/* Right panel */}
        <SideDrawer
          clickedFeature={clickedFeature}
          season={submittedSeason}
          state={submittedState}
          level={level}
          onClose={() => {
            setFocusFeature(null);
            setClickedFeature(null);
            setVillage("");
            desktopMapRef.current?.resetView();
            mobileMapRef.current?.resetView();
          }}
        />

        {/* Left panel */}
        <div className="relative w-[318px] rounded-2xl p-4 ml-2 transition-all duration-500">
          <Card className="rounded-md shadow-lg bg-white/90 dark:bg-card/90 border dark:border-border backdrop-blur-md flex flex-col mt-2 max-h-[calc(100vh-310px)]">
            <CardContent className="p-4 flex-1 overflow-y-auto">
              {renderFilterForm()}
            </CardContent>
          </Card>
        </div>

        {/* Desktop Legend */}
        <div
          className="absolute left-6 -bottom-9 transform -translate-y-1/2 z-50 p-1 rounded-md shadow-lg backdrop-blur-md bg-white/75 dark:bg-card/85 border border-white/30 dark:border-border text-black dark:text-foreground"
          style={{
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            pointerEvents: "none",
            width: "285px",
          }}
        >
          <div className="flex flex-col p-5">
            <p className="text-sm mb-5 text-black dark:text-foreground">AVERAGE YIELD</p>
            <div className="flex items-center w-full space-x-3">
              <div className="flex flex-col items-center">
                <div
                  className="w-4 h-3"
                  style={{ backgroundColor: "#A5A5A5", borderRadius: "3px" }}
                  title="N/A"
                ></div>
                <span className="text-xs mt-1 text-black dark:text-foreground">N/A</span>
              </div>
              <div className="flex-1 flex flex-col">
                <div
                  className="h-3 rounded"
                  style={{
                    background: `linear-gradient(to right, 
                    #FFE5D9 0%, 
                    #FFCCB3 20%, 
                    #FFB38C 40%, 
                    #FF9966 60%, 
                    #FF7F3F 80%, 
                    #B3421D 100%)`,
                  }}
                />
                <div className="flex justify-between text-xs mt-1 text-black dark:text-foreground">
                  <span>Low</span>
                  <span>High</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile view */}
      <div className="block md:hidden relative w-full flex flex-col">
        {/* Mobile Map Container */}
        <div className="relative w-full mt-2 h-[calc(100dvh-80px)] min-h-[400px] overflow-hidden rounded-xl border shadow-sm">
          <PMTilesMap
            ref={mobileMapRef}
            key={pmtilesUrl + "-mobile"}
            onFeatureClick={setClickedFeature}
            searchValue={village}
            pmtilesUrl={pmtilesUrl}
            season={submittedSeason}
            focusFeature={focusFeature}
            onFeaturesLoaded={(features) => {
              if (level === "district") {
                const names = features.map((f: any) => f.dist_name || f.name).filter(Boolean);
                const uniqueNames = Array.from(new Set(names)) as string[];
                setDistrictList(uniqueNames);
              }
            }}
          />

          {/* Top Control Bar on map: Filters & Search */}
          <div className="absolute top-3 left-3 right-3 z-20 flex items-center space-x-2">
            <button
              onClick={() => setIsMobileLeftBarOpen(true)}
              className="flex items-center space-x-1.5 bg-white dark:bg-card dark:text-foreground dark:border-border px-3 h-10 rounded-md shadow-md border text-xs font-semibold hover:bg-gray-50 dark:hover:bg-accent cursor-pointer shrink-0"
            >
              <SlidersHorizontal size={16} />
              <span>Filters</span>
            </button>

            <div className="flex-1 min-w-0 bg-white dark:bg-card shadow-md rounded-md [&_button]:h-10">
              {level === "village" ? (
                <SearchDropdown
                  key={submittedState}
                  datasetKey={submittedState.toLowerCase() as any}
                  value={village}
                  onChange={(val: string) => setVillage(val)}
                />
              ) : (
                <DistrictSearchDropdown
                  options={districtList}
                  value={village}
                  onChange={(val: string) => setVillage(val)}
                />
              )}
            </div>
          </div>

          {/* SideDrawer for selected feature info */}
          <SideDrawer
            clickedFeature={clickedFeature}
            season={submittedSeason}
            state={submittedState}
            level={level}
            onClose={() => {
              setFocusFeature(null);
              setClickedFeature(null);
              setVillage("");
              desktopMapRef.current?.resetView();
              mobileMapRef.current?.resetView();
            }}
          />

          {/* Mobile Legend on bottom left */}
          <div
            className="absolute left-3 bottom-3 z-20 p-2.5 rounded-md shadow-md backdrop-blur-md bg-white/85 dark:bg-card/85 border border-white/40 dark:border-border text-black dark:text-foreground"
            style={{
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              pointerEvents: "none",
              width: "210px",
            }}
          >
            <div className="flex flex-col">
              <p className="text-[10px] font-semibold mb-1 text-black dark:text-foreground tracking-wider">
                AVERAGE YIELD
              </p>
              <div className="flex items-center w-full space-x-2">
                <div className="flex flex-col items-center">
                  <div
                    className="w-3.5 h-2.5"
                    style={{ backgroundColor: "#A5A5A5", borderRadius: "2px" }}
                    title="N/A"
                  ></div>
                  <span className="text-[9px] mt-0.5 text-black dark:text-foreground">N/A</span>
                </div>
                <div className="flex-1 flex flex-col">
                  <div
                    className="h-2 rounded"
                    style={{
                      background: `linear-gradient(to right, 
                      #FFE5D9 0%, 
                      #FFCCB3 20%, 
                      #FFB38C 40%, 
                      #FF9966 60%, 
                      #FF7F3F 80%, 
                      #B3421D 100%)`,
                    }}
                  />
                  <div className="flex justify-between text-[9px] mt-0.5 text-black dark:text-foreground">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Left Bar Drawer Modal */}
        {isMobileLeftBarOpen && (
          <div className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-sm md:hidden">
            <div className="w-[85vw] max-w-[320px] bg-white dark:bg-card dark:text-foreground h-full shadow-2xl p-4 overflow-y-auto flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 mb-4 border-b dark:border-border">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-foreground">Select Options</h3>
                  <button
                    onClick={() => setIsMobileLeftBarOpen(false)}
                    className="p-1 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-accent"
                  >
                    <X size={20} />
                  </button>
                </div>
                {renderFilterForm(() => setIsMobileLeftBarOpen(false))}
              </div>
            </div>
            <div className="flex-1" onClick={() => setIsMobileLeftBarOpen(false)} />
          </div>
        )}
      </div>

      <Dialog open={isStartupDialogOpen} onOpenChange={setIsStartupDialogOpen}>
        <DialogContent className="!w-[75vw] !max-w-none h-auto max-sm:!w-[90vw] max-sm:!h-[90vh] rounded-xl p-0 flex flex-col overflow-hidden [&>button]:hidden border-0 dark:bg-[#202228] dark:border dark:border-gray-700">
          <div className="relative w-full h-[180px] sm:h-[200px]">
            <img
              src={coverImg}
              alt="cover image"
              className="w-full h-full object-cover rounded-t-xl"
            />
            <div className="absolute inset-0 bg-[#c47c555a] rounded-t-xl flex flex-col justify-between p-4 sm:p-5">
              <div className="flex items-center justify-between w-full">
                <img
                  src={DicraLogo}
                  className="h-8 sm:h-11 w-auto object-contain"
                  alt="DICRA NABARD UNDP Logo"
                />
                <DialogClose asChild>
                  <button
                    className="p-2 rounded-full bg-white/80 hover:bg-white shadow cursor-pointer"
                    aria-label="Close dialog"
                  >
                    <X size={20} className="text-gray-800" />
                  </button>
                </DialogClose>
              </div>
              <h1 className="text-white text-xl sm:text-2xl md:text-[38px] font-semibold leading-tight">
                Yield Estimation System
              </h1>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 text-justify leading-relaxed text-gray-600 dark:text-gray-300">
            <span className="font-normal text-[16px] sm:text-[14px] md:text-[16px] lg:text-[18px] leading-[26px] mb-4 text-justify">
              <p className=" mb-6">
                DiCRA, in collaboration with NABARD and PMFBY, has developed the
                Yield Estimation Portal - a platform that provides predictive
                insights and trend analyses for a variety of crops across
                multiple seasons in India.
              </p>
              <p>
                At present, the portal hosts a few yield estimation models for
                selected crops and seasons, with plans to gradually expand
                coverage to include more crops and regions in the near future.
              </p>
            </span>
          </div>
          <DialogFooter className="border-t dark:border-gray-700 px-6 py-4">
            <div className="flex flex-col sm:flex-row justify-center items-center w-full gap-4">
              <DialogClose asChild>
                <Button
                  className="w-full sm:w-auto cursor-pointer
                      hover:bg-[#F2E4D9] hover:text-black text-white h-[50px] px-6 bg-[#C47B55] hc:bg-[#AB613B]"
                  onClick={() => setIsStartupDialogOpen(false)}
                >
                  Explore
                </Button>
              </DialogClose>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default Home;
