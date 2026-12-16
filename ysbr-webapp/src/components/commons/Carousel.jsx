import React, { useState, useEffect, useCallback, useRef } from 'react';
import styles from '../../styles/carousel.module.css';
import { FaAngleLeft, FaAngleRight } from "react-icons/fa";
import { useLanguage } from '../../context/LanguageContext';

/**
 * Componente Carousel - Un carosello React moderno, responsive e personalizzabile
 * 
 * @param {Object} props
 * @param {Array} props.slides - Array di slide da mostrare: URL di immagini, foto con la loro
 *   inquadratura ({ src, y, ratio }, vedi FRAMING in AboutUs.jsx) o componenti JSX
 * @param {number} props.autoPlayDelay - Tempo in ms tra una slide e l'altra in autoplay (default: 5000ms)
 * @param {boolean} props.showNavButtons - Mostra/nascondi i pulsanti di navigazione (default: true)
 * @param {boolean} props.showDots - Mostra/nascondi gli indicatori a punti (default: true)
 * @param {string} props.height - Altezza del carosello (default: '450px')
 * 
 * @example
 * // Esempio base con immagini
 * <Carousel 
 *   slides={['url-immagine-1.jpg', 'url-immagine-2.jpg']} 
 *   height="400px" 
 * />
 * 
 * @example
 * // Esempio con contenuto JSX personalizzato
 * <Carousel 
 *   slides={[<div>Slide 1</div>, <div>Slide 2</div>]} 
 *   showDots={false}
 * />
 */
const Carousel = ({ 
  slides = [], 
  autoPlayDelay = 5000, 
  showNavButtons = true,
  showDots = true,
  height = '450px',
}) => {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  // Stato dell'autoplay (attivo/disattivo)
  const [isPlaying, setIsPlaying] = useState(true);
  
  // --- RIFERIMENTI ---
  // Riferimento per il timer di autoplay
  const autoPlayRef = useRef(null);
  // Riferimenti per la gestione touch
  const touchStartXRef = useRef(0);
  const touchEndXRef = useRef(0);
  // Riferimento al container del carosello
  const carouselRef = useRef(null);
  
  /**
   * Funzione per mostrare la slide precedente
   * Utilizza useCallback per evitare render non necessari
   */
  const prevSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? slides.length - 1 : prevIndex - 1
    );
  }, [slides.length]);
  
  /**
   * Funzione per mostrare la slide successiva
   * Utilizza useCallback per evitare render non necessari
   */
  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => 
      prevIndex === slides.length - 1 ? 0 : prevIndex + 1
    );
  }, [slides.length]);
  
  /**
   * Gestione dell'autoplay
   * Cambia slide automaticamente dopo il tempo specificato
   */
  useEffect(() => {
    // Se l'autoplay è disattivato, esce subito
    if (!isPlaying) return;
    
    // Imposta il timer per cambiare slide
    autoPlayRef.current = setTimeout(() => {
      nextSlide();
    }, autoPlayDelay);
    
    // Cleanup: rimuove il timer quando il componente viene smontato o quando cambiano le dipendenze
    return () => {
      if (autoPlayRef.current) {
        clearTimeout(autoPlayRef.current);
      }
    };
  }, [currentIndex, isPlaying, nextSlide, autoPlayDelay]);
  
  /**
   * Ferma l'autoplay quando l'utente interagisce col carosello.
   * L'utente ha preso controllo: rispettiamo la sua scelta e non riavviamo il timer.
   */
  const stopAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      clearTimeout(autoPlayRef.current);
    }
    setIsPlaying(false);
  }, []);
  
  /**
   * Gestione della navigazione tramite tastiera (frecce sinistra/destra)
   */
  useEffect(() => {
    const handleKeyDown = (e) => {
      stopAutoPlay();
      if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
      }
    };
    
    // Aggiunge l'event listener per la tastiera
    document.addEventListener('keydown', handleKeyDown);
    
    // Cleanup: rimuove l'event listener quando il componente viene smontato
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [prevSlide, nextSlide, stopAutoPlay]);
  
  /**
   * Gestione degli eventi touch (per dispositivi mobili)
   */
  // Memorizza la posizione iniziale del tocco
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };
  
  // Memorizza la posizione finale del tocco
  const handleTouchEnd = (e) => {
    touchEndXRef.current = e.changedTouches[0].clientX;
    handleSwipe();
  };
  
  // Determina la direzione dello swipe e cambia slide
  const handleSwipe = () => {
    stopAutoPlay();
    const threshold = 50; // Soglia in pixel per considerare uno swipe valido
    if (touchEndXRef.current < touchStartXRef.current - threshold) {
      // Swipe verso sinistra - slide successiva
      nextSlide();
    } else if (touchEndXRef.current > touchStartXRef.current + threshold) {
      // Swipe verso destra - slide precedente
      prevSlide();
    }
  };
  
  /**
   * Stato vuoto: se non ci sono slide, mostra un messaggio
   */
  if (slides.length === 0) {
    return (
      <div className={styles['carousel-empty']}>
        {t("aboutUs.carousel.empty")}
      </div>
    );
  }
  
  /**
   * Rendering del componente
   */
  return (
    <div className={styles.carouselWrapper}>
      <div 
        className={styles['carousel-container']}
        ref={carouselRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{ height }}
      >
        {/* Container delle slide */}
        <div className={styles.carousel}>
          {slides.map((slide, index) => {
            // Un semplice URL vale come foto senza inquadratura particolare
            const photo = typeof slide === 'string' ? { src: slide } : slide?.src ? slide : null;

            return (
              <div
                key={index}
                className={`${styles.slide} ${index === currentIndex ? styles.active : ''}`}
                aria-hidden={index !== currentIndex}
              >
                {photo ? (
                  // decoding async: la decodifica delle foto grandi non blocca le animazioni
                  <img
                    src={photo.src}
                    alt={`Slide ${index + 1}`}
                    decoding="async"
                    style={{
                      objectPosition: photo.y && `center ${photo.y}`,
                      maxWidth: photo.ratio && `calc(${height} * ${photo.ratio})`,
                    }}
                  />
                ) : (
                  // Altrimenti, renderizza il contenuto JSX passato
                  slide
                )}
              </div>
            );
          })}
        </div>
        
        {/* Pulsanti di navigazione (condizionali) */}
        {showNavButtons && (
          <>
            <div className={styles.leftArrowContainer}>
              <button 
                className={styles.navButton}
                onClick={() => {
                  stopAutoPlay();
                  prevSlide();
                }}
                aria-label={t("aboutUs.carousel.prevSlide")}
              >
                <FaAngleLeft size="1.5rem" />
              </button>
            </div>
            
            <div className={styles.rightArrowContainer}>
              <button 
                className={styles.navButton}
                onClick={() => {
                  stopAutoPlay();
                  nextSlide();
                }}
                aria-label={t("aboutUs.carousel.nextSlide")}
              >
                <FaAngleRight size="1.5rem" />
              </button>
            </div>
          </>
        )}
        
        {/* Indicatore di posizione: contatore compatto "N / totale" */}
        {showDots && (
          <div className={styles['counter-container']} aria-live="polite">
            <span className={styles.counter}>{currentIndex + 1} / {slides.length}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Carousel; 