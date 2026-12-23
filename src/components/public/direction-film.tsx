"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

/**
 * Le film d'accueil de la cheffe du garage.
 * - Poster seul par défaut sur mobile, en économie de données ou mouvement réduit.
 * - Lecture muette automatique sur grand écran quand le film entre dans le champ,
 *   puis pause hors champ (aucune lecture en arrière-plan).
 * - Le son reste désactivé tant que le visiteur ne l'active pas.
 */
export function DirectionFilm({
  src,
  poster,
  name,
  role,
}: {
  src: string;
  poster: string;
  name: string;
  role: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const utilisateurPause = useRef(false);
  const [enLecture, setEnLecture] = useState(false);
  const [son, setSon] = useState(false);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const economieDonnees =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const grandEcran = window.matchMedia("(min-width: 768px)").matches;
    const autoAutorise = !mouvementReduit && !economieDonnees && grandEcran;

    if (!autoAutorise) return;

    const observateur = new IntersectionObserver(
      (entrees) => {
        const entree = entrees[0];
        if (!entree) return;
        if (entree.isIntersecting) {
          if (!utilisateurPause.current && video.paused) {
            video.muted = true;
            void video.play().catch(() => {
              // Autoplay refusé : le poster et le bouton Lire restent disponibles.
            });
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.45 },
    );
    observateur.observe(video);
    return () => {
      observateur.disconnect();
      video.pause();
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) video.muted = !son;
  }, [son]);

  function basculerLecture() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      utilisateurPause.current = false;
      video.muted = !son;
      void video.play().catch(() => setErreur(true));
    } else {
      utilisateurPause.current = true;
      video.pause();
    }
  }

  function basculerSon() {
    const video = videoRef.current;
    if (!video) return;
    const suivant = !son;
    setSon(suivant);
    if (video) video.muted = !suivant;
    if (suivant && video?.paused) {
      utilisateurPause.current = false;
      void video.play().catch(() => {
        // Si la lecture échoue, le visiteur peut toujours relancer avec Lire.
      });
    }
  }

  return (
    <figure className="direction-film" aria-labelledby="film-legende">
      <div className="direction-film__screen">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={`Vidéo d'accueil : ${name}, ${role}, présente l'écusson du garage.`}
          onPlay={() => setEnLecture(true)}
          onPause={() => setEnLecture(false)}
          onError={() => setErreur(true)}
        />
        {!enLecture && (
          <button
            type="button"
            className="direction-film__overlay"
            onClick={basculerLecture}
            aria-label={`Lire la vidéo d'accueil de ${name}`}
          >
            <span className="direction-film__play" aria-hidden="true">
              <Play size={26} fill="currentColor" strokeWidth={1.5} />
            </span>
            <span className="direction-film__overlay-label">Voir le mot d&apos;accueil</span>
          </button>
        )}
      </div>
      <figcaption id="film-legende" className="direction-film__caption">
        {erreur
          ? "La vidéo n'a pas pu être chargée. Le portrait et le texte ci-contre restent disponibles."
          : `Film d'accueil — ${name}, ${role}.`}
      </figcaption>
      <div className="direction-film__bar">
        <button
          type="button"
          className="direction-film__ctrl"
          onClick={basculerLecture}
          aria-label={enLecture ? "Mettre la vidéo en pause" : "Lire la vidéo"}
        >
          {enLecture ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          {enLecture ? "Pause" : "Lire"}
        </button>
        <button
          type="button"
          className="direction-film__ctrl"
          onClick={basculerSon}
          aria-pressed={son}
          aria-label={son ? "Couper le son de la vidéo" : "Activer le son de la vidéo"}
        >
          {son ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
          {son ? "Son activé" : "Activer le son"}
        </button>
        <span className="direction-film__meta" aria-hidden="true">
          4 secondes · lecture en boucle
        </span>
      </div>
    </figure>
  );
}
