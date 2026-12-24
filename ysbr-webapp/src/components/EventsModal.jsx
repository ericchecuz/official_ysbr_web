import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoClose,
  IoCalendarOutline,
  IoLocationOutline,
  IoChevronDown,
  IoDocumentTextOutline,
} from "react-icons/io5";
import styles from "../styles/events_modal.module.css";
import { useLanguage } from "../hooks/useLanguage";
import { useScrollLock } from "../hooks/useScrollLock";
import { overlayMotion, panelMotion } from "./commons/modalMotion";

/*
 * Calendario della stagione. Ogni evento ha inizio e fine con l'anno, perché
 * una stagione attraversa il capodanno (es. novembre 2026 -> settembre 2027).
 * Il testo della data mostrato nella card è in translations: eventsModal.dates.<id>.
 * "location" è facoltativo: senza, la riga del luogo non compare ("TBD" = da definire).
 * Badge facoltativi: collab, tbc (da confermare), soldOut (posti esauriti).
 * "page" (facoltativo): pagina del sito dedicata all'evento; nella card compare
 * il bottone "Programma completo", che la apre nella lingua scelta.
 * "link" (facoltativo): programma su un sito esterno, per gli eventi delle
 * collab che non hanno una nostra pagina; stesso bottone, in una nuova scheda.
 */
const eventsData = [
  {
    id: 1,
    start: "2026-11-07",
    end: "2026-11-07",
    title: "NIGHT OUT vol3",
    tags: ["trekking", "yoga", "bivaccata"],
  },
  {
    id: 2,
    start: "2026-12-04",
    end: "2026-12-08",
    title: "SANTAMBRO",
    location: "Montgenèvre (FR)",
    soldOut: true,
    tags: ["snowboard", "ski", "snowkite", "chalet", "private party"],
  },
  {
    id: 8,
    start: "2027-01-10",
    end: "2027-01-10",
    title: "SNOW SHUTTLE con Sbanda Brianza",
    location: "Corvatsch (CH)",
    collab: true,
    link: "https://forms.gle/DFsWZN9UAYs8pW8G6",
    tags: ["snowboard", "ski"],
  },
  {
    id: 3,
    start: "2027-01-23",
    end: "2027-01-24",
    title: "NIGHT OUT #4 Winter edition",
    location: "Val Tartano (SO)",
    tags: ["bivaccata", "ciaspolata", "trekking"],
  },
  {
    id: 9,
    start: "2027-02-06",
    end: "2027-02-06",
    title: "NIGHT SNOW SHUTTLE con Sbanda Brianza",
    location: "Aprica (SO)",
    collab: true,
    link: "https://forms.gle/EnwNFtaZLmbQqEBK6",
    tags: ["snowboard", "ski"],
  },
  {
    id: 4,
    start: "2027-02-27",
    end: "2027-02-28",
    title: "MADNESS",
    location: "Madesimo (SO)",
    tags: ["snowboard", "ski", "snowkite", "scialpinismo", "camping", "party", "private party"],
  },
  {
    id: 10,
    start: "2027-03-05",
    end: "2027-03-05",
    title: "BAILE 3000",
    location: "NAMA Milano",
    tags: ["party"],
  },
  {
    id: 11,
    start: "2027-03-20",
    end: "2027-03-21",
    title: "NIGHT OUT #5 Yoga session",
    location: "TBD",
    tags: ["bivaccata", "trekking", "yoga"],
  },
  {
    id: 5,
    start: "2027-04-03",
    end: "2027-04-03",
    title: "YSBR BDAY",
    location: "Milano",
    tags: ["party", "balance game"],
  },
  {
    id: 12,
    start: "2027-04-17",
    end: "2027-04-18",
    title: "NIGHT OUT #6 Yoga session",
    location: "TBD",
    tags: ["bivaccata", "trekking", "yoga"],
  },
  {
    id: 6,
    start: "2027-05-08",
    end: "2027-05-08",
    title: "Maremma Wild Camp",
    location: "Marina di Grosseto (GR)",
    tags: ["kitesurf", "yoga", "climbing", "camping", "party"],
  },
  {
    id: 7,
    start: "2027-09-18",
    end: "2027-09-25",
    title: "Egypt Kite Trip",
    location: "Hurghada (EG)",
    tags: ["kitesurf", "yoga", "private party"],
    page: "/kite-safari/",
  },
];

// "2026-11-07" -> data a mezzanotte ora locale (new Date("2026-11-07") sarebbe
// mezzanotte UTC, cioè il giorno prima per chi è a ovest di Greenwich)
function parseDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Chiave del mese di inizio, ordinabile: "2026-11"
const monthKey = (event) => event.start.slice(0, 7);

function isPast(end) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parseDate(end) < today;
}

const ALL_TAGS = [...new Set(eventsData.flatMap((e) => e.tags))].sort((a, b) =>
  a.localeCompare(b, "it", { sensitivity: "base" })
);
const ACTIVE_MONTHS = [...new Set(eventsData.map(monthKey))].sort();

const PAST_ONLY_MONTHS = new Set(
  ACTIVE_MONTHS.filter((key) =>
    eventsData.filter((e) => monthKey(e) === key).every((e) => isPast(e.end))
  )
);

// "2026/27" se la stagione attraversa il capodanno, altrimenti "2027"
const seasonYears = [...new Set(eventsData.flatMap((e) => [e.start, e.end].map((d) => d.slice(0, 4))))].sort();
const SEASON_LABEL =
  seasonYears.length > 1
    ? `${seasonYears[0]}/${seasonYears[seasonYears.length - 1].slice(2)}`
    : seasonYears[0];

function EventsModal({ isOpen, onClose }) {
  const { t, lang } = useLanguage();
  const [activeTags, setActiveTags] = useState([]);
  const [activeMonths, setActiveMonths] = useState([]);
  const [timeFilter, setTimeFilter] = useState("upcoming"); // "all" | "upcoming" | "past"
  const [isTagsOpen, setIsTagsOpen] = useState(false);
  const [isMonthsOpen, setIsMonthsOpen] = useState(false);
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);
  const tagsDropdownRef = useRef(null);
  const monthsDropdownRef = useRef(null);
  const periodDropdownRef = useRef(null);
  const months = t("eventsModal.months");

  const PERIOD_OPTIONS = [
    { value: "all", label: t("eventsModal.all") },
    { value: "upcoming", label: t("eventsModal.upcoming") },
    { value: "past", label: t("eventsModal.pastEvents") },
  ];

  useScrollLock(isOpen);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (tagsDropdownRef.current && !tagsDropdownRef.current.contains(e.target)) {
        setIsTagsOpen(false);
      }
      if (monthsDropdownRef.current && !monthsDropdownRef.current.contains(e.target)) {
        setIsMonthsOpen(false);
      }
      if (periodDropdownRef.current && !periodDropdownRef.current.contains(e.target)) {
        setIsPeriodOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTag = (tag) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleMonth = (key) => {
    setActiveMonths((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
    );
  };

  // "2026-11" -> "Novembre 2026"
  const monthLabel = (key) => `${months[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;

  const resetAll = () => {
    setActiveTags([]);
    setActiveMonths([]);
    setTimeFilter("upcoming");
  };

  const filtered = eventsData.filter((e) => {
    const passTag = activeTags.length === 0 || activeTags.every((tag) => e.tags.includes(tag));
    const passMonth = activeMonths.length === 0 || activeMonths.includes(monthKey(e));
    const past = isPast(e.end);
    const passTime =
      timeFilter === "all" ||
      (timeFilter === "upcoming" && !past) ||
      (timeFilter === "past" && past);
    return passTag && passMonth && passTime;
  });

  // Mesi in ordine cronologico, anche a cavallo tra due anni
  const eventsByMonth = ACTIVE_MONTHS.map((key) => ({
    key,
    name: monthLabel(key),
    events: filtered
      .filter((e) => monthKey(e) === key)
      .sort((a, b) => a.start.localeCompare(b.start)),
  })).filter((m) => m.events.length > 0);

  // Tutti i mesi visibili hanno un solo evento: le card sono a una colonna e
  // la modale si stringe, altrimenti verrebbero lunghissime
  const isSingleColumn =
    eventsByMonth.length > 0 && eventsByMonth.every((m) => m.events.length === 1);

  const handleClose = () => {
    onClose();
    resetAll();
    setIsTagsOpen(false);
    setIsMonthsOpen(false);
    setIsPeriodOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.overlay}
          {...overlayMotion}
          onClick={handleClose}
        >
          <motion.div
            className={`${styles.panel} ${isSingleColumn ? styles.panelNarrow : ""}`}
            {...panelMotion}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>{t("eventsModal.title")} {SEASON_LABEL}</h2>
              <button
                className={styles.closeBtn}
                onClick={handleClose}
                aria-label={t("eventsModal.closeLabel")}
              >
                <IoClose size="1.4rem" />
              </button>
            </div>

            {/* Filters */}
            <div className={styles.filtersBar}>
              <div className={`${styles.filterDropdown} ${styles.filterDropdownLg}`} ref={periodDropdownRef}>
                <button
                  className={`${styles.filterToggle} ${isPeriodOpen ? styles.filterToggleOpen : ""} ${timeFilter !== "all" ? styles.filterToggleHasSelection : ""}`}
                  onClick={() => { setIsPeriodOpen(!isPeriodOpen); setIsTagsOpen(false); setIsMonthsOpen(false); }}
                >
                  <span className={styles.filterToggleLabel}>{t("eventsModal.filterByPeriod")}</span>
                  <IoChevronDown className={`${styles.chevron} ${isPeriodOpen ? styles.chevronOpen : ""}`} />
                </button>
                <div className={`${styles.filterList} ${isPeriodOpen ? styles.filterListOpen : ""}`}>
                  {PERIOD_OPTIONS.map((opt) => (
                    <label key={opt.value} className={styles.filterItem}>
                      <span className={`${styles.checkbox} ${timeFilter === opt.value ? styles.checkboxChecked : ""}`} />
                      <span className={styles.filterLabel}>{opt.label}</span>
                      <input
                        type="radio"
                        name="timeFilter"
                        checked={timeFilter === opt.value}
                        onChange={() => { setTimeFilter(opt.value); setIsPeriodOpen(false); }}
                        className={styles.hiddenInput}
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.filterDropdown} ref={tagsDropdownRef}>
                <button
                  className={`${styles.filterToggle} ${isTagsOpen ? styles.filterToggleOpen : ""} ${activeTags.length > 0 ? styles.filterToggleHasSelection : ""}`}
                  onClick={() => { setIsTagsOpen(!isTagsOpen); setIsMonthsOpen(false); setIsPeriodOpen(false); }}
                >
                  <span className={styles.filterToggleLabel}>{t("eventsModal.filterByActivity")}</span>
                  {activeTags.length > 0 && <span className={styles.filterCount}>{activeTags.length}</span>}
                  <IoChevronDown className={`${styles.chevron} ${isTagsOpen ? styles.chevronOpen : ""}`} />
                </button>
                <div className={`${styles.filterList} ${isTagsOpen ? styles.filterListOpen : ""}`}>
                  {ALL_TAGS.map((tag) => (
                    <label key={tag} className={styles.filterItem}>
                      <span className={`${styles.checkbox} ${activeTags.includes(tag) ? styles.checkboxChecked : ""}`} />
                      <span className={styles.filterLabel}>{tag}</span>
                      <input
                        type="checkbox"
                        checked={activeTags.includes(tag)}
                        onChange={() => toggleTag(tag)}
                        className={styles.hiddenInput}
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className={`${styles.filterDropdown} ${styles.filterDropdownSm}`} ref={monthsDropdownRef}>
                <button
                  className={`${styles.filterToggle} ${isMonthsOpen ? styles.filterToggleOpen : ""} ${activeMonths.length > 0 ? styles.filterToggleHasSelection : ""}`}
                  onClick={() => { setIsMonthsOpen(!isMonthsOpen); setIsTagsOpen(false); setIsPeriodOpen(false); }}
                >
                  <span className={styles.filterToggleLabel}>{t("eventsModal.filterByMonth")}</span>
                  {activeMonths.length > 0 && <span className={styles.filterCount}>{activeMonths.length}</span>}
                  <IoChevronDown className={`${styles.chevron} ${isMonthsOpen ? styles.chevronOpen : ""}`} />
                </button>
                <div className={`${styles.filterList} ${isMonthsOpen ? styles.filterListOpen : ""}`}>
                  {ACTIVE_MONTHS.map((key) => {
                    const pastOnly = PAST_ONLY_MONTHS.has(key);
                    return (
                      <label key={key} className={`${styles.filterItem} ${pastOnly ? styles.filterItemDisabled : ""}`}>
                        <span className={`${styles.checkbox} ${activeMonths.includes(key) ? styles.checkboxChecked : ""} ${pastOnly ? styles.checkboxDisabled : ""}`} />
                        <span className={styles.filterLabel}>{monthLabel(key)}</span>
                        <input
                          type="checkbox"
                          checked={activeMonths.includes(key)}
                          onChange={() => !pastOnly && toggleMonth(key)}
                          disabled={pastOnly}
                          className={styles.hiddenInput}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className={styles.scrollContent}>
              {eventsByMonth.map((month) => (
                <div key={month.key} className={styles.monthSection}>
                  <h3 className={styles.monthTitle}>{month.name}</h3>
                  {/* Un solo evento nel mese: card a tutta larghezza, disposta in orizzontale */}
                  <div
                    className={`${styles.eventsGrid} ${
                      month.events.length === 1 ? styles.eventsGridSingle : ""
                    }`}
                  >
                    {month.events.map((event) => (
                      <div
                        key={event.id}
                        className={`${styles.eventCard} ${isPast(event.end) ? styles.eventCardPast : ""}`}
                      >
                        {/* Titolo a sinistra, che va a capo se serve; i badge sempre in alto a destra */}
                        <div className={styles.eventCardHeader}>
                          <h4 className={styles.eventTitle}>{event.title}</h4>
                          {(event.collab || event.tbc || event.soldOut || isPast(event.end)) && (
                            <div className={styles.eventBadges}>
                              {event.collab && <span className={styles.collabBadge}>{t("eventsModal.collab")}</span>}
                              {event.tbc && <span className={styles.tbcBadge}>{t("eventsModal.tbc")}</span>}
                              {event.soldOut && <span className={styles.soldOutBadge}>{t("eventsModal.soldOut")}</span>}
                              {isPast(event.end) && <span className={styles.pastLabel}>{t("eventsModal.past")}</span>}
                            </div>
                          )}
                        </div>
                        <div className={styles.eventBody}>
                        <div className={styles.eventMain}>
                          <p className={styles.eventDate}>
                            <IoCalendarOutline className={styles.inlineIcon} />
                            {t(`eventsModal.dates.${event.id}`)}
                          </p>
                          {event.location && (
                            <p className={styles.eventLocation}>
                              <IoLocationOutline className={styles.inlineIcon} />
                              {event.location}
                            </p>
                          )}
                          {event.page && (
                            <a className={styles.programLink} href={`${event.page}?lang=${lang}`}>
                              <IoDocumentTextOutline className={styles.programIcon} />
                              {t("eventsModal.fullProgram")}
                            </a>
                          )}
                          {event.link && (
                            <a
                              className={styles.programLink}
                              href={event.link}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <IoDocumentTextOutline className={styles.programIcon} />
                              {t("eventsModal.fullProgram")}
                            </a>
                          )}
                        </div>
                        <div className={styles.eventTags}>
                          {event.tags.map((tag) => (
                            <span key={tag} className={styles.eventTag}>{tag}</span>
                          ))}
                        </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {eventsByMonth.length === 0 && (
                <p className={styles.emptyState}>{t("eventsModal.empty")}</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default EventsModal;
