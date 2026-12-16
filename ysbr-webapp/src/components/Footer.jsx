import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import styles from '../styles/footer.module.css';
import { useLanguage } from '../context/LanguageContext';
import { replaceHash } from '../utils/sections';
import PrivacyModal from './PrivacyModal';

import { FaInstagram } from "react-icons/fa";
import { FaWhatsapp } from "react-icons/fa";

// www.ysbr.it/#privacy apre subito l'informativa: è il link da dare ai moduli
// esterni (Cognito Forms) dove si chiede di confermare di averla letta
const isPrivacyLink = () => window.location.hash === '#privacy';

function Footer({ logoSrc, address, piva, statuteLink, instagramUrl, whatsappUrl }) {
  const { t } = useLanguage();
  const [privacyOpen, setPrivacyOpen] = useState(isPrivacyLink);

  useEffect(() => {
    const openFromLink = () => {
      if (isPrivacyLink()) setPrivacyOpen(true);
    };
    window.addEventListener('hashchange', openFromLink);
    return () => window.removeEventListener('hashchange', openFromLink);
  }, []);

  // Via anche l'hash, altrimenti ricaricando la pagina l'informativa si riaprirebbe
  const closePrivacy = () => {
    setPrivacyOpen(false);
    if (isPrivacyLink()) replaceHash('');
  };

  return (
    <footer className={styles.footer_container}>
      <div className={styles.footer_content}>
        <div className={styles.footer_content_left}>
          <div className={styles.logo_container}>
            <img src={logoSrc} alt="YSBR Logo" className={styles.logo} />
          </div>

          <div className={styles.info_container}>
            <p className={styles.address}>{address}</p>
            <p className={styles.piva}>{piva}</p>
            <div className={styles.links_row}>
              <a href={statuteLink} target="_blank" rel="noopener noreferrer" className={styles.statute_link}>
                {t("footer.statute")}
              </a>
              <span className={styles.link_separator}>·</span>
              <a
                href="https://drive.google.com/file/d/1xUyJE6UVR3h7eXEJSrmVU2qfyQArD6rd/view?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.statute_link}
              >
                {t("footer.safeguarding")}
              </a>
              <span className={styles.link_separator}>·</span>
              <button className={styles.privacy_link} onClick={() => setPrivacyOpen(true)}>
                {t("footer.privacy")}
              </button>
            </div>
          </div>
        </div>

        {/* Icone Social a Destra */}
        <div className={styles.social_container}>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("footer.instagram")}
            className={styles.social_icon_container_link}
          >
            <FaInstagram className={styles.social_icon} />
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("footer.whatsapp")}
            className={styles.social_icon_container_link}
          >
            <FaWhatsapp className={styles.social_icon} />
          </a>
        </div>
      </div>
      <PrivacyModal isOpen={privacyOpen} onClose={closePrivacy} />
    </footer>
  );
}

Footer.propTypes = {
  logoSrc: PropTypes.string.isRequired,
  address: PropTypes.string.isRequired,
  piva: PropTypes.string.isRequired,
  statuteLink: PropTypes.string.isRequired,
  instagramUrl: PropTypes.string.isRequired,
  whatsappUrl: PropTypes.string.isRequired,
};

export default Footer;