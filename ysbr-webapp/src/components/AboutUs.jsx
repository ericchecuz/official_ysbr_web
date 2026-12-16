import { useEffect, useState } from "react";
import styles from "../styles/about_us.module.css";
import ChipGroup from "./commons/ChipGroup";
import Carousel from "./commons/Carousel";
import CrossfadeStack from "./commons/CrossfadeStack";
import ServicesModal from "./ServicesModal";
import { useLanguage } from "../context/LanguageContext";

import slide1 from "../assets/slide1.jpg";
import slide2 from "../assets/slide2.jpg";
import slide3 from "../assets/slide3.jpg";
import slide4 from "../assets/slide4.jpg";
import slide5 from "../assets/slide5.jpg";

// Le foto delle gallerie vengono auto-importate e ordinate numericamente:
// basta aggiungere image-fam-N.jpg / image-sport-N.jpg / image-music-N.jpg /
// image-nature-N.jpg in assets. N è anche il numero mostrato nella slideshow.
//
// Le foto riempiono il riquadro e quello che avanza viene tagliato, di norma in
// parti uguali sopra e sotto. FRAMING corregge le foto verticali dove così si
// perderebbero teste o piedi:
//   y:     quale parte tenere (0% = in alto, 100% = in basso)
//   ratio: larghezza massima rispetto all'altezza, quando la figura intera non ci
//          starebbe: la foto resta un po' più stretta del riquadro
const FRAMING = {
  "image-fam-5.jpg": { y: "24%" },
  "image-fam-14.jpg": { y: "8%" },
  "image-fam-15.jpg": { y: "12%" },
  "image-sport-4.jpg": { y: "71%", ratio: 1.47 },
  "image-sport-18.jpg": { y: "86%", ratio: 1.07 },
  "image-nature-11.jpg": { y: "85%" },
  "image-nature-12.jpg": { y: "72%" },
};

const importSorted = (glob) =>
  Object.keys(glob)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((key) => ({ src: glob[key], ...FRAMING[key.split("/").pop()] }));

const famImages = importSorted(
  import.meta.glob("../assets/image-fam-*.jpg", { eager: true, import: "default" })
);
const sportImages = importSorted(
  import.meta.glob("../assets/image-sport-*.jpg", { eager: true, import: "default" })
);
const musicImages = importSorted(
  import.meta.glob("../assets/image-music-*.jpg", { eager: true, import: "default" })
);
const natureImages = importSorted(
  import.meta.glob("../assets/image-nature-*.jpg", { eager: true, import: "default" })
);

function AboutUs({ items, className = "" }) {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [servicesCategory, setServicesCategory] = useState(null);

  const CATEGORIES_WITH_SERVICES = ["SPORT", "MUSICA"];

  const openServices = (category) => {
    setServicesCategory(category);
    setServicesOpen(true);
  };

  const categoryImages = {
    FAM: famImages,
    SPORT: sportImages,
    MUSICA: musicImages,
    NATURA: natureImages,
  };

  const chipColorScheme = {
    primary: "#ffffff",
    selectedBg: "var(--accent-color)",
    selectedBorder: "var(--accent-color)",
    selectedText: "#ffffff",
    defaultBg: "rgba(232, 50, 138, 0.15)",
    defaultBorder: "var(--accent-color)",
    defaultText: "#ffffff",
    hoverBg: "var(--accent-color)",
    hoverText: "#ffffff",
  };

  const categoryColors = {
    FAM: chipColorScheme,
    SPORT: chipColorScheme,
    MUSICA: chipColorScheme,
    NATURA: chipColorScheme,
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const getTitleStyle = (category) => {
    const colors = categoryColors[category];
    if (!colors) return {};

    return {
      color: colors.primary,
      textShadow: `0 0 20px ${colors.primary}30`,
      transition: "all 0.5s ease-in-out",
      transform: "translateY(0)",
    };
  };

  // Precarica la prima foto di ogni categoria: al cambio il carosello nuovo
  // entra già con l'immagine pronta, invece che vuoto mentre la scarica
  useEffect(() => {
    Object.values(categoryImages).forEach((images) => {
      if (images[0]) new Image().src = images[0].src;
    });
    // categoryImages è ricostruito a ogni render ma il contenuto è fisso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentItem = items[currentIndex];
  const currentCategory = currentItem.category;

  const currentImages = categoryImages[currentCategory] || [
    slide1,
    slide2,
    slide3,
    slide4,
    slide5,
  ];

  return (
    <section className={`${styles.sectionAboutUs} ${className}`}>
      <div className={styles.container_main}>
        <h1 className={styles.title_section}>{t("aboutUs.title")}</h1>
        <ChipGroup
          categories={items.map((item) => item.category)}
          categoryLabels={items.map((item) => t(`aboutUs.categoryLabels.${item.category}`))}
          selectedCategory={currentIndex}
          onCategoryChange={goToSlide}
          categoryColors={categoryColors}
        />

        <CrossfadeStack activeKey={currentCategory}>
          <div className={styles.carouselContainer}>
            <div className={styles.textSection}>
              <h1 className={styles.title} style={getTitleStyle(currentCategory)}>
                {currentItem.title}
              </h1>
              <p className={styles.description}>
                {currentItem.description}
              </p>
              {CATEGORIES_WITH_SERVICES.includes(currentCategory) && (
                <button
                  className={styles.servicesCta}
                  onClick={() => openServices(currentCategory)}
                >
                  {t("aboutUs.servicesCta")}
                </button>
              )}
            </div>

            <Carousel
              slides={currentImages}
              showArrows={true}
              showDots={true}
              autoPlay={true}
              interval={5000}
              info={t("aboutUs.carouselInfo")}
            />
          </div>
        </CrossfadeStack>
      </div>
      <ServicesModal
        isOpen={servicesOpen}
        onClose={() => setServicesOpen(false)}
        category={servicesCategory}
      />
    </section>
  );
}

export default AboutUs;
