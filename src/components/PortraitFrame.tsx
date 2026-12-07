import { profile } from '../data/portfolio';

interface PortraitFrameProps {
  forceColor?: boolean;
}

/**
 * Editorial monochrome studio portrait framed in an architectural double-bezel mat.
 * Uses multiply blending over tuned silver-gray (dark) or warm-paper (light) backing,
 * blooming smoothly to natural color on hover or during the guided tour.
 */
export function PortraitFrame({ forceColor = false }: PortraitFrameProps) {
  return (
    <figure
      className={`portrait-card ${forceColor ? 'is-tour-bloom' : ''}`}
      aria-label={`${profile.name} portrait`}
    >
      <div className="portrait-inner">
        <img
          src="/portrait.jpg"
          alt={profile.name}
          className="portrait-img"
          loading="eager"
          decoding="async"
        />
        <div className="portrait-vignette" aria-hidden="true" />
        <figcaption className="portrait-caption">
          <span>{profile.shortName}</span>
          <span>PH · GMT+8</span>
        </figcaption>
      </div>
    </figure>
  );
}
