import './Hero.css';

/**
 * Workshop introduction with the primary call to action.
 * The headline breaks after "Build your" on phones and tablets and after
 * "digital" on desktop, matching the reference layouts; the spans only
 * control line breaks, so screen readers hear one sentence.
 *
 * @param {{ id: string, ctaHref: string, image: { src: string, alt: string, width: number, height: number } }} props
 */
export default function Hero({ id, ctaHref, image }) {
  return (
    <section className="hero" id={id} aria-labelledby={`${id}-title`}>
      <div className="hero__inner container">
        <div className="hero__content">
          <p className="hero__eyebrow">Live online workshop</p>
          <h1 className="hero__title" id={`${id}-title`}>
            <span className="hero__title-start">Build your</span>{' '}
            <span className="hero__title-end">
              digital <span className="hero__title-last">confidence.</span>
            </span>
          </h1>
          <p className="hero__lead">
            A practical introduction to digital workflows for everyday work.
          </p>
          <p className="hero__meta">90 minutes • Beginner friendly</p>
          <a className="hero__cta button" href={ctaHref}>
            Reserve a seat
          </a>
        </div>

        <img
          className="hero__image"
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          decoding="async"
        />
      </div>
    </section>
  );
}
