import './mathieu.css';
import './mathieuMobile.css';
import './cv.css';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import profil from '../../Assets/Mathieu/profil.jpg';
import automate from '../../Assets/Mathieu/automate.jpg';
import videotron from '../../Assets/Mathieu/videotron.jpg';
import rem from '../../Assets/HuetREM.svg';
import cvIcon from '../../Assets/MathieuCV.png';


/*
Page "Mathieu" : résumé du CV (expériences, formation, aptitudes, certifications).
*/

// Chemin d'un fichier du dossier public (gère les espaces et parenthèses dans le nom)
const pub = (name) => `${process.env.PUBLIC_URL}/${encodeURIComponent(name)}`;

/*
Expériences : chaque expérience occupe un écran complet.
- description : paragraphes de détails (optionnel). Un paragraphe avec un lien vers une page du site :
  { avant: 'texte ', lien: 'texte du lien', route: '/page', apres: ' suite du texte' }
- taches : liste à puces
- images : autant d'images que voulu ({ src, alt, contain }) ; contain = true pour un logo
  Une vidéo s'ajoute avec type: 'video' (ex. un fichier du dossier public : `${process.env.PUBLIC_URL}/MaVideo.mp4`)
  (pour ajouter une image : l'importer en haut du fichier puis l'ajouter au tableau)
*/
// Couleurs de fond des expériences, en alternance (voir cv.css)
const SLIDE_THEMES = ['cv-slide-dark', 'cv-slide-green', 'cv-slide-lime'];

const experiences = [
  {
    poste: 'Gestionnaire technique des STI (Systèmes de transport intelligent)',
    entreprise: 'Grimard',
    date: 'Depuis 2023',
    lieu: null,
    description: [],
    taches: [
      "Gestion, intégration et mise en service des équipements STI du projet du pont-tunnel Louis-Hippolyte-La Fontaine.",
    ],
    images: [
      { src: automate, alt: "Armoire d'automates et de borniers" },
      { src: pub('grimard (1).jpg'), alt: 'Salle électrique du projet' },
      { src: pub('grimard (2).jpg'), alt: 'Chantier du pont-tunnel Louis-Hippolyte-La Fontaine' },
    ],
  },
  {
    poste: 'Technicien systèmes et réseaux',
    entreprise: 'GPMM Opération & Maintenance',
    date: '2023',
    lieu: 'Brossard',
    description: [],
    taches: [
      'Planification des interventions de maintenance.',
      'Surveillance et bon fonctionnement du réseau du REM.',
    ],
    images: [
      { src: pub('rem (1).jpg'), alt: "Cabine d'un train du REM" },
      { src: pub('rem1.jpg'), alt: 'Salle technique du REM' },
      { src: pub('rem (1).mp4'), alt: 'Vidéo du REM', type: 'video' },
      { src: pub('rem4.mp4'), alt: 'Vidéo du REM', type: 'video' },
      { src: rem, alt: 'Logo REM', contain: true },
    ],
    route: '/gpmm',
  },
  {
    poste: 'Enseignant',
    entreprise: 'École professionnelle de métiers',
    date: '2022',
    lieu: 'Saint-Jean-sur-Richelieu',
    description: [],
    taches: [
      "Enseignement du DEP en installation et réparation d'équipements de télécommunication.",
    ],
    images: [
      { src: pub('enseignant (3).jpg'), alt: 'Atelier de télécommunication' },
      { src: pub('enseignant (5).jpg'), alt: 'Local de télécommunication' },
      { src: pub('enseignant (1).jpg'), alt: "Tour d'entraînement de l'école" },
      { src: pub('enseignant (4).jpg'), alt: "Laboratoire de l'école" },
    ],
  },
  {
    poste: 'Technicien senior STI',
    entreprise: 'Innovation Mi8',
    date: '2021 – 2022',
    lieu: 'Montréal',
    description: [
      {
        avant: "Pour suivre à distance l'état des équipements installés dans les chantiers (alimentation solaire, batteries, réseau), j'ai conçu et développé ",
        lien: 'Battery Monitoring',
        route: '/battery_monitoring',
        apres: ", une application web qui collecte les données des équipements (SNMP, UDP) et affiche en temps réel le niveau des batteries et l'historique de chaque site.",
      },
    ],
    taches: [
      "Intégration, avec la Ville de Montréal et le ministère des Transports du Québec, de nouvelles technologies de radar micro-ondes pour le constat de l'état des routes.",
      "Installation, maintenance et réparation d'équipements d'alimentation solaire, câblage réseau, LTE, Bluetooth, Wi-Fi, afficheurs dynamiques et radars micro-ondes.",
      "Développement d'applications de surveillance des données et des logs des équipements de chantier (Python, JavaScript).",
    ],
    images: [
      { src: pub('mi8 (2).jpg'), alt: "Véhicules d'Innovation Mi8" },
      { src: pub('mi8 (1).jpg'), alt: 'Panneau à message variable près du tunnel Louis-Hippolyte-La Fontaine' },
    ],
    route: '/mi8',
  },
  {
    poste: 'Technicien qualité technique',
    entreprise: 'Vidéotron',
    date: '2015 – 2021',
    lieu: 'Montréal',
    description: [],
    taches: [
      'Installation et réparation des services des clients résidentiels.',
      "Maintenance du réseau de Vidéotron en collaboration avec l'équipe réseau.",
    ],
    images: [
      { src: videotron, alt: 'Câblage coaxial dans un local technique' },
      { src: `${process.env.PUBLIC_URL}/Toron.mp4`, alt: 'Travail sur un toron en hauteur', type: 'video' },
    ],
  },
];

const formations = [
  { diplome: 'Certificat en télécommunications', ecole: 'Université du Québec à Montréal', date: '2017 – 2020', note: 'GPA : 3,37', route: '/uqam' },
  { diplome: 'Software Engineering Immersive', ecole: 'Codeworks', date: '2022 – 2023', route: '/codeworks' },
  { diplome: "DEP en installation et réparation d'équipements de télécommunication", ecole: 'École professionnelle de métiers', date: '2012 – 2014' },
];

const aptitudes = [
  { titre: "Programmation d'automates", detail: 'PLC : entrées/sorties numériques et analogiques · Modbus · SNMP · OPC' },
  { titre: 'Infrastructure réseau', detail: 'Active Directory · VMware' },
  { titre: 'Vidéosurveillance', detail: 'Genetec Omnicast' },
  { titre: "Contrôle d'accès", detail: 'Genetec Synergis' },
  { titre: 'Téléphonie IP', detail: 'Asterisk · Sipelia · Cisco' },
  { titre: 'Lecture de plans', detail: "Conception et compréhension de dessins d'ingénierie" },
  { titre: 'Résolution de problèmes', detail: null },
  { titre: "Sens des priorités et de l'organisation", detail: null },
];

const certifications = [
  'Genetec — Synergis, Omnicast, Enterprise',
  'Commend — Téléphonie IP',
  'Plateforme élévatrice (nacelle) — types 3A, 2B et 3B',
  'Travaux en hauteur',
  'ASP Construction',
  'Bureau de la sécurité privée (carte BSP)',
];


// Galerie d'images d'une expérience : grande image + vignettes
function ExperienceGallery ({ images }) {
  const [selected, setSelected] = useState(0);

  if (!images || images.length === 0) return null;

  const current = images[Math.min(selected, images.length - 1)];

  return (
    <div className='cv-slide-gallery'>
      <div className={current.contain || current.type === 'video' ? 'cv-slide-main cv-slide-main-contain' : 'cv-slide-main'}>
        {current.type === 'video'
          ? <video
              key={current.src}
              className='cv-slide-video'
              src={current.src}
              aria-label={current.alt}
              autoPlay
              muted
              loop
              playsInline
              controls
            />
          : <img src={current.src} alt={current.alt} />
        }
      </div>
      {images.length > 1 &&
        <div className='cv-slide-thumbs'>
          {images.map((img, i) => (
            img.type === 'video'
              ? <div
                  key={i}
                  className={i === selected ? 'cv-thumb cv-thumb-video cv-thumb-active' : 'cv-thumb cv-thumb-video'}
                  onClick={() => setSelected(i)}
                >
                  <video src={`${img.src}#t=1`} muted playsInline preload='metadata' />
                  <i className='fa-solid fa-play' />
                </div>
              : <img
                  key={i}
                  src={img.src}
                  alt={img.alt}
                  className={i === selected ? 'cv-thumb cv-thumb-active' : 'cv-thumb'}
                  onClick={() => setSelected(i)}
                />
          ))}
        </div>
      }
    </div>
  );
}

function Mathieu () {
  let navigate = useNavigate();
  const slideRefs = useRef([]);

  // Défilement aimanté entre les expériences (seulement sur cette page)
  useEffect(() => {
    const html = document.documentElement;
    html.style.scrollSnapType = 'y proximity';
    return () => { html.style.scrollSnapType = ''; };
  }, []);

  const scrollToSlide = (index) => {
    const el = slideRefs.current[index];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Télécharge le CV en PDF
  const onButtonClick = () => {
    fetch('Mathieu_Huet_Resume.pdf').then(response => {
      response.blob().then(blob => {
        const fileURL = window.URL.createObjectURL(blob);
        let alink = document.createElement('a');
        alink.href = fileURL;
        alink.download = 'Mathieu_Huet_CV.pdf';
        alink.click();
      })
    })
  }

  return (
    <div className='cv-page'>

      {/* En-tête */}
      <section className='cv-hero'>
        <img className='cv-photo' src={profil} alt='Mathieu Huet' />
        <div className='cv-hero-text'>
          <div className='cv-name'>Mathieu Huet</div>
          <div className='cv-subtitle'>
            <span className='highlighted-text'>Expert en télécommunications</span>
          </div>
          <div className='cv-current'>
            Gestionnaire technique des Systèmes de transport intelligent (STI) chez Grimard
          </div>
          <div className='cv-contact'>
            <span><i className='fa-solid fa-location-dot' /> Montréal, Canada</span>
            <a href='mailto:mathieuhuet@live.ca'><i className='fa-solid fa-envelope' /> mathieuhuet@live.ca</a>
          </div>
          <button className='cv-download' onClick={onButtonClick}>
            <img src={cvIcon} alt='' />
            Télécharger mon CV
          </button>
        </div>
      </section>

      {/* Expériences : une par écran */}
      <section className='cv-section cv-exp-intro'>
        <h2 className='cv-section-title'>Expériences professionnelles</h2>
        <div className='cv-exp-index'>
          {experiences.map((exp, i) => (
            <div className='cv-exp-index-item' key={exp.entreprise + exp.date} onClick={() => scrollToSlide(i)}>
              <span className='cv-exp-date'>{exp.date}</span>
              <span>{exp.entreprise}</span>
            </div>
          ))}
        </div>
      </section>

      {experiences.map((exp, i) => (
        <section
          className={`cv-slide ${SLIDE_THEMES[i % SLIDE_THEMES.length]}`}
          key={exp.entreprise + exp.date}
          ref={(el) => { slideRefs.current[i] = el; }}
        >
          <div className={exp.images && exp.images.length > 0 ? 'cv-slide-content' : 'cv-slide-content cv-slide-content-noimg'}>
            <div className='cv-slide-text'>
              <div className='cv-slide-counter'>
                {String(i + 1).padStart(2, '0')} / {String(experiences.length).padStart(2, '0')}
              </div>
              <div className='cv-exp-date'>
                {exp.date}{exp.lieu ? ` · ${exp.lieu}` : ''}
              </div>
              <div className='cv-slide-poste'>{exp.poste}</div>
              <div className='cv-slide-entreprise'>{exp.entreprise}</div>
              {exp.description && exp.description.map((d, k) => (
                typeof d === 'string'
                  ? <p className='cv-slide-description' key={k}>{d}</p>
                  : <p className='cv-slide-description' key={k}>
                      {d.avant}
                      <span className='cv-inline-link' onClick={() => navigate(d.route)}>{d.lien}</span>
                      {d.apres}
                    </p>
              ))}
              <ul className='cv-exp-taches'>
                {exp.taches.map((t) => <li key={t}>{t}</li>)}
              </ul>
              {exp.route &&
                <div className='cv-link individual-link-text' onClick={() => navigate(exp.route)}>
                  Voir les projets
                </div>
              }
            </div>
            <ExperienceGallery images={exp.images} />
          </div>
          <div className='cv-slide-nav'>
            <button
              className='cv-slide-button'
              style={{ visibility: i > 0 ? 'visible' : 'hidden' }}
              onClick={() => scrollToSlide(i - 1)}
              aria-label='Expérience précédente'
            >
              <i className='fa-solid fa-chevron-up' />
            </button>
            <button
              className='cv-slide-button'
              style={{ visibility: i < experiences.length - 1 ? 'visible' : 'hidden' }}
              onClick={() => scrollToSlide(i + 1)}
              aria-label='Expérience suivante'
            >
              <i className='fa-solid fa-chevron-down' />
            </button>
          </div>
        </section>
      ))}

      {/* Formation */}
      <section className='cv-section'>
        <h2 className='cv-section-title'>Formation</h2>
        <div className='cv-grid'>
          {formations.map((f) => (
            <div
              className={f.route ? 'cv-tile cv-tile-clickable' : 'cv-tile'}
              key={f.diplome}
              onClick={f.route ? () => navigate(f.route) : undefined}
            >
              <div className='cv-exp-date'>{f.date}</div>
              <div className='cv-tile-title'>{f.diplome}</div>
              <div className='cv-tile-sub'>{f.ecole}</div>
              {f.note && <div className='cv-tile-note'>{f.note}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Aptitudes */}
      <section className='cv-section'>
        <h2 className='cv-section-title'>Aptitudes</h2>
        <div className='cv-grid'>
          {aptitudes.map((a) => (
            <div className='cv-tile' key={a.titre}>
              <div className='cv-tile-title'>{a.titre}</div>
              {a.detail && <div className='cv-tile-sub'>{a.detail}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <section className='cv-section'>
        <h2 className='cv-section-title'>Certifications</h2>
        <div className='cv-chips'>
          {certifications.map((c) => <span className='cv-chip' key={c}>{c}</span>)}
        </div>
      </section>

    </div>
  );
}

export default Mathieu;
