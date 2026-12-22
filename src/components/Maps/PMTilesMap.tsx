/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  useEffect,
  useRef,
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle,
} from "react";
import Map, { NavigationControl } from "react-map-gl/maplibre";
import * as maplibregl from "maplibre-gl";
import { Map as MapLibreMap } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { Protocol } from "pmtiles";
import type { MapLayerMouseEvent } from "maplibre-gl";
// import { GitCompareArrows } from "lucide-react";
import home from "../../assets/images/common/home.svg";
import { useTheme } from "../../hooks/use-theme";
import {
  switchBasemapStyle,
  LIGHT_BASEMAP_STYLE,
  DARK_BASEMAP_STYLE,
} from "./Basemap/switchBasemapStyle";

// Configure MapLibre web worker for Vite
maplibregl.setWorkerUrl(workerUrl);

// Initialize PMTiles protocol globally once
const protocol = new Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

// [west, south, east, north], flat form is accepted by both react-map-gl's
// maxBounds prop and maplibre's setMaxBounds; the nested form is not.
const INDIA_MAX_BOUNDS: [number, number, number, number] = [
  65.742188, 3.250209, 99.228516, 37.788081,
];

// maplibre's protocol registry is global, but this component is rendered up to
// three times (desktop, mobile, compare) and Home remounts it on every tileset
// change via key={pmtilesUrl}. Registering per instance meant an unmounting copy
// ran removeProtocol("pmtiles") while another copy was still using it, leaving
// pmtiles:// unresolvable - the map then requested nothing at all and failed
// silently, so changing state showed an empty map. Register once, never remove.
let pmtilesProtocolRegistered = false;
function registerPmtilesProtocol() {
  if (pmtilesProtocolRegistered) return;
  maplibregl.addProtocol("pmtiles", new Protocol().tile);
  pmtilesProtocolRegistered = true;
}

interface PMTilesMapProps {
  onFeatureClick: (props: any) => void;
  searchValue?: string;
  pmtilesUrl: string;
  season: string;
  focusFeature?: any;
  onFeaturesLoaded?: (features: any[]) => void;
}

const PMTilesMap = forwardRef<{ resetView: () => void }, PMTilesMapProps>(
  ({ onFeatureClick, searchValue, pmtilesUrl: propPmtilesUrl, season, focusFeature, onFeaturesLoaded }, ref) => {
    const mapRef = useRef<MapLibreMap | null>(null);
    const [mapReady, setMapReady] = useState(false);
    const [selectedUid, setSelectedUid] = useState<string | null>(null);
    const [allFeatures, setAllFeatures] = useState<any[]>([]);
    const initializedKeyRef = useRef<string>("");
    const [dynamicStops, setDynamicStops] = useState<any[]>([]);

    const pmtilesUrl = propPmtilesUrl;

    const year = season.split(" ")[1];
    const yieldField = `yield_${year}`;
    // const areayieldField = isPaddy ? `areayield_${year}` : `yield_${year}`;


    // The pmtiles protocol is registered once for the module, not per instance -
    // see registerPmtilesProtocol above for why unregistering it broke state changes.
    useEffect(registerPmtilesProtocol, []);

    const onFeaturesLoadedRef = useRef(onFeaturesLoaded);
    useEffect(() => {
      onFeaturesLoadedRef.current = onFeaturesLoaded;
    }, [onFeaturesLoaded]);

    useEffect(() => {
      initializedKeyRef.current = "";
      if (!mapReady || !mapRef.current) return;
      const map = mapRef.current;
      const updateFeatures = () => {
        const currentKey = pmtilesUrl + "_" + yieldField;
        if (initializedKeyRef.current === currentKey) return;
        const features = map.querySourceFeatures("yield_data", {
          sourceLayer: "zcta",
        });

        if (features.length === 0) return;
        // Mark as initialized for this combination
        initializedKeyRef.current = currentKey;
        // Report features
        if (onFeaturesLoadedRef.current) {
          const propsList = features.map((f) => f.properties).filter(Boolean);
          onFeaturesLoadedRef.current(propsList);
        }
        setAllFeatures(features);
        // Calculate stops
        const yields = features
          .map((f) => Number(f.properties?.[yieldField]))
          .filter((v) => !isNaN(v) && v !== null && v !== undefined);
        if (yields.length > 0) {
          const minYield = Math.min(...yields);
          const maxYield = Math.max(...yields);
          if (maxYield > minYield) {
            const colors = [
              "#FFE5D9",
              "#FFCCB3",
              "#FFB38C",
              "#FF9966",
              "#FF7F3F",
              "#FF6633",
              "#E6552B",
              "#CC4C24",
              "#B3421D",
              "#C47B55"
            ];

            const step = (maxYield - minYield) / 9;
            const newStops: any[] = [];
            for (let i = 0; i <= 9; i++) {
              newStops.push(minYield + i * step);
              newStops.push(colors[i]);
            }
            setDynamicStops(newStops);
          } else {
            const newStops = [
              minYield - 1, "#FFE5D9",
              minYield, "#FFE5D9",
              minYield + 1, "#FFE5D9"
            ];
            setDynamicStops(newStops);
          }
        }
      };
      map.on("idle", updateFeatures);
      map.on("sourcedata", updateFeatures);
      updateFeatures();
      return () => {
        map.off("idle", updateFeatures);
        map.off("sourcedata", updateFeatures);
      };
    }, [mapReady, pmtilesUrl, yieldField]);

    // Reset selection on PMTiles change
    useEffect(() => {
      if (!mapReady || !mapRef.current) return;
      const map = mapRef.current;
      setSelectedUid(null);
      setAllFeatures([]);
      const nativeMap = typeof (map as any).getMap === "function" ? (map as any).getMap() : map;
      if (nativeMap.getLayer("polygon-highlight")) {
        nativeMap.setFilter("polygon-highlight", ["==", "fid", ""]);
      }
    }, [pmtilesUrl]);

    const getFitBoundsPadding = () => {
      if (typeof window !== "undefined" && window.innerWidth < 768) {
        return { top: 64, bottom: 96, left: 20, right: 20 };
      }
      return 100;
    };

    // Auto-fit bounds for specific states
    useEffect(() => {
      if (!mapReady || !mapRef.current) return;
      const map = mapRef.current;
      const padding = getFitBoundsPadding();
      if (pmtilesUrl.includes("_tl") || pmtilesUrl.includes("tl_")) {
        map.fitBounds(
          [
            [77.189941, 15.81692],
            [81.373901, 19.947503],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_mh") || pmtilesUrl.includes("mh_")) {
        map.fitBounds(
          [
            [72.509766, 15.538376],
            [81.437988, 22.016588],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_gj") || pmtilesUrl.includes("gj_")) {
        map.fitBounds(
          [
            [68.195801, 20.420235],
            [74.765624, 24.979366],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_up") || pmtilesUrl.includes("up_")) {
        map.fitBounds(
          [
            [77.05, 23.86],
            [84.65, 31.47],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_wb") || pmtilesUrl.includes("wb_")) {
        map.fitBounds(
          [
            [85.8, 21.5],
            [89.9, 27.2],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_pj") || pmtilesUrl.includes("pj_")) {
        map.fitBounds(
          [
            [73.8, 29.5],
            [76.9, 32.5],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_ch") || pmtilesUrl.includes("ch_")) {
        map.fitBounds(
          [
            [80.2, 17.7],
            [84.4, 24.1],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_od") || pmtilesUrl.includes("od_")) {
        map.fitBounds(
          [
            [81.4, 17.5],
            [87.5, 22.5],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_bh") || pmtilesUrl.includes("bh_")) {
        map.fitBounds(
          [
            [83.3, 24.3],
            [88.3, 27.5],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_ap") || pmtilesUrl.includes("ap_")) {
        map.fitBounds(
          [
            [76.7, 12.6],
            [84.7, 19.1],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_mp") || pmtilesUrl.includes("mp_")) {
        map.fitBounds(
          [
            [74.0, 21.1],
            [82.8, 26.9],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_tn") || pmtilesUrl.includes("tn_")) {
        map.fitBounds(
          [
            [76.2, 8.0],
            [80.3, 13.6],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_rj") || pmtilesUrl.includes("rj_")) {
        map.fitBounds(
          [
            [69.5, 23.0],
            [78.3, 30.2],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_hr") || pmtilesUrl.includes("hr_")) {
        map.fitBounds(
          [
            [74.4, 27.6],
            [77.6, 30.9],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_as") || pmtilesUrl.includes("as_")) {
        map.fitBounds(
          [
            [89.7, 24.1],
            [96.1, 28.3],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_ka") || pmtilesUrl.includes("ka_") || pmtilesUrl.includes("_kr") || pmtilesUrl.includes("kr_")) {
        map.fitBounds(
          [
            [74.0, 11.5],
            [78.6, 18.5],
          ],
          { padding, duration: 1000 }
        );
      }
    }, [pmtilesUrl, mapReady]);

    // Focus on selected feature
    useEffect(() => {
      if (!mapReady || !mapRef.current || !focusFeature) return;
      const map = mapRef.current;
      if (focusFeature.geometry?.type === "Polygon") {
        const coordinates = focusFeature.geometry.coordinates[0];
        const lats = coordinates.map((c: number[]) => c[1]);
        const lons = coordinates.map((c: number[]) => c[0]);
        map.fitBounds(
          [
            [Math.min(...lons), Math.min(...lats)],
            [Math.max(...lons), Math.max(...lats)],
          ],
          { padding: 40, maxZoom: 11, duration: 1000 }
        );
      }
    }, [focusFeature, mapReady]);

    // Search and zoom to village or district
    useEffect(() => {
      if (!searchValue || allFeatures.length === 0) return;

      const isDistrict = pmtilesUrl.includes("district");
      let searchFid = "";
      let searchNameStr = searchValue.toString();

      if (!isDistrict && searchValue.toString().includes("|")) {
        const parts = searchValue.toString().split("|");
        searchFid = parts[0];
        searchNameStr = parts.slice(1).join("|");
      }

      const cleanSearch = searchNameStr.toLowerCase().replace(/[^a-z0-9]/g, "");

      const match = allFeatures.find((f) => {
        const props = f.properties || {};
        if (isDistrict) {
          const nameVal = props.dist_name || props.name || props.DISTRICT;
          const cleanName = nameVal?.toString().toLowerCase().replace(/[^a-z0-9]/g, "");
          return cleanName === cleanSearch;
        } else {
          if (searchFid && props.fid?.toString() === searchFid) {
            return true;
          }
          const nameVal = props.town_village_name || props.name || props.rua || props.VILLAGE;
          const cleanName = nameVal?.toString().toLowerCase().replace(/[^a-z0-9]/g, "");
          return cleanName === cleanSearch;
        }
      });

      if (match) {
        const props = match.properties!;
        const clickedUid = props.fid;
        setSelectedUid(clickedUid);
        onFeatureClick(props);
        if (match.geometry?.type === "Polygon" || match.geometry?.type === "MultiPolygon") {
          let lats: number[] = [];
          let lons: number[] = [];

          if (match.geometry.type === "Polygon") {
            const coordinates = match.geometry.coordinates[0];
            lats = coordinates.map((c: number[]) => c[1]);
            lons = coordinates.map((c: number[]) => c[0]);
          } else {
            match.geometry.coordinates.forEach((poly: any) => {
              poly[0].forEach((c: number[]) => {
                lons.push(c[0]);
                lats.push(c[1]);
              });
            });
          }

          mapRef.current!.fitBounds(
            [
              [Math.min(...lons), Math.min(...lats)],
              [Math.max(...lons), Math.max(...lats)],
            ],
            { padding: 40, maxZoom: 11, duration: 1000 }
          );
        }
      } else {
        console.warn("No polygon found for:", searchValue);
      }
    }, [searchValue, allFeatures]);

    const colorStops = pmtilesUrl.includes("paddy")
      ? [
        1, "#FFE5D9",
        2, "#FFCCB3",
        3, "#FFB38C",
        4, "#FF9966",
        5, "#FF7F3F",
        6, "#FF6633",
        7, "#E6552B",
        8, "#CC4C24",
        9, "#B3421D",
        10, "#C47B55",
      ]
      : pmtilesUrl.includes("district")
        ? [
          5000,
          "#FFE5D9",
          10000,
          "#FFCCB3",
          15000,
          "#FFB38C",
          20000,
          "#FF9966",
          25000,
          "#FF7F3F",
          30000,
          "#FF6633",
          35000,
          "#E6552B",
          40000,
          "#CC4C24",
          45000,
          "#B3421D",
          50000,
          "#C47B55",
        ]
        : pmtilesUrl.includes("tl_paddy_yield")
          ? [
            0,
            "#FFE5D9",
            1,
            "#FFCCB3",
            2,
            "#FFB38C",
            3,
            "#FF9966",
            4,
            "#FF7F3F",
            5,
            "#FF6633",
            6,
            "#E6552B",
            7,
            "#CC4C24",
            8,
            "#B3421D",
            9,
            "#C47B55",
          ]
          : [
            0,
            "#FFE5D9",
            2,
            "#FFCCB3",
            4,
            "#FFB38C",
            6,
            "#FF9966",
            8,
            "#FF7F3F",
            10,
            "#FF6633",
            12,
            "#E6552B",
            14,
            "#CC4C24",
            16,
            "#B3421D",
            18,
            "#C47B55",
          ];

    // Expose resetView to parent
    const resetView = () => {
      if (!mapRef.current) return;
      const map = mapRef.current;

      setTimeout(() => {
        if (mapRef.current) {
          const m = mapRef.current;
          const nativeMap = typeof (m as any).getMap === "function" ? (m as any).getMap() : m;
          if (nativeMap && typeof nativeMap.resize === "function") {
            nativeMap.resize();
          }
        }
      }, 100);

      const padding = getFitBoundsPadding();
      if (pmtilesUrl.includes("_tl") || pmtilesUrl.includes("tl_")) {
        map.fitBounds(
          [
            [77.189941, 15.81692],
            [81.373901, 19.947503],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_mh") || pmtilesUrl.includes("mh_")) {
        map.fitBounds(
          [
            [72.509766, 15.538376],
            [81.437988, 22.016588],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_gj") || pmtilesUrl.includes("gj_")) {
        map.fitBounds(
          [
            [68.195801, 20.420235],
            [74.765624, 24.979366],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_up") || pmtilesUrl.includes("up_")) {
        map.fitBounds(
          [
            [77.05, 23.86],
            [84.65, 31.47],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_wb") || pmtilesUrl.includes("wb_")) {
        map.fitBounds(
          [
            [85.8, 21.5],
            [89.9, 27.2],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_pj") || pmtilesUrl.includes("pj_")) {
        map.fitBounds(
          [
            [73.8, 29.5],
            [76.9, 32.5],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_ch") || pmtilesUrl.includes("ch_")) {
        map.fitBounds(
          [
            [80.2, 17.7],
            [84.4, 24.1],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_od") || pmtilesUrl.includes("od_")) {
        map.fitBounds(
          [
            [81.4, 17.5],
            [87.5, 22.5],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_bh") || pmtilesUrl.includes("bh_")) {
        map.fitBounds(
          [
            [83.3, 24.3],
            [88.3, 27.5],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_ap") || pmtilesUrl.includes("ap_")) {
        map.fitBounds(
          [
            [76.7, 12.6],
            [84.7, 19.1],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_mp") || pmtilesUrl.includes("mp_")) {
        map.fitBounds(
          [
            [74.0, 21.1],
            [82.8, 26.9],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_tn") || pmtilesUrl.includes("tn_")) {
        map.fitBounds(
          [
            [76.2, 8.0],
            [80.3, 13.6],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_rj") || pmtilesUrl.includes("rj_")) {
        map.fitBounds(
          [
            [69.5, 23.0],
            [78.3, 30.2],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_hr") || pmtilesUrl.includes("hr_")) {
        map.fitBounds(
          [
            [74.4, 27.6],
            [77.6, 30.9],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_as") || pmtilesUrl.includes("as_")) {
        map.fitBounds(
          [
            [89.7, 24.1],
            [96.1, 28.3],
          ],
          { padding, duration: 1000 }
        );
      } else if (pmtilesUrl.includes("_ka") || pmtilesUrl.includes("ka_") || pmtilesUrl.includes("_kr") || pmtilesUrl.includes("kr_")) {
        map.fitBounds(
          [
            [74.0, 11.5],
            [78.6, 18.5],
          ],
          { padding, duration: 1000 }
        );
      } else {
        map.flyTo({ center: [75.7139, 18.7515], zoom: 6, duration: 1000 });
      }

      setSelectedUid(null);
      const nativeMap = typeof (map as any).getMap === "function" ? (map as any).getMap() : map;
      if (nativeMap.getLayer("polygon-highlight")) {
        nativeMap.setFilter("polygon-highlight", ["==", "fid", ""]);
      }
    };
    // Expose clearHighlight separately
    const clearHighlight = () => {
      setSelectedUid(null);
      if (!mapRef.current) return;
      const map = mapRef.current;
      const nativeMap = typeof (map as any).getMap === "function" ? (map as any).getMap() : map;
      if (nativeMap.getLayer("polygon-highlight")) {
        nativeMap.setFilter("polygon-highlight", ["==", "fid", ""]);
      }
    };

    useImperativeHandle(ref, () => ({ resetView, clearHighlight }));

    const { theme } = useTheme();
    const prevThemeRef = useRef(theme);

    useEffect(() => {
      if (!mapReady || !mapRef.current) return;
      if (prevThemeRef.current === theme) return;
      prevThemeRef.current = theme;

      const map = mapRef.current;
      const nativeMap =
        typeof (map as any).getMap === "function" ? (map as any).getMap() : map;
      switchBasemapStyle(nativeMap, theme === "dark");
    }, [theme, mapReady]);

    const activeBasemap =
      theme === "dark" ? DARK_BASEMAP_STYLE : LIGHT_BASEMAP_STYLE;

    const mapStyle = useMemo(() => {
      return {
        ...activeBasemap,
        sources: {
          ...activeBasemap.sources,
          yield_data: {
            type: "vector",
            url: `pmtiles://${pmtilesUrl}`,
          },
        },
        layers: [
          ...(activeBasemap.layers || []),
          {
            id: "polygon-fill",
            type: "fill",
            source: "yield_data",
            "source-layer": "zcta",
            paint: {
              "fill-color": [
                "case",
                ["!", ["has", yieldField]],
                "#999999",
                ["==", ["to-number", ["get", yieldField]], 0],
                "#999999",
                [
                  "interpolate",
                  ["linear"],
                  ["to-number", ["get", yieldField]],
                  ...(dynamicStops.length > 0 ? dynamicStops : colorStops),
                ],
              ],
              "fill-opacity": 0.8,
            },
          },
          {
            id: "polygon-highlight",
            type: "line",
            source: "yield_data",
            "source-layer": "zcta",
            paint: {
              "line-color": "#ff0000",
              "line-width": 1.5,
            },
            filter: ["==", "fid", selectedUid ?? ""],
          },
        ],
      };
    }, [activeBasemap, pmtilesUrl, yieldField, dynamicStops, colorStops, selectedUid]);

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

    return (
      <div className="w-full h-full min-h-[400px] relative [&_.maplibregl-ctrl-bottom-right]:bottom-4 md:[&_.maplibregl-ctrl-bottom-right]:bottom-0">
        <Map
          mapLib={maplibregl}
          ref={mapRef as any}
          minZoom={4}
          maxZoom={isMobile ? 12 : undefined}
          maxBounds={INDIA_MAX_BOUNDS}
          onLoad={(e: { target: MapLibreMap }) => {
            setMapReady(true);
            const map = e.target;
            map.setMaxBounds(INDIA_MAX_BOUNDS);
            map.resize();

            map.on("mouseenter", "polygon-fill", () => {
              map.getCanvas().style.cursor = "pointer";
            });
            map.on("mouseleave", "polygon-fill", () => {
              map.getCanvas().style.cursor = "";
            });

            map.on("click", "polygon-fill", (event: MapLayerMouseEvent) => {
              if (event.features?.length) {
                const feature = event.features[0];
                const props = feature.properties!;
                const clickedUid = props.fid;
                setSelectedUid(clickedUid);
                onFeatureClick(props);
                // console.log("clicked",clickedUid)
                if (feature.geometry?.type === "Polygon" || feature.geometry?.type === "MultiPolygon") {
                  let lats: number[] = [];
                  let lons: number[] = [];

                  if (feature.geometry.type === "Polygon") {
                    const coordinates = feature.geometry.coordinates[0];
                    lats = coordinates.map((c: number[]) => c[1]);
                    lons = coordinates.map((c: number[]) => c[0]);
                  } else {
                    feature.geometry.coordinates.forEach((poly: any) => {
                      poly[0].forEach((c: number[]) => {
                        lons.push(c[0]);
                        lats.push(c[1]);
                      });
                    });
                  }

                  map.fitBounds(
                    [
                      [Math.min(...lons), Math.min(...lats)],
                      [Math.max(...lons), Math.max(...lats)],
                    ],
                    { padding: 40, maxZoom: 11, duration: 1000 }
                  );
                }
              }
            });
          }}
          attributionControl={false}
          initialViewState={{
            longitude: 75.7139,
            latitude: 18.7515,
            zoom: 6,
          }}
          mapStyle={mapStyle}
        >
          <NavigationControl position="bottom-right" style={{ marginRight: "0.75rem", marginBottom: "calc(0.75rem + 5px)" }} />
        </Map>


        {/* Reset View Button */}
        <button
          onClick={resetView}
          className="absolute z-20 right-3 sm:right-6 bottom-[128px] md:bottom-[127px] bg-white p-0.5 text-sm rounded-sm shadow-2xl flex items-center justify-center hover:bg-gray-100 cursor-pointer border-gray-200 dark:border-white border-2 w-[30px] h-[30px]"
        >
          <img src={home} className="w-6" alt="Reset view" />
        </button>
        <a
          href="https://docs.google.com/forms/d/1UDcwEoslRA3NkTDyGzV1QKtUglV9wQndXqCUAmBeef0/viewform?edit_requested=true&pli=1"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute right-3 bottom-2 md:fixed md:right-5 text-xs md:bottom-6 z-30 text-muted-foreground/80 hover:text-[#C47B55] underline underline-offset-2 transition-colors bg-background/60 backdrop-blur-[2px] px-1.5 py-0.5 rounded select-none cursor-pointer"
        >
          Report Issue
        </a>
      </div>
    );
  }
);

export default PMTilesMap;
