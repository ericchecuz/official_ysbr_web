import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import styles from '../styles/header.module.css';
import { FaChevronDown, FaChevronRight, FaLock } from 'react-icons/fa';
import { IoGlobeOutline } from 'react-icons/io5';
import { useLanguage } from '../hooks/useLanguage';
import { scrollToSection } from '../utils/sections';

function Header({ leftItems = [], rightItems = [], logoSrc }) {
  const { lang, changeLang, t } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const langRef = React.useRef(null);

  // Sottomenu aperto col tocco (tablet: niente hover) e tendina aperta nel menu mobile
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [openMobileSubmenu, setOpenMobileSubmenu] = useState(null);
  const submenuRef = React.useRef(null);
  const pointerTypeRef = React.useRef('mouse');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setIsLangOpen(false);
      }
      if (submenuRef.current && !submenuRef.current.contains(e.target)) {
        setOpenSubmenu(null);
      }
    };
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollYRef = React.useRef(0);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    setOpenMobileSubmenu(null);
  };

  // Con il mouse il sottomenu si apre passandoci sopra e il clic porta alla
  // sezione; col dito l'hover non c'è, quindi il primo tocco apre il sottomenu
  const handleSubmenuClick = (e, item) => {
    // detail 0: clic da tastiera (Invio), lì il sottomenu si apre già col focus
    if (e.detail === 0 || pointerTypeRef.current === 'mouse') {
      handleSmoothScroll(e, item.href);
      return;
    }
    e.preventDefault();
    setOpenSubmenu((open) => (open === item.label ? null : item.label));
  };

  // Si nasconde scorrendo verso il basso e ricompare tornando su (o in cima).
  // Controlla 50 ms dopo l'ultimo evento di scroll, per non scattare a ogni pixel.
  useEffect(() => {
    let timeout;

    const handleScroll = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        const currentScrollY = window.scrollY;
        const delta = currentScrollY - lastScrollYRef.current;

        if (delta > 0) {
          setIsHeaderVisible(false);
        } else if (delta < 0 || currentScrollY <= 0) {
          setIsHeaderVisible(true);
        }

        lastScrollYRef.current = currentScrollY;
      }, 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);


  const handleSmoothScroll = (e, href) => {
    e.preventDefault();
    setIsMenuOpen(false);
    setOpenSubmenu(null);
    setOpenMobileSubmenu(null);

    // L'hash lo aggiorna lo scrollspy mentre la pagina scorre (vedi useSectionUrl).
    // Se la sezione non è in questa pagina (es. /kitesurf/) si torna alla home,
    // che all'apertura scorre da sola fino alla sezione indicata dall'hash.
    if (!scrollToSection(href.replace('#', ''))) {
      window.location.assign(`/${window.location.search}${href}`);
    }
  };

  // Voce del sottomenu che corrisponde alla pagina aperta (es. /kitesurf/)
  const isCurrentPage = (href) => href?.startsWith('/') && window.location.pathname === href;

  // Sulla home il logo riporta in cima senza ricaricare, altrove porta alla home
  const handleLogoClick = (e) => {
    if (window.location.pathname !== '/') return;

    e.preventDefault();
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`${styles.header_container} ${
        isHeaderVisible ? styles.visible : styles.hidden
      }`}
    >
      <nav className={styles.header_nav}>
        <a href="/" className={styles.logo_container} onClick={handleLogoClick}>
          <img src={logoSrc} alt="YSBR" />
        </a>
        <div className={styles.nav_items}>
          {leftItems.map((item) =>
            item.children ? (
              // Voce con sottomenu: si apre al passaggio del mouse, col tocco o con il tasto Tab
              <div
                key={item.label}
                ref={submenuRef}
                className={`${styles.navDropdown} ${openSubmenu === item.label ? styles.open : ''}`}
              >
                <a
                  href={item.href}
                  className={styles.link}
                  aria-haspopup="true"
                  aria-expanded={openSubmenu === item.label}
                  onPointerDown={(e) => {
                    pointerTypeRef.current = e.pointerType;
                  }}
                  onClick={(e) => handleSubmenuClick(e, item)}
                >
                  {item.label}
                  <FaChevronDown className={styles.caret} aria-hidden="true" />
                </a>
                <div className={styles.submenu}>
                  <ul className={styles.submenuList}>
                    {item.children.map((child) => (
                      <li key={child.label}>
                        {child.locked ? (
                          <span className={styles.submenuLocked} aria-disabled="true" title={t("courses.comingSoon")}>
                            {child.label}
                            <FaLock className={styles.submenuLockIcon} />
                          </span>
                        ) : (
                          <a
                            href={child.href}
                            className={`${styles.submenuLink} ${isCurrentPage(child.href) ? styles.submenuLinkCurrent : ''}`}
                            aria-current={isCurrentPage(child.href) ? 'page' : undefined}
                          >
                            {child.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className={styles.link}
                onClick={(e) => handleSmoothScroll(e, item.href)}
              >
                {item.label}
              </a>
            )
          )}
          {rightItems.map((item) => {
            if (item.type === 'link' && item.locked) {
              return (
                <span key={item.label} className={styles.shopLink}>
                  {item.label}
                  <FaLock className={styles.lockIcon} />
                </span>
              );
            }
            return null;
          })}
          
          <div className={styles.right_actions}>
            {rightItems.map((item) => {
              if (item.type === 'button') {
                return (
                  <button
                    key={item.label}
                    className={styles.joinButton}
                    onClick={(e) => {
                      if (item.href) {
                        handleSmoothScroll(e, item.href);
                      }
                    }}
                  >
                    {item.label}
                  </button>
                );
              }
              return null;
            })}
          </div>
        </div>
        {/* Selettore lingua: fuori da nav_items così resta visibile anche su mobile */}
        <div className={styles.langDropdown} ref={langRef}>
          <button
            className={`${styles.langToggle} ${isLangOpen ? styles.langToggleActive : ""}`}
            onClick={() => setIsLangOpen(!isLangOpen)}
            aria-label="Select language"
          >
            {lang.toUpperCase()}
            <IoGlobeOutline size="1.4rem" />
          </button>
          {isLangOpen && (
            <div className={styles.langMenu}>
              <button
                className={`${styles.langOption} ${lang === "it" ? styles.langOptionActive : ""}`}
                onClick={() => { changeLang("it"); setIsLangOpen(false); }}
              >
                IT
              </button>
              <button
                className={`${styles.langOption} ${lang === "en" ? styles.langOptionActive : ""}`}
                onClick={() => { changeLang("en"); setIsLangOpen(false); }}
              >
                EN
              </button>
            </div>
          )}
        </div>
        <button
          className={`${styles.hamburger} ${isMenuOpen ? styles.open : ''}`}
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <span className={styles.hamburger_line}></span>
          <span className={styles.hamburger_line}></span>
          <span className={styles.hamburger_line}></span>
        </button>
        <div className={`${styles.mobile_menu} ${isMenuOpen ? styles.open : ''}`}>
          <div className={styles.mobile_left_links}>
            {leftItems.map((item) => {
              if (!item.children) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className={styles.link}
                    onClick={(e) => handleSmoothScroll(e, item.href)}
                  >
                    {item.label}
                  </a>
                );
              }

              // Sul telefono la voce con sottomenu è una tendina: un tocco la apre, uno la chiude
              const isOpen = openMobileSubmenu === item.label;
              const listId = `mobile-submenu-${item.label}`;
              return (
                <div key={item.label} className={styles.mobileGroup}>
                  <button
                    type="button"
                    className={`${styles.link} ${styles.mobileToggle} ${isOpen ? styles.mobileToggleOpen : ''}`}
                    aria-expanded={isOpen}
                    aria-controls={listId}
                    onClick={() => setOpenMobileSubmenu(isOpen ? null : item.label)}
                  >
                    {item.label}
                    <FaChevronDown
                      className={`${styles.mobileCaret} ${isOpen ? styles.mobileCaretOpen : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id={listId}
                    className={`${styles.mobileSublinks} ${isOpen ? styles.mobileSublinksOpen : ''}`}
                    inert={!isOpen}
                  >
                    <div className={styles.mobilePanel}>
                      {item.children.map((child) =>
                        child.locked ? (
                          <span key={child.label} className={styles.mobileSubitemLocked} aria-disabled="true">
                            {child.label}
                            <FaLock className={styles.mobileSublinkLockIcon} />
                          </span>
                        ) : (
                          <a
                            key={child.label}
                            href={child.href}
                            className={`${styles.mobileSubitem} ${isCurrentPage(child.href) ? styles.submenuLinkCurrent : ''}`}
                            aria-current={isCurrentPage(child.href) ? 'page' : undefined}
                          >
                            {child.label}
                            <FaChevronRight className={styles.mobileSubitemIcon} aria-hidden="true" />
                          </a>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={styles.mobile_right_links}>
            {rightItems.map((item) => {
              if (item.type === 'link') {
                // Voci bloccate (es. SHOP, Progetti, Corsi, FAQ) anche nel menu mobile
                if (item.locked) {
                  return (
                    <span key={item.label} className={styles.shopLink}>
                      {item.label}
                      <FaLock className={styles.lockIcon} />
                    </span>
                  );
                }
                // Altri link
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    className={styles.link}
                    onClick={(e) => handleSmoothScroll(e, item.href)}
                  >
                    {item.label}
                  </a>
                );
              } else if (item.type === 'button') {
                return (
                  <button
                    key={item.label}
                    className={styles.joinButton}
                    onClick={(e) => {
                      if (item.href) {
                        handleSmoothScroll(e, item.href);
                      }
                    }}
                  >
                    {item.label}
                  </button>
                );
              }
              return null;
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}

Header.propTypes = {
  leftItems: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      href: PropTypes.string.isRequired,
      // Sottomenu: voci con link a una pagina o bloccate (prossimamente)
      children: PropTypes.arrayOf(
        PropTypes.shape({
          label: PropTypes.string.isRequired,
          href: PropTypes.string,
          locked: PropTypes.bool,
        })
      ),
    })
  ),
  rightItems: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      href: PropTypes.string,
      type: PropTypes.oneOf(['link', 'button']).isRequired,
    })
  ),
  logoSrc: PropTypes.string.isRequired,
};

Header.defaultProps = {
  leftItems: [],
  rightItems: [],
};

export default Header;