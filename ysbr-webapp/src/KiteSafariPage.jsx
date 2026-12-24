import { motion, MotionConfig } from 'framer-motion';
import {
  MdBeachAccess,
  MdDirectionsBoat,
  MdKitesurfing,
  MdRestaurant,
  MdSchool,
  MdSupport,
  MdSurfing,
} from 'react-icons/md';
import SiteLayout from './components/SiteLayout';
import PriceList from './components/PriceList';
import BookingBand from './components/BookingBand';
import FaqItem from './components/FaqItem';
import { LanguageProvider } from './context/LanguageProvider';
import { useLanguage } from './hooks/useLanguage';
import { useSectionUrl } from './hooks/useSectionUrl';
import { scrollToSection } from './utils/sections';
// Titoli, card, foto e bottoni sono quelli della pagina kitesurf: una sola
// grafica da ritoccare per tutte e due
import ui from './styles/kitesurf_page.module.css';
import styles from './styles/kite_safari_page.module.css';

import lagoon from './assets/kite-safari/lagoon.jpg';
import tandem from './assets/kite-safari/tandem.jpg';
import deck from './assets/kite-safari/deck.jpg';
import beach from './assets/kite-safari/beach.jpg';
import ride from './assets/kite-safari/ride.jpg';
import crewOnBoard from './assets/kite-safari/crew.jpg';
import jump from './assets/kite-safari/jump.jpg';
import routeMap from './assets/kite-safari/map.jpg';
// Foto di Saad Alaiyadhi, licenza Pexels (uso libero): pexels.com/photo/13010772
import reef from './assets/kite-safari/reef.jpg';
import boat from './assets/kite-safari/boat.jpg';
import cabin from './assets/kite-safari/cabin.jpg';
import lounge from './assets/kite-safari/lounge.jpg';
import salon from './assets/kite-safari/salon.jpg';
import restaurant from './assets/kite-safari/restaurant.jpg';
import alessandroPhoto from './assets/kite-safari/alessandro.jpg';
import benPhoto from './assets/kitesurf/ben.jpg';

// Modulo di iscrizione al viaggio: tutti i bottoni "Prenota" portano qui
const FORM_URL = 'https://www.cognitoforms.com/YSBR1/KITESAFARI1IscrizioneViaggio';

// Sezioni raggiungibili con un link diretto, es. www.ysbr.it/kite-safari/#price.
// In inglese in entrambe le lingue, come nella home (vedi utils/sections.js)
const SECTION_IDS = [
  'trip',
  'join',
  'program',
  'route',
  'nature',
  'boat',
  'crew',
  'price',
  'conditions',
  'refunds',
  'faq',
  'book',
];

// Le didascalie (alt) sono nelle traduzioni, nello stesso ordine
const GALLERY = [lagoon, tandem, deck];
const TRIP_PHOTOS = [beach, ride, crewOnBoard, jump];
const BOAT_PHOTOS = [boat, cabin, lounge, salon, restaurant];

// Foto nel cerchio delle schede, per nome (come in translations: kiteSafariPage.crew)
const CREW_PHOTOS = {
  Alessandro: alessandroPhoto,
  Ben: benPhoto,
};

// La chiave "icon" nelle traduzioni sceglie l'icona della card
const CARD_ICONS = {
  kite: MdKitesurfing,
  learn: MdSchool,
  relax: MdBeachAccess,
  boat: MdDirectionsBoat,
  food: MdRestaurant,
  activity: MdSurfing,
  support: MdSupport,
};

// Stessa entrata della pagina kitesurf: dissolvenza e leggera salita, una volta sola
const ENTRANCE = { duration: 0.6, ease: 'easeOut' };
const PageFade = motion.div;
const ContentRise = motion.div;

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function Photos({ photos, alts, className }) {
  return (
    <div className={className}>
      {photos.map((photo, i) => (
        <img
          key={photo}
          src={photo}
          alt={alts[i] ?? ''}
          className={ui.photo}
          loading="lazy"
          decoding="async"
        />
      ))}
    </div>
  );
}

// Card nera di "Come funziona", con un'icona al posto del numero
function IconCard({ icon, title, children }) {
  const Icon = CARD_ICONS[icon];
  return (
    <li className={ui.step}>
      {Icon && <Icon className={styles.stepIcon} aria-hidden="true" />}
      <h3 className={ui.stepTitle}>{title}</h3>
      {children}
    </li>
  );
}

function BookButton({ label }) {
  return (
    <a className={ui.buttonPrimary} href={FORM_URL} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}

// Pagina del Kite Safari (www.ysbr.it/kite-safari/): il programma del viaggio
// che prima girava in PDF, in una pagina sola per telefono e computer.
function KiteSafariContent() {
  const { t } = useLanguage();
  useSectionUrl(SECTION_IDS);

  const text = (key) => t(`kiteSafariPage.${key}`);
  const list = (key) => toArray(text(key));

  // Link interni alla pagina: stesso scorrimento morbido del menu, che tiene
  // conto dell'header fisso
  const goTo = (id) => (e) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    // "user": chi ha chiesto meno animazioni nel sistema vede solo la dissolvenza
    <MotionConfig reducedMotion="user">
      <PageFade initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={ENTRANCE}>
        <SiteLayout>
          <ContentRise initial={{ y: 40 }} animate={{ y: 0 }} transition={ENTRANCE}>
            {/* ===== Apertura ===== */}
            <section className={ui.hero}>
              <span className={ui.kicker}>{text('kicker')}</span>
              <h1 className={ui.title}>{text('title')}</h1>
              <p className={ui.subtitle}>{text('subtitle')}</p>
              <p className={ui.lead}>{text('lead')}</p>

              <ul className={ui.highlights}>
                {list('highlights').map((highlight) => (
                  <li key={highlight} className={ui.highlight}>
                    {highlight}
                  </li>
                ))}
              </ul>

              <div className={ui.actions}>
                <BookButton label={text('ctaBook')} />
                <a href="#program" className={ui.buttonSecondary} onClick={goTo('program')}>
                  {text('ctaProgram')}
                </a>
              </div>

              <Photos photos={GALLERY} alts={list('gallery')} className={ui.gallery} />
            </section>

            {/* ===== Il viaggio ===== */}
            <section id="trip" className={ui.story}>
              <div className={`${ui.storyGrid} ${styles.grid}`}>
                <Photos photos={TRIP_PHOTOS} alts={list('tripPhotos')} className={styles.collage} />
                <div>
                  <h2 className={ui.blockTitle}>{text('tripTitle')}</h2>
                  <p className={ui.body}>{text('trip')}</p>
                  <blockquote className={ui.quote}>{text('tripQuote')}</blockquote>
                  <p className={ui.body}>{text('tripOutro')}</p>
                  <ul className={`${ui.highlights} ${styles.pills}`}>
                    {list('activities').map((activity) => (
                      <li key={activity} className={ui.highlight}>
                        {activity}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* ===== Per chi è ===== */}
            <section id="join" className={ui.steps}>
              <h2 className={ui.sectionTitle}>{text('joinTitle')}</h2>
              <p className={ui.sectionIntro}>{text('joinIntro')}</p>
              <ul className={`${ui.stepList} ${styles.three}`}>
                {list('joinCards').map((card) => (
                  <IconCard key={card.title} icon={card.icon} title={card.title}>
                    <p className={ui.stepText}>{card.text}</p>
                  </IconCard>
                ))}
              </ul>
              <div className={`${styles.box} ${styles.boxDark}`}>
                <h3 className={styles.boxTitle}>{text('noWindTitle')}</h3>
                <p className={styles.boxText}>{text('noWindText')}</p>
              </div>
            </section>

            {/* ===== Programma: una scheda per giorno, con il giorno nella pillola ===== */}
            <section id="program" className={ui.prices}>
              <h2 className={ui.sectionTitle}>{text('programTitle')}</h2>
              <p className={`${ui.sectionIntro} ${styles.introLight}`}>
                {text('programIntro')}{' '}
                <a href="#conditions" className={styles.link} onClick={goTo('conditions')}>
                  {text('programLink')}
                </a>
              </p>
              <ol className={styles.days}>
                {list('program').map((step) => (
                  <li key={step.day} className={`${ui.person} ${styles.day}`}>
                    <span className={ui.personRole}>{step.day}</span>
                    <h3 className={styles.dayTitle}>{step.title}</h3>
                    <p className={ui.personBio}>{step.text}</p>
                  </li>
                ))}
              </ol>
              <div className={styles.box}>
                <h3 className={styles.boxTitle}>{text('transferTitle')}</h3>
                <p className={styles.boxText}>{text('transferText')}</p>
              </div>
            </section>

            {/* ===== Rotta ===== */}
            <section id="route" className={ui.community}>
              <div className={`${ui.communityGrid} ${styles.grid}`}>
                <div>
                  <h2 className={ui.blockTitle}>{text('routeTitle')}</h2>
                  {list('route').map((paragraph) => (
                    <p key={paragraph} className={ui.body}>
                      {paragraph}
                    </p>
                  ))}
                </div>
                <img
                  src={routeMap}
                  alt={text('routeMapAlt')}
                  className={`${ui.photo} ${styles.map}`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </section>

            {/* ===== Natura ===== */}
            <section id="nature" className={ui.prices}>
              <div className={`${ui.storyGrid} ${styles.grid}`}>
                <img
                  src={reef}
                  alt={text('naturePhotoAlt')}
                  className={`${ui.photo} ${ui.storyPhoto}`}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <h2 className={ui.blockTitle}>{text('natureTitle')}</h2>
                  <blockquote className={ui.quote}>{text('natureQuote')}</blockquote>
                  <ol className={styles.rules}>
                    {list('natureRules').map((rule, i) => (
                      <li key={rule} className={styles.rule}>
                        <span className={styles.ruleNumber} aria-hidden="true">
                          {i + 1}
                        </span>
                        {rule}
                      </li>
                    ))}
                  </ol>
                  <p className={`${ui.body} ${styles.note}`}>{text('natureNote')}</p>
                </div>
              </div>
            </section>

            {/* ===== Barca ===== */}
            <section id="boat" className={ui.steps}>
              <span className={`${ui.kicker} ${styles.centerKicker}`}>{text('boatKicker')}</span>
              <h2 className={ui.sectionTitle}>{text('boatTitle')}</h2>
              <p className={ui.sectionIntro}>{text('boatIntro')}</p>
              <Photos photos={BOAT_PHOTOS} alts={list('boatPhotos')} className={styles.boatPhotos} />
              <p className={`${ui.sectionIntro} ${styles.boatNote}`}>{text('boatNote')}</p>
            </section>

            {/* ===== Chi c'è a bordo ===== */}
            <section id="crew" className={ui.prices}>
              <h2 className={ui.sectionTitle}>{text('crewTitle')}</h2>
              <div className={`${ui.people} ${styles.crew}`}>
                {list('crew').map((person) => (
                  <article key={person.name} className={ui.person}>
                    <span className={ui.personRole}>{person.role}</span>
                    <div className={ui.personHead}>
                      {CREW_PHOTOS[person.name] && (
                        <img
                          src={CREW_PHOTOS[person.name]}
                          alt={person.name}
                          className={ui.personPhoto}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                      <div className={ui.personHeadText}>
                        <h3 className={ui.personName}>{person.name}</h3>
                        <span className={ui.personFact}>{person.fact}</span>
                      </div>
                    </div>
                    <p className={ui.personBio}>{person.bio}</p>
                  </article>
                ))}
              </div>
              <p className={`${ui.closing} ${styles.crewClosing}`}>{text('crewClosing')}</p>
            </section>

            {/* ===== Quota ===== */}
            <section id="price" className={ui.steps}>
              <h2 className={ui.sectionTitle}>{text('priceTitle')}</h2>
              <p className={styles.price}>
                <span className={ui.membersNumber}>{text('price')}</span>
                <span className={ui.membersLabel}>{text('priceLabel')}</span>
              </p>
              <p className={`${ui.kicker} ${styles.centerKicker}`}>{text('includedTitle')}</p>
              <ul className={ui.stepList}>
                {list('included').map((card) => (
                  <IconCard key={card.title} icon={card.icon} title={card.title}>
                    <ul className={styles.included}>
                      {card.items.map((item) => (
                        <li key={item} className={ui.stepText}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </IconCard>
                ))}
              </ul>
              <div className={`${styles.box} ${styles.boxDark}`}>
                <h3 className={styles.boxTitle}>{text('membershipTitle')}</h3>
                <p className={styles.boxText}>{text('membershipText')}</p>
              </div>
              <div className={ui.actions}>
                <BookButton label={text('ctaBook')} />
              </div>
            </section>

            {/* ===== Condizioni: gli stessi riquadri del listino ===== */}
            <section id="conditions" className={ui.prices}>
              <h2 className={ui.sectionTitle}>{text('conditionsTitle')}</h2>
              <div className={ui.pricesInner}>
                <PriceList sections={list('conditions')} layout="row" />
              </div>
            </section>

            {/* ===== Rimborsi ===== */}
            <section id="refunds" className={ui.steps}>
              <h2 className={ui.sectionTitle}>{text('refundTitle')}</h2>
              <p className={ui.sectionIntro}>{text('refundIntro')}</p>
              <ul className={`${ui.stepList} ${styles.three}`}>
                {list('refunds').map((refund) => (
                  <li key={refund.when} className={ui.step}>
                    <span className={ui.stepNumber}>{refund.amount}</span>
                    <h3 className={ui.stepTitle}>{refund.when}</h3>
                    <p className={ui.stepText}>{refund.text}</p>
                  </li>
                ))}
              </ul>
              <div className={`${styles.box} ${styles.boxDark}`}>
                <h3 className={styles.boxTitle}>{text('refundSwapTitle')}</h3>
                <p className={styles.boxText}>{text('refundSwapText')}</p>
              </div>
            </section>

            {/* ===== Domande frequenti ===== */}
            <section id="faq" className={ui.faq}>
              <h2 className={ui.sectionTitle}>{text('faqTitle')}</h2>
              <div className={ui.faqList}>
                {list('faq').map((item) => (
                  <FaqItem key={item.question} question={item.question} answer={item.answer} />
                ))}
              </div>
            </section>

            {/* ===== Prenota ===== */}
            <section id="book" className={ui.steps}>
              <h2 className={ui.sectionTitle}>{text('bookTitle')}</h2>
              <p className={ui.sectionIntro}>{text('bookIntro')}</p>
              <ol className={`${ui.stepList} ${styles.three}`}>
                {list('bookSteps').map((step, i) => (
                  <li key={step.title} className={ui.step}>
                    <span className={ui.stepNumber} aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className={ui.stepTitle}>{step.title}</h3>
                    <p className={ui.stepText}>{step.text}</p>
                  </li>
                ))}
              </ol>
              <div className={ui.actions}>
                <BookButton label={text('ctaBook')} />
              </div>
            </section>

            {/* ===== Chiusura: saluto e contatti ===== */}
            <section className={ui.prices}>
              <div className={`${ui.finale} ${styles.finale}`}>
                <p className={ui.closing}>{text('closing')}</p>
                <BookingBand title={text('contactsTitle')} />
                <p className={styles.credits}>{text('credits')}</p>
              </div>
            </section>
          </ContentRise>
        </SiteLayout>
      </PageFade>
    </MotionConfig>
  );
}

function KiteSafariPage() {
  return (
    <LanguageProvider page="kiteSafari">
      <KiteSafariContent />
    </LanguageProvider>
  );
}

export default KiteSafariPage;
