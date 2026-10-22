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
import { useLanguage } from "../context/LanguageContext";
import { useScrollLock } from "../hooks/useScrollLock";
import { overlayMotion, panelMotion } from "./commons/modalMotion";

/*
 * Calendario della stagione. Ogni evento ha inizio e fine con l'anno, perché
 * una stagione attraversa il capodanno (es. novembre 2026 -> settembre 2027).
 * Il testo della data mostrato nella card è in translations: eventsModal.dates.<id>.
 * "location" è facoltativo: senza, la riga del luogo non compare.
 * Badge facoltativi: collab, tbc (da confermare), soldOut (posti esauriti).
 * "program" (facoltativo): link al programma completo per lingua, { it, en };
 * nella card compare il bottone "Programma completo".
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
    id: 3,
    start: "2027-01-16",
    end: "2027-01-16",
    title: "NIGHT OUT vol4",
    tags: ["trekking", "bivaccata", "ciaspolata"],
  },
  {
    id: 4,
    start: "2027-02-20",
    end: "2027-02-21",
    title: "Snow'N'Funky Trip",
    tags: ["snowboard", "ski", "snowkite", "camping", "party"],
  },
  {
    id: 5,
    start: "2027-04-03",
    end: "2027-04-03",
    title: "YSBR BDAY",
    tags: ["party", "balance game", "Sìstand"],
  },
  {
    id: 6,
    start: "2027-05-08",
    end: "2027-05-08",
    title: "Maremma Wild Camp",
    tags: ["kitesurf", "yoga", "climbing", "camping", "party"],
  },
  {
    id: 7,
    start: "2027-09-18",
    end: "2027-09-25",
    title: "Egypt Kite Trip",
    tags: ["kitesurf", "yoga", "private party"],
    program: {
      it: "https://drive.google.com/file/d/1wJRXbxIiy8BXn0IW9FJMLcFqTuruGXx5/view?usp=drive_link",
      en: "https://drive.google.com/file/d/1MYMt77zDeL8thy0BoB18xxEL-QH9Yywg/view?usp=drive_link",
    },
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
                        <div className={styles.eventMain}>
                          <div className={styles.eventCardHeader}>
                            <h4 className={styles.eventTitle}>
                              {event.title}
                              {event.collab && <span className={styles.collabBadge}>{t("eventsModal.collab")}</span>}
                              {event.tbc && <span className={styles.tbcBadge}>{t("eventsModal.tbc")}</span>}
                              {event.soldOut && <span className={styles.soldOutBadge}>{t("eventsModal.soldOut")}</span>}
                            </h4>
                          </div>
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
                          {/* Programma nella lingua del sito, con l'italiano come riserva */}
                          {event.program && (
                            <a
                              className={styles.programLink}
                              href={event.program[lang] ?? event.program.it}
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
                        {isPast(event.end) && (
                          <span className={styles.pastLabel}>{t("eventsModal.past")}</span>
                        )}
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
