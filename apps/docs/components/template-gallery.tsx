"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "./i18n";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "./icons";

export interface TemplateGalleryImage {
  src: string;
  alt: string;
  label: string;
  eager?: boolean;
}

interface TemplateGalleryProps {
  platform: "Web" | "Mobile";
  featured: TemplateGalleryImage[];
  pages: TemplateGalleryImage[];
}

export function TemplateGallery({ platform, featured, pages }: TemplateGalleryProps) {
  const { t } = useLanguage();
  const images = [...featured, ...pages];
  const [index, setIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const move = useCallback(
    (step: number) => {
      setIndex((current) =>
        current === null ? current : (current + step + images.length) % images.length,
      );
    },
    [images.length],
  );

  useEffect(() => {
    if (index === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [close, index, move]);

  const figure = (image: TemplateGalleryImage, imageIndex: number) => (
    <figure key={`${image.src}-${imageIndex}`} style={{ margin: 0 }}>
      <button
        type="button"
        className="template-shot-button"
        onClick={() => setIndex(imageIndex)}
        aria-label={t("View {label} full screen", { label: image.label })}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt={image.alt}
          loading={image.eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={image.eager ? "high" : undefined}
          style={{ maxWidth: "100%" }}
        />
      </button>
      <figcaption style={{ fontSize: "12.5px", color: "var(--text-3)", marginTop: 6 }}>
        {image.label}
      </figcaption>
    </figure>
  );

  const current = index === null ? null : images[index];

  return (
    <>
      {featured.length > 0 && (
        <section className={`template-shots template-shots-${platform.toLowerCase()}`}>
          {featured.map((image, imageIndex) => figure(image, imageIndex))}
        </section>
      )}
      {platform === "Mobile" && (
        <p className="template-shots-note">
          {t("Screenshots filmed on a real phone — the same screens with the full Liquid Glass engine.")}
        </p>
      )}
      {pages.length > 0 && (
        <section className="template-all-pages">
          <div className="template-all-pages-grid">
            {pages.map((image, pageIndex) => figure(image, featured.length + pageIndex))}
          </div>
        </section>
      )}

      {current && index !== null && (
        <div
          className="template-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t("Image viewer")}
          onClick={close}
          onTouchStart={(event) => {
            touchX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < 48) return;
            move(end < start ? 1 : -1);
          }}
        >
          <button
            ref={closeRef}
            type="button"
            className="template-lightbox-button template-lightbox-close"
            onClick={(event) => {
              event.stopPropagation();
              close();
            }}
            aria-label={t("Close image viewer")}
          >
            <CloseIcon width={20} height={20} />
            <span>{t("Close")}</span>
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                className="template-lightbox-button template-lightbox-prev"
                onClick={(event) => {
                  event.stopPropagation();
                  move(-1);
                }}
                aria-label={t("Previous image")}
              >
                <ArrowLeftIcon width={22} height={22} />
              </button>
              <button
                type="button"
                className="template-lightbox-button template-lightbox-next"
                onClick={(event) => {
                  event.stopPropagation();
                  move(1);
                }}
                aria-label={t("Next image")}
              >
                <ArrowRightIcon width={22} height={22} />
              </button>
            </>
          )}

          <figure className="template-lightbox-figure" onClick={(event) => event.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src} alt={current.alt} />
            <figcaption className="template-lightbox-caption">
              <span>{current.label}</span>
              <span>{t("{current} of {total}", { current: index + 1, total: images.length })}</span>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
