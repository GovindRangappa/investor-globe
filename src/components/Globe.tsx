"use client";

import { useEffect, useRef, useState } from "react";
import {
  eventCategories,
  type EventCategory,
  type WorldEvent,
} from "@/data/worldEvents";
import EventDetailsPanel from "@/components/EventDetailsPanel";
import EventCategoryFilter from "@/components/EventCategoryFilter";
import RegionNewsPanel from "@/components/RegionNewsPanel";
import { regions, type RegionId } from "@/data/regions";
import {
  buildPolygonHierarchy,
  groupRegionLandEntityIds,
  REGION_LAND_ENTITY_PREFIX,
  regionIdFromEntityId,
  regionLandParts,
} from "@/lib/regionLand";
import { haloAsset, resolveEventGraphic } from "@/lib/eventGraphics";
import { useWorldEvents } from "@/hooks/useWorldEvents";
import "cesium/Build/Cesium/Widgets/widgets.css";

const REGION_BASE_ALPHA = 0.12;
const REGION_HOVER_ALPHA = 0.34;

declare global {
  interface Window {
    CESIUM_BASE_URL?: string;
  }
}

export default function Globe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cesiumRef = useRef<typeof import("cesium") | null>(null);
  const eventsDataSourceRef =
    useRef<import("cesium").CustomDataSource | null>(null);
  const pinBuilderRef = useRef<import("cesium").PinBuilder | null>(null);
  const eventMapRef = useRef<Map<string, WorldEvent>>(new Map());
  const regionsDataSourceRef =
    useRef<import("cesium").CustomDataSource | null>(null);
  const haloDataSourceRef =
    useRef<import("cesium").CustomDataSource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<WorldEvent | null>(null);
  const [activeCategories, setActiveCategories] = useState<Set<EventCategory>>(
    () => new Set(eventCategories)
  );
  const [showRegions, setShowRegions] = useState(true);
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | null>(
    null
  );
  const {
    events,
    status: eventStatus,
    error: eventsError,
    lastUpdated,
    geocoding,
    refresh,
  } = useWorldEvents();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Cesium resolves its workers/assets relative to this base URL.
    // The assets are copied into /public/cesium by scripts/copy-cesium.mjs.
    window.CESIUM_BASE_URL = "/cesium";

    let viewer: import("cesium").Viewer | undefined;
    let clickHandler: import("cesium").ScreenSpaceEventHandler | undefined;
    let hoverHandler: import("cesium").ScreenSpaceEventHandler | undefined;
    let disposed = false;

    (async () => {
      try {
        const Cesium = await import("cesium");
        cesiumRef.current = Cesium;

        const token = process.env.NEXT_PUBLIC_CESIUM_ION_TOKEN;
        const hasToken = Boolean(token && token.trim());
        if (hasToken) {
          Cesium.Ion.defaultAccessToken = token!.trim();
        }

        if (disposed) return;

        const viewerOptions: import("cesium").Viewer.ConstructorOptions = {
          // Bloomberg-minimal: hide the default widget chrome, keep only the globe.
          animation: false,
          timeline: false,
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          fullscreenButton: false,
          selectionIndicator: false,
          infoBox: false,
          creditContainer: document.createElement("div"),
        };

        // Without an Ion token, fall back to open imagery (OpenStreetMap) so the
        // globe still renders. With a token, Cesium's default Ion world imagery
        // (much higher quality) is used automatically.
        if (!hasToken) {
          viewerOptions.baseLayer = new Cesium.ImageryLayer(
            new Cesium.OpenStreetMapImageryProvider({
              url: "https://tile.openstreetmap.org/",
            })
          );
        }

        viewer = new Cesium.Viewer(container, viewerOptions);

        // Dark space backdrop and subtle atmosphere for a premium feel.
        const scene = viewer.scene;
        scene.backgroundColor = Cesium.Color.fromCssColorString("#05070d");
        scene.skyAtmosphere.show = true;
        scene.globe.enableLighting = false;
        scene.globe.baseColor = Cesium.Color.fromCssColorString("#0b1220");

        // Smooth, intuitive rotate + zoom.
        const controller = scene.screenSpaceCameraController;
        controller.minimumZoomDistance = 800_000;
        controller.maximumZoomDistance = 35_000_000;

        // A gentle starting vantage point.
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(10, 20, 28_000_000),
        });

        // Region overlay layer (added first so event pins render on top).
        const regionsDataSource = new Cesium.CustomDataSource("regions");
        regionsDataSourceRef.current = regionsDataSource;
        const regionColors = new Map<RegionId, import("cesium").Color>();

        for (const region of regions) {
          regionColors.set(
            region.id,
            Cesium.Color.fromCssColorString(region.color)
          );
        }

        const regionLandEntityIds = groupRegionLandEntityIds(regionLandParts);

        for (const part of regionLandParts) {
          const hierarchy = buildPolygonHierarchy(Cesium, part.rings);
          const baseColor = regionColors.get(part.regionId);
          if (!hierarchy || !baseColor) continue;

          regionsDataSource.entities.add({
            id: `${REGION_LAND_ENTITY_PREFIX}${part.id}`,
            name: part.regionId,
            polygon: {
              hierarchy,
              material: new Cesium.ColorMaterialProperty(
                baseColor.withAlpha(REGION_BASE_ALPHA)
              ),
              outline: false,
              height: 0,
            },
          });
        }

        await viewer.dataSources.add(regionsDataSource);

        // Pulsing halos sit beneath the event icons (no clustering of their own).
        const haloDataSource = new Cesium.CustomDataSource("event-halos");
        haloDataSourceRef.current = haloDataSource;
        await viewer.dataSources.add(haloDataSource);

        const eventsDataSource = new Cesium.CustomDataSource("world-events");
        eventsDataSourceRef.current = eventsDataSource;
        const pinBuilder = new Cesium.PinBuilder();
        pinBuilderRef.current = pinBuilder;

        const clustering = eventsDataSource.clustering;
        clustering.enabled = true;
        clustering.pixelRange = 30;
        clustering.minimumClusterSize = 2;
        clustering.clusterEvent.addEventListener((clusteredEntities, cluster) => {
          cluster.label.show = true;
          cluster.label.text = `${clusteredEntities.length}`;
          cluster.label.font = "700 16px sans-serif";
          cluster.label.fillColor = Cesium.Color.BLACK;
          cluster.label.outlineColor = Cesium.Color.WHITE.withAlpha(0.9);
          cluster.label.outlineWidth = 2;
          cluster.label.style = Cesium.LabelStyle.FILL_AND_OUTLINE;
          cluster.billboard.show = true;
          cluster.billboard.image = pinBuilder
            .fromColor(Cesium.Color.fromCssColorString("#f59e0b"), 50)
            .toDataURL();
          cluster.billboard.verticalOrigin = Cesium.VerticalOrigin.BOTTOM;
        });

        await viewer.dataSources.add(eventsDataSource);

        clickHandler = new Cesium.ScreenSpaceEventHandler(scene.canvas);
        clickHandler.setInputAction(
          (movement: import("cesium").ScreenSpaceEventHandler.PositionedEvent) => {
            const picked = scene.pick(movement.position, 16, 16);

            // Clicking a cluster returns an array of the clustered entities.
            // Zoom in to expand them into individually selectable pins.
            if (picked && Array.isArray(picked.id)) {
              const clusteredEntities = picked.id as import("cesium").Entity[];
              if (viewer && clusteredEntities.length > 0) {
                void viewer.flyTo(clusteredEntities, {
                  duration: 1,
                  offset: new Cesium.HeadingPitchRange(
                    0,
                    Cesium.Math.toRadians(-90),
                    2_500_000
                  ),
                });
              }
              return;
            }

            const entityId =
              picked?.id && typeof picked.id.id === "string"
                ? picked.id.id
                : null;

            // Event pins take priority over the region layer beneath them.
            if (entityId && eventMapRef.current.has(entityId)) {
              setSelectedEvent(eventMapRef.current.get(entityId) ?? null);
              return;
            }

            if (entityId) {
              const regionId = regionIdFromEntityId(entityId);
              if (regionId) {
                setSelectedRegionId(regionId);
                return;
              }
            }

            setSelectedEvent(null);
          },
          Cesium.ScreenSpaceEventType.LEFT_CLICK
        );

        // Hover: brighten all land polygons in the region under the cursor.
        let hoveredRegionId: RegionId | null = null;
        const setRegionAlpha = (regionId: RegionId | null, alpha: number) => {
          if (!regionId) return;

          const baseColor = regionColors.get(regionId);
          if (!baseColor) return;

          for (const landEntityId of regionLandEntityIds.get(regionId) ?? []) {
            const entity = regionsDataSource.entities.getById(landEntityId);
            if (entity?.polygon) {
              entity.polygon.material = new Cesium.ColorMaterialProperty(
                baseColor.withAlpha(alpha)
              );
            }
          }
        };

        hoverHandler = new Cesium.ScreenSpaceEventHandler(scene.canvas);
        hoverHandler.setInputAction(
          (movement: import("cesium").ScreenSpaceEventHandler.MotionEvent) => {
            if (!regionsDataSource.show) return;

            const picked = scene.pick(movement.endPosition);
            const entityId =
              picked?.id && typeof picked.id.id === "string"
                ? picked.id.id
                : null;
            const overEvent = Boolean(
              entityId && eventMapRef.current.has(entityId)
            );
            const nextRegionId =
              !overEvent && entityId ? regionIdFromEntityId(entityId) : null;
            const overRegion = Boolean(nextRegionId);

            if (nextRegionId === hoveredRegionId) {
              scene.canvas.style.cursor =
                overEvent || overRegion ? "pointer" : "default";
              return;
            }

            if (hoveredRegionId) {
              setRegionAlpha(hoveredRegionId, REGION_BASE_ALPHA);
            }
            if (nextRegionId) {
              setRegionAlpha(nextRegionId, REGION_HOVER_ALPHA);
            }

            hoveredRegionId = nextRegionId;
            scene.canvas.style.cursor =
              overEvent || overRegion ? "pointer" : "default";
          },
          Cesium.ScreenSpaceEventType.MOUSE_MOVE
        );

        if (disposed) return;
        setReady(true);
      } catch (err) {
        console.error("[Globe] Failed to initialize Cesium viewer", err);
        setError(
          err instanceof Error ? err.message : "Failed to initialize the globe."
        );
      }
    })();

    return () => {
      disposed = true;
      clickHandler?.destroy();
      hoverHandler?.destroy();
      cesiumRef.current = null;
      eventsDataSourceRef.current = null;
      regionsDataSourceRef.current = null;
      haloDataSourceRef.current = null;
      pinBuilderRef.current = null;
      eventMapRef.current = new Map();
      if (viewer && !viewer.isDestroyed()) {
        viewer.destroy();
      }
    };
  }, []);

  useEffect(() => {
    eventMapRef.current = new Map(events.map((event) => [event.id, event]));
  }, [events]);

  useEffect(() => {
    const Cesium = cesiumRef.current;
    const dataSource = eventsDataSourceRef.current;
    const haloDataSource = haloDataSourceRef.current;
    if (!ready || !Cesium || !dataSource || !haloDataSource) return;

    dataSource.entities.removeAll();
    haloDataSource.entities.removeAll();

    // Pulse cycle (ms). The halo expands and fades on each loop. Driven by
    // wall-clock time so it animates regardless of the Cesium clock state.
    const PULSE_MS = 1800;

    for (const event of events) {
      const graphic = resolveEventGraphic(event);
      const isVisible = activeCategories.has(event.category);
      const iconSize =
        event.severity === "high" ? 52 : event.severity === "medium" ? 46 : 42;
      const position = Cesium.Cartesian3.fromDegrees(
        event.longitude,
        event.latitude,
        85_000
      );

      // Subtle pulsing halo behind high-severity markers.
      if (event.severity === "high") {
        const haloColor = Cesium.Color.fromCssColorString(graphic.color);
        const haloBase = iconSize * 1.15;

        haloDataSource.entities.add({
          id: `halo-${event.id}`,
          show: isVisible,
          position,
          billboard: {
            image: haloAsset,
            width: haloBase,
            height: haloBase,
            verticalOrigin: Cesium.VerticalOrigin.CENTER,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scale: new Cesium.CallbackProperty(() => {
              const t = (Date.now() % PULSE_MS) / PULSE_MS;
              return 1 + t * 1.1;
            }, false),
            color: new Cesium.CallbackProperty(() => {
              const t = (Date.now() % PULSE_MS) / PULSE_MS;
              return haloColor.withAlpha(0.55 * (1 - t));
            }, false),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              0,
              12_000_000
            ),
          },
        });
      }

      dataSource.entities.add({
        id: event.id,
        name: event.title,
        show: isVisible,
        position,
        billboard: {
          image: graphic.asset,
          width: iconSize,
          height: iconSize,
          verticalOrigin: Cesium.VerticalOrigin.CENTER,
          heightReference: Cesium.HeightReference.NONE,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: event.title,
          font: "600 13px sans-serif",
          fillColor: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.BLACK.withAlpha(0.75),
          outlineWidth: 3,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new Cesium.Cartesian2(0, -(iconSize / 2 + 12)),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
            0,
            9_000_000
          ),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        properties: {
          eventId: event.id,
        },
      });
    }
  }, [activeCategories, events, ready]);

  useEffect(() => {
    if (!selectedEvent) return;

    const selectedStillExists = events.some(
      (event) => event.id === selectedEvent.id
    );

    if (
      !selectedStillExists ||
      !activeCategories.has(selectedEvent.category)
    ) {
      setSelectedEvent(null);
    }
  }, [activeCategories, events, selectedEvent]);

  useEffect(() => {
    const dataSource = regionsDataSourceRef.current;
    if (!ready || !dataSource) return;
    dataSource.show = showRegions;
    if (!showRegions) {
      setSelectedRegionId(null);
    }
  }, [ready, showRegions]);

  function toggleCategory(category: EventCategory) {
    setActiveCategories((current) => {
      const next = new Set(current);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }

  function selectAllCategories() {
    setActiveCategories(new Set(eventCategories));
  }

  function clearAllCategories() {
    setActiveCategories(new Set());
  }

  const feedMeta: Record<
    typeof eventStatus,
    { label: string; tone: string; isReal: boolean }
  > = {
    loading: {
      label: "Loading live events…",
      tone: "text-amber-300",
      isReal: false,
    },
    live: { label: "Live GDELT feed", tone: "text-emerald-300", isReal: true },
    cache: {
      label: "Live GDELT feed (cached)",
      tone: "text-emerald-300",
      isReal: true,
    },
    stale: {
      label: "Live GDELT feed (stale)",
      tone: "text-sky-300",
      isReal: true,
    },
    mock: { label: "Mock fallback feed", tone: "text-zinc-400", isReal: false },
    error: { label: "Mock fallback (feed error)", tone: "text-red-300", isReal: false },
  };

  const feed = feedMeta[eventStatus];
  const feedLabel = feed.label;
  const feedTone = feed.tone;

  const selectedRegion =
    regions.find((region) => region.id === selectedRegionId) ?? null;
  const regionEvents = selectedRegionId
    ? events.filter(
        (event) =>
          event.region === selectedRegionId &&
          activeCategories.has(event.category)
      )
    : [];

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />

      {!ready && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="text-sm tracking-widest text-zinc-400 uppercase">
            Initializing globe…
          </p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="max-w-md rounded-lg border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200">
            <p className="mb-1 font-semibold">Globe failed to load</p>
            <p className="text-red-300/80">{error}</p>
          </div>
        </div>
      )}

      <EventCategoryFilter
        events={events}
        activeCategories={activeCategories}
        onToggleCategory={toggleCategory}
        onSelectAll={selectAllCategories}
        onClearAll={clearAllCategories}
      />

      <button
        type="button"
        onClick={() => setShowRegions((value) => !value)}
        className={`absolute right-5 top-5 z-20 flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium backdrop-blur-md transition ${
          showRegions
            ? "border-white/30 bg-white/10 text-white"
            : "border-white/10 bg-black/45 text-zinc-400 hover:border-white/25 hover:text-white"
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${
            showRegions ? "bg-emerald-400" : "bg-zinc-500"
          }`}
        />
        Regions {showRegions ? "on" : "off"}
      </button>

      <div className="absolute left-5 top-[18.5rem] z-10 w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-white/10 bg-black/45 p-4 text-xs text-zinc-500 shadow-2xl shadow-black/20 backdrop-blur-md sm:w-80">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className={`flex items-center gap-2 font-medium ${feedTone}`}>
              <span
                className={`h-2 w-2 rounded-full ${
                  feed.isReal ? "bg-emerald-400" : "bg-zinc-500"
                }`}
              />
              {feedLabel}
            </p>
            <p className="mt-1">
              {events.length} mapped events
              {geocoding
                ? ` / Geocoded ${geocoding.mapped} of ${geocoding.fetched}`
                : ""}
              {lastUpdated
                ? ` / Updated ${new Date(lastUpdated).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}`
                : ""}
            </p>
            {eventsError && (
              <p className="mt-2 text-amber-300/80">{eventsError}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-zinc-300 transition hover:border-white/30 hover:text-white"
          >
            Refresh
          </button>
        </div>
      </div>

      {!selectedEvent && (
        <div className="pointer-events-none absolute bottom-5 left-5 max-w-sm rounded-xl border border-white/10 bg-black/45 px-4 py-3 text-xs text-zinc-400 backdrop-blur-md">
          Click an event marker for the investor brief, or click a highlighted
          region to see all its news.
        </div>
      )}

      <RegionNewsPanel
        region={selectedRegion}
        events={regionEvents}
        selectedEventId={selectedEvent?.id ?? null}
        onSelectEvent={(event) => setSelectedEvent(event)}
        onClose={() => setSelectedRegionId(null)}
      />

      <EventDetailsPanel
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
