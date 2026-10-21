import { useState, useEffect, useMemo, useId } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  MapPin,
  Loader2,
  Search,
  X,
  ExternalLink,
  ChevronDown,
  CheckCircle2,
  SlidersHorizontal,
  Package,
  Info,
  AlertCircle,
  ArrowUpDown,
} from "lucide-react";
import {
  INDIAN_MANDIS,
  COMMODITY_CATEGORIES,
  MandiLocation,
  MandiRecord,
  CommodityCategory,
  TrendFilter,
  SortOption,
  findNearestMandi,
  generateAgmarknetRecords,
  filterMandiRecords,
} from "@/lib/agmarknet";

const MandiPriceTracker = () => {
  const { t, language } = useLanguage();
  const searchInputId = useId();
  const mandiSearchInputId = useId();

  // State
  const [selectedMandi, setSelectedMandi] = useState<MandiLocation>(INDIAN_MANDIS[0]);
  const [records, setRecords] = useState<MandiRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CommodityCategory>("all");
  const [selectedTrend, setSelectedTrend] = useState<TrendFilter>("all");
  const [selectedSort, setSelectedSort] = useState<SortOption>("default");
  const [lastSyncedTime, setLastSyncedTime] = useState<string>("");
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [mandiSearchQuery, setMandiSearchQuery] = useState("");
  const [gpsDetecting, setGpsDetecting] = useState(false);

  // Sync / Fetch prices for the active Mandi
  const syncPrices = (mandi: MandiLocation, isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setTimeout(() => {
      const data = generateAgmarknetRecords(mandi, new Date());
      setRecords(data);

      const now = new Date();
      const locale = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";
      setLastSyncedTime(
        now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );

      setLoading(false);
      setRefreshing(false);
    }, isManualRefresh ? 600 : 400);
  };

  // Detect GPS Location on Mount
  const detectUserLocation = () => {
    if (!navigator.geolocation) return;

    setGpsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`
          );
          const data = await res.json();
          const place =
            data.address?.city ||
            data.address?.town ||
            data.address?.county ||
            data.address?.state_district ||
            data.address?.state ||
            "";

          if (place) {
            const nearest = findNearestMandi(place);
            setSelectedMandi(nearest);
          }
        } catch {
          // Fall back gracefully to default
        } finally {
          setGpsDetecting(false);
        }
      },
      () => {
        setGpsDetecting(false);
      },
      { timeout: 7000 }
    );
  };

  useEffect(() => {
    detectUserLocation();
  }, []);

  // Sync prices when selected mandi changes
  useEffect(() => {
    syncPrices(selectedMandi);
  }, [selectedMandi]);

  // Price trend stats across traded commodities
  const trendStats = useMemo(() => {
    let rising = 0;
    let falling = 0;
    let stable = 0;
    records.forEach((r) => {
      if (r.isAvailable && r.modalPrice !== null) {
        if (r.trend === "up") rising++;
        else if (r.trend === "down") falling++;
        else stable++;
      }
    });
    return { rising, falling, stable };
  }, [records]);

  // Filtered commodities based on search, category, trend, and sorting
  const filteredRecords = useMemo(() => {
    return filterMandiRecords(records, searchQuery, selectedCategory, language, selectedTrend, selectedSort);
  }, [records, searchQuery, selectedCategory, language, selectedTrend, selectedSort]);

  // Filtered mandis in location selector modal
  const filteredMandis = useMemo(() => {
    if (!mandiSearchQuery.trim()) return INDIAN_MANDIS;
    const q = mandiSearchQuery.toLowerCase();
    return INDIAN_MANDIS.filter(
      (m) =>
        m.name.en.toLowerCase().includes(q) ||
        m.name.kn.toLowerCase().includes(q) ||
        m.name.hi.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.state.en.toLowerCase().includes(q)
    );
  }, [mandiSearchQuery]);

  const karnatakaMandis = useMemo(() => {
    return filteredMandis.filter((m) => m.isKarnataka);
  }, [filteredMandis]);

  const nationalMandis = useMemo(() => {
    return filteredMandis.filter((m) => !m.isKarnataka);
  }, [filteredMandis]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<CommodityCategory, number> = {
      all: records.length,
      vegetables: 0,
      grains: 0,
      pulses: 0,
      fruits: 0,
      spices: 0,
    };
    records.forEach((r) => {
      if (counts[r.category] !== undefined) {
        counts[r.category]++;
      }
    });
    return counts;
  }, [records]);

  const handleSelectMandi = (mandi: MandiLocation) => {
    setSelectedMandi(mandi);
    setIsLocationModalOpen(false);
    setMandiSearchQuery("");
  };

  const TrendIcon = ({ trend }: { trend: MandiRecord["trend"] }) => {
    if (trend === "up") return <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />;
    if (trend === "down") return <TrendingDown className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 stroke-[2.5]" />;
    return <Minus className="w-3.5 h-3.5 text-muted-foreground" />;
  };

  const trendBadgeStyle = (trend: MandiRecord["trend"]) => {
    if (trend === "up") {
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25";
    }
    if (trend === "down") {
      return "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25";
    }
    return "bg-muted text-muted-foreground border-border";
  };

  return (
    <div className="w-full max-w-lg tablet:max-w-3xl lg:max-w-5xl mx-auto px-4 xs:px-6 pt-5 pb-28 tablet:pb-32">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl xs:text-2xl font-heading font-bold text-foreground flex items-center gap-2">
              <span>📊</span>
              <span>{t("mandiPrices")}</span>
            </h1>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>{t("demonstrationMode")}</span>
            </span>
          </div>
          <p className="text-muted-foreground text-xs xs:text-sm mt-0.5">{t("mandiDescription")}</p>
        </div>

        {/* Top Action Buttons: Refresh & Agmarknet Link */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => syncPrices(selectedMandi, true)}
            disabled={refreshing || loading}
            aria-label="Refresh mandi benchmark prices"
            className="flex items-center gap-1.5 text-xs text-primary-foreground font-semibold px-3 py-2 rounded-xl bg-primary hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-50 touch-target shadow-sm flex-shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{t("refresh")}</span>
          </button>

          <a
            href="https://agmarknet.gov.in/home"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 px-3 py-2 rounded-xl font-medium transition-colors w-fit touch-target"
          >
            <span>{t("officialGovtPortal")}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
        </div>
      </div>

      {/* Demonstration Disclaimer Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3 sm:p-3.5 mb-4 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5 shadow-sm">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1 leading-relaxed">
          <span className="font-semibold block">{t("indicativeBenchmark")}</span>
          <p className="mt-0.5 opacity-90">{t("mandiDisclaimerNotice")}</p>
        </div>
      </div>

      {/* Location Bar */}
      <div className="bg-card rounded-2xl p-3.5 mb-4 border border-border shadow-[var(--card-shadow)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center flex-shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                {selectedMandi.isKarnataka ? "Karnataka APMC" : "National APMC"}
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-muted text-muted-foreground font-medium">
                {selectedMandi.district}
              </span>
            </div>
            <p className="font-heading font-bold text-foreground text-sm xs:text-base leading-snug break-words">
              {selectedMandi.name[language] || selectedMandi.name.en}
            </p>
          </div>
        </div>

        {/* Change Location Button */}
        <button
          onClick={() => setIsLocationModalOpen(true)}
          aria-label="Change Mandi Location"
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border/80 transition-all active:scale-95 touch-target flex-shrink-0 shadow-sm"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
          <span>{t("changeMandi")}</span>
          <ChevronDown className="w-3 h-3 text-muted-foreground" />
        </button>
      </div>

      {/* Search Section */}
      <div className="space-y-3 mb-5">
        {/* Search Bar Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
            <Search className="w-4 h-4" />
          </div>
          <input
            id={searchInputId}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchCrops")}
            aria-label={t("searchCrops")}
            className="w-full pl-10 pr-10 py-3 bg-card border border-border rounded-2xl text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary shadow-sm transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground touch-target"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Commodity Category Tabs */}
        <div
          role="tablist"
          aria-label="Commodity categories"
          className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar scroll-smooth"
        >
          {COMMODITY_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all touch-target flex-shrink-0 ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm scale-[1.02]"
                    : "bg-card text-muted-foreground hover:text-foreground border border-border hover:bg-muted"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label[language] || cat.label.en}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? "bg-primary-foreground/25 text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Price Movement Ticker & Sort Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          {/* Movement Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[11px] font-semibold text-muted-foreground mr-1 hidden xs:inline">
              {t("filterByMovement")}:
            </span>

            <button
              onClick={() => setSelectedTrend("all")}
              aria-label={t("allMovements")}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all touch-target flex items-center gap-1 flex-shrink-0 ${
                selectedTrend === "all"
                  ? "bg-foreground text-background shadow-xs font-bold"
                  : "bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <span>{t("allMovements")}</span>
            </button>

            <button
              onClick={() => setSelectedTrend(selectedTrend === "up" ? "all" : "up")}
              aria-label={`${t("risingCrops")} (${trendStats.rising})`}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all touch-target flex items-center gap-1.5 flex-shrink-0 border ${
                selectedTrend === "up"
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs font-bold"
                  : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/20"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{t("risingCrops")}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedTrend === "up"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                }`}
              >
                {trendStats.rising}
              </span>
            </button>

            <button
              onClick={() => setSelectedTrend(selectedTrend === "down" ? "all" : "down")}
              aria-label={`${t("fallingCrops")} (${trendStats.falling})`}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all touch-target flex items-center gap-1.5 flex-shrink-0 border ${
                selectedTrend === "down"
                  ? "bg-rose-600 text-white border-rose-600 shadow-xs font-bold"
                  : "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25 hover:bg-rose-500/20"
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{t("fallingCrops")}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedTrend === "down"
                    ? "bg-white/20 text-white"
                    : "bg-rose-500/20 text-rose-800 dark:text-rose-200"
                }`}
              >
                {trendStats.falling}
              </span>
            </button>

            <button
              onClick={() => setSelectedTrend(selectedTrend === "stable" ? "all" : "stable")}
              aria-label={`${t("stableCrops")} (${trendStats.stable})`}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all touch-target flex items-center gap-1 flex-shrink-0 border ${
                selectedTrend === "stable"
                  ? "bg-foreground text-background border-foreground shadow-xs font-bold"
                  : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
              }`}
            >
              <Minus className="w-3 h-3" />
              <span>{t("stableCrops")}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-foreground/10 text-foreground">
                {trendStats.stable}
              </span>
            </button>
          </div>

          {/* Sort Selector Dropdown */}
          <div className="flex items-center gap-1.5 self-end sm:self-auto flex-shrink-0">
            <span className="text-[11px] text-muted-foreground hidden lg:inline">{t("sortBy")}:</span>
            <div className="relative inline-block">
              <select
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value as SortOption)}
                aria-label={t("sortBy")}
                className="appearance-none pl-7 pr-7 py-1.5 bg-card border border-border rounded-xl text-xs font-medium text-foreground hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-xs transition-all cursor-pointer"
              >
                <option value="default">{t("sortDefault")}</option>
                <option value="gainers">{t("sortHighestRise")}</option>
                <option value="losers">{t("sortHighestDrop")}</option>
                <option value="price-high">{t("sortPriceHigh")}</option>
                <option value="price-low">{t("sortPriceLow")}</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground absolute left-2 top-2 pointer-events-none" />
              <ChevronDown className="w-3 h-3 text-muted-foreground absolute right-2 top-2.5 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Results Header: Count & Last Synced Timestamp */}
      <div className="flex items-center justify-between text-xs text-muted-foreground mb-3 px-1 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-medium text-foreground">
            {filteredRecords.length}
          </span>
          <span>
            {language === "kn"
              ? "ಬೆಳೆಗಳು ಲಭ್ಯವಿದೆ"
              : language === "hi"
              ? "फसलें उपलब्ध हैं"
              : "commodities found"}
          </span>
          {selectedTrend !== "all" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-md bg-muted text-[11px] font-semibold text-foreground">
              {selectedTrend === "up"
                ? `▲ ${t("risingCrops")}`
                : selectedTrend === "down"
                ? `▼ ${t("fallingCrops")}`
                : `— ${t("stableCrops")}`}
            </span>
          )}
          {searchQuery && (
            <span className="text-primary font-medium truncate max-w-[140px]">
              for &quot;{searchQuery}&quot;
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {lastSyncedTime && (
            <div className="flex items-center gap-1 text-[11px]">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{t("lastUpdated")}: {lastSyncedTime}</span>
            </div>
          )}
          <button
            onClick={() => syncPrices(selectedMandi, true)}
            disabled={refreshing || loading}
            title={t("refresh")}
            aria-label={t("refresh")}
            className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors touch-target disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main Grid Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-9 h-9 text-primary animate-spin" />
          <p className="text-sm font-medium text-muted-foreground">
            {language === "kn"
              ? "Agmarknet ನಿಂದ ಬೆಲೆಗಳನ್ನು ಸಿಂಕ್ ಮಾಡಲಾಗುತ್ತಿದೆ..."
              : language === "hi"
              ? "Agmarknet से भाव सिंक हो रहे हैं..."
              : "Syncing latest mandi prices from Agmarknet..."}
          </p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="bg-card rounded-2xl p-8 text-center border border-border shadow-[var(--card-shadow)] my-4">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3 text-muted-foreground">
            <Search className="w-6 h-6" />
          </div>
          <h2 className="text-base font-heading font-bold text-foreground mb-1">{t("noCropsFound")}</h2>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto mb-4">
            {language === "kn"
              ? "ಬೇರೆ ಬೆಳೆ ಹೆಸರನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ."
              : language === "hi"
              ? "अन्य फसल का नाम टाइप करें या फ़िल्टर साफ़ करें।"
              : "Try searching with another crop name or clear category filter."}
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all touch-target"
              >
                {t("clearSearch")}
              </button>
            )}
            {selectedCategory !== "all" && (
              <button
                onClick={() => setSelectedCategory("all")}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border transition-all touch-target"
              >
                {t("allCategories")}
              </button>
            )}
            {selectedTrend !== "all" && (
              <button
                onClick={() => setSelectedTrend("all")}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-muted text-foreground hover:bg-muted/80 border border-border transition-all touch-target"
              >
                {t("allMovements")}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3 sm:gap-4">
          {filteredRecords.map((item) => (
            <div
              key={item.id}
              className={`bg-card rounded-2xl p-4 shadow-[var(--card-shadow)] hover:shadow-[var(--card-hover-shadow)] border flex flex-col justify-between transition-all ${
                item.isAvailable ? "border-border hover:border-primary/30" : "border-border/60 bg-card/60"
              }`}
            >
              {/* Card Top: Names, Mandi, Badges */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-heading font-bold text-foreground text-base xs:text-lg leading-tight truncate">
                      {item.crop[language] || item.crop.en}
                    </h2>
                    {language !== "en" && (
                      <p className="text-[11px] text-muted-foreground font-medium">
                        {item.crop.en}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.variety[language] || item.variety.en}
                    </p>
                  </div>

                  {/* Badges Column: Availability & Price Increment/Decrement */}
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    {/* Availability / Verified Status Badge */}
                    {item.isAvailable ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{t("verifiedSource")}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                        <AlertCircle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        <span>{t("dataUnavailable")}</span>
                      </span>
                    )}

                    {/* Prominent Price Movement Badge for Traded Commodities */}
                    {item.isAvailable && item.modalPrice !== null && (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border shadow-xs ${trendBadgeStyle(
                          item.trend
                        )}`}
                        title={
                          item.trend === "up"
                            ? `${t("priceIncrement")}: +₹${item.priceChange} (+${item.changePercent}%)`
                            : item.trend === "down"
                            ? `${t("priceDecrement")}: -₹${Math.abs(item.priceChange!)} (${item.changePercent}%)`
                            : t("priceStable")
                        }
                      >
                        <TrendIcon trend={item.trend} />
                        <span>
                          {item.trend === "up"
                            ? `+₹${item.priceChange}`
                            : item.trend === "down"
                            ? `-₹${Math.abs(item.priceChange!)}`
                            : "₹0"}
                        </span>
                        <span className="text-[10px] opacity-90">
                          ({item.trend === "up" ? "+" : ""}
                          {item.changePercent}%)
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Mandi & District Details */}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  <span className="font-medium text-foreground/90 truncate">
                    {item.mandi[language] || item.mandi.en}
                  </span>
                  <span className="text-[10px] text-muted-foreground">({item.district})</span>
                </div>

                {/* Meta Tags: Agmarknet code, Source & Date */}
                <div className="flex items-center gap-2 mt-2 flex-wrap text-[11px]">
                  <span className="inline-flex items-center gap-1 text-muted-foreground bg-muted px-2 py-0.5 rounded-md font-mono">
                    {item.agmarknetCode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md">
                    <span>{t("bulletinDate")}: {item.date}</span>
                  </span>
                  {item.arrivals !== null && (
                    <span className="inline-flex items-center gap-1 text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md">
                      <Package className="w-3 h-3 text-primary flex-shrink-0" />
                      <span>{t("arrivals")}: {item.arrivals} {t("quintal")}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Card Bottom: Verified Price Per Unit with Increment/Decrement and Previous Price */}
              {item.isAvailable && item.modalPrice !== null ? (
                <div className="mt-4 pt-3 border-t border-border/60 flex flex-col xs:flex-row xs:items-end justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                        {t("pricePerUnit")} ({t("modalPrice")})
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-xl xs:text-2xl font-extrabold text-foreground tracking-tight">
                        ₹{item.modalPrice.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs text-muted-foreground font-medium">
                        /{item.unit === "quintal" ? t("quintal") : item.unit}
                      </span>

                      {/* Small inline trend tag */}
                      <span
                        className={`inline-flex items-center gap-0.5 text-[11px] font-bold px-1.5 py-0.2 rounded-md ${
                          item.trend === "up"
                            ? "text-emerald-700 dark:text-emerald-300 bg-emerald-500/10"
                            : item.trend === "down"
                            ? "text-rose-700 dark:text-rose-300 bg-rose-500/10"
                            : "text-muted-foreground bg-muted"
                        }`}
                      >
                        {item.trend === "up" ? "▲" : item.trend === "down" ? "▼" : "—"}
                        <span>
                          {item.trend === "up"
                            ? `+₹${item.priceChange}`
                            : item.trend === "down"
                            ? `-₹${Math.abs(item.priceChange!)}`
                            : "₹0"}
                        </span>
                      </span>
                    </div>

                    {/* Previous price and approx per kg with change */}
                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground mt-1 flex-wrap">
                      {item.previousPrice !== null && (
                        <span className="inline-flex items-center gap-1">
                          <span>{t("previousPrice")}:</span>
                          <span className="font-medium text-foreground/80 line-through">
                            ₹{item.previousPrice.toLocaleString("en-IN")}
                          </span>
                        </span>
                      )}
                      {item.approxPerKg !== null && (
                        <span className="text-[11px] text-primary font-medium">
                          {t("approxPerKg")} ₹{item.approxPerKg}/kg
                          {item.approxChangePerKg !== null && item.approxChangePerKg !== 0 && (
                            <span
                              className={
                                item.trend === "up"
                                  ? "text-emerald-600 dark:text-emerald-400 font-bold ml-1"
                                  : "text-rose-600 dark:text-rose-400 font-bold ml-1"
                              }
                            >
                              ({item.trend === "up" ? "+" : ""}₹{item.approxChangePerKg}/kg)
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-left xs:text-right text-xs text-muted-foreground flex-shrink-0">
                    {item.minPrice !== null && (
                      <p>
                        <span className="font-medium text-foreground/80">{t("minPrice")}:</span> ₹
                        {item.minPrice.toLocaleString("en-IN")}
                      </p>
                    )}
                    {item.maxPrice !== null && (
                      <p className="mt-0.5">
                        <span className="font-medium text-foreground/80">{t("maxPrice")}:</span> ₹
                        {item.maxPrice.toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-3 border-t border-border/60 space-y-2">
                  <div className="flex items-start gap-2 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <p className="leading-relaxed opacity-95">
                      {t("dataUnavailableNotice")}
                    </p>
                  </div>
                  <a
                    href={item.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary bg-primary/10 hover:bg-primary/20 border border-primary/20 px-3 py-1.5 rounded-xl font-medium transition-colors w-fit touch-target"
                  >
                    <span>{t("verifyLiveOnAgmarknet")}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Footer Info & Agmarknet Source Credit */}
      <div className="mt-8 text-center space-y-1">
        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5 flex-wrap">
          <Info className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>{t("demonstrationMode")} • {selectedMandi.name[language] || selectedMandi.name.en}</span>
        </p>
        <p className="text-[11px] text-muted-foreground/80">
          Benchmark Reference: Directorate of Marketing & Inspection (DMI), Ministry of Agriculture & Farmers Welfare, Govt. of India (agmarknet.gov.in).
        </p>
      </div>

      {/* Location Selector Modal */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-card w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-border shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 xs:p-5 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-heading font-bold text-lg text-foreground flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span>{t("selectMandi")}</span>
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {language === "kn"
                    ? "ನಿಮ್ಮ ಹತ್ತಿರದ APMC ಮಂಡಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ"
                    : language === "hi"
                    ? "अपनी निकटतम APMC मंडी का चयन करें"
                    : "Choose APMC mandi to sync regional prices"}
                </p>
              </div>
              <button
                onClick={() => setIsLocationModalOpen(false)}
                aria-label="Close mandi picker"
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground touch-target"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* GPS Auto-detect Button */}
            <div className="p-4 pb-2 border-b border-border/50">
              <button
                onClick={() => {
                  detectUserLocation();
                  setIsLocationModalOpen(false);
                }}
                disabled={gpsDetecting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary font-semibold text-xs border border-primary/20 transition-all touch-target active:scale-98"
              >
                {gpsDetecting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
                <span>{t("useCurrentLocation")}</span>
              </button>
            </div>

            {/* Modal Search Box */}
            <div className="p-4 pb-2">
              <div className="relative">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
                <input
                  id={mandiSearchInputId}
                  type="text"
                  value={mandiSearchQuery}
                  onChange={(e) => setMandiSearchQuery(e.target.value)}
                  placeholder={t("searchMandiPlaceholder")}
                  aria-label={t("searchMandiPlaceholder")}
                  className="w-full pl-9 pr-8 py-2 bg-muted/60 border border-border rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                {mandiSearchQuery && (
                  <button
                    onClick={() => setMandiSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground touch-target"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Mandis List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Karnataka APMCs */}
              {karnatakaMandis.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                    {language === "kn" ? "ಕರ್ನಾಟಕ APMC ಮಂಡಿಗಳು" : "Karnataka APMC Mandis"}
                  </h3>
                  <div className="space-y-1.5">
                    {karnatakaMandis.map((mandi) => {
                      const isSelected = selectedMandi.id === mandi.id;
                      return (
                        <button
                          key={mandi.id}
                          onClick={() => handleSelectMandi(mandi)}
                          className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-all touch-target ${
                            isSelected
                              ? "bg-primary/10 border-primary text-primary font-semibold"
                              : "bg-card border-border hover:bg-muted text-foreground"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {mandi.name[language] || mandi.name.en}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {mandi.district}, {mandi.state[language] || mandi.state.en}
                            </p>
                          </div>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* National APMCs */}
              {nationalMandis.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-1">
                    {language === "kn" ? "ಇತರ ಪ್ರಮುಖ ರಾಷ್ಟ್ರೀಯ ಮಂಡಿಗಳು" : "Major National Mandis"}
                  </h3>
                  <div className="space-y-1.5">
                    {nationalMandis.map((mandi) => {
                      const isSelected = selectedMandi.id === mandi.id;
                      return (
                        <button
                          key={mandi.id}
                          onClick={() => handleSelectMandi(mandi)}
                          className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-all touch-target ${
                            isSelected
                              ? "bg-primary/10 border-primary text-primary font-semibold"
                              : "bg-card border-border hover:bg-muted text-foreground"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {mandi.name[language] || mandi.name.en}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {mandi.district}, {mandi.state[language] || mandi.state.en}
                            </p>
                          </div>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {karnatakaMandis.length === 0 && nationalMandis.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-xs">
                  No APMC Mandi found matching &quot;{mandiSearchQuery}&quot;
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MandiPriceTracker;
