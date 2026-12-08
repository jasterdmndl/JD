import { profile } from '../data/portfolio';

export type PortraitPose = 'center' | 'left' | 'up' | 'right' | 'irritated';

const POSE_SOURCES: { pose: PortraitPose; src: string }[] = [
  { pose: 'center', src: '/portrait.jpg' },
  { pose: 'left', src: '/portrait-gaze/left.jpg' },
  { pose: 'up', src: '/portrait-gaze/up.jpg' },
  { pose: 'right', src: '/portrait-gaze/right.jpg' },
  { pose: 'irritated', src: '/portrait-gaze/irritated.jpg' },
];

interface PortraitFrameProps {
  forceColor?: boolean;
  pose?: PortraitPose;
}

/**
 * Editorial monochrome studio portrait framed in an architectural double-bezel mat.
 * Stacks preloaded gaze-pose frames so eyes/head turn smoothly to track the drone
 * while keeping the bezel frame completely still.
 */
export function PortraitFrame({ forceColor = false, pose = 'center' }: PortraitFrameProps) {
  return (
    <figure
      className={`portrait-card ${forceColor ? 'is-tour-bloom' : ''}`}
      aria-label={`${profile.name} portrait`}
    >
      <div className="portrait-inner">
        {POSE_SOURCES.map((entry) => {
          const isCenter = entry.pose === 'center';
          const isActive = entry.pose === pose;
          return (
            <img
              key={entry.pose}
              src={entry.src}
              alt={isCenter ? profile.name : ''}
              aria-hidden={isCenter ? undefined : true}
              className={`portrait-img portrait-pose-layer ${isActive ? 'is-active' : ''}`}
              loading="eager"
              decoding="async"
            />
          );
        })}
        <div className="portrait-vignette" aria-hidden="true" />
        <figcaption className="portrait-caption">
          <span>{profile.shortName}</span>
          <span>PH · GMT+8</span>
        </figcaption>
      </div>
    </figure>
  );
}
