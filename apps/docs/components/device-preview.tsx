/**
 * The mobile components run in React Native, so the site does not fake them
 * in a browser. Each component page shows this phone frame: with a recording
 * of the real component — filmed on a physical phone — playing inside it, or,
 * until the recording lands, a note saying exactly that. The page's props,
 * code, and notes below carry the full documentation either way.
 */
export function DevicePreview({ name, videoSrc }: { name: string; videoSrc?: string }) {
  return (
    <div className="device-preview">
      <div className="device-preview-phone">
        <div className="device-preview-notch" aria-hidden />
        <div className={`device-preview-screen${videoSrc ? " has-video" : ""}`}>
          {videoSrc ? (
            // eslint-disable-next-line jsx-a11y/media-has-caption
            <video
              src={videoSrc}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label={`${name} filmed on a real phone`}
            />
          ) : (
            <>
              <span className="device-preview-name">{name}</span>
              <p className="device-preview-note">
                Filmed on a real phone.
                <br />
                The recording lands here at launch.
              </p>
              <div className="device-preview-chips">
                <span>iOS 26 · native glass</span>
                <span>iOS &lt; 26 · Glacia glass</span>
                <span>Android · Glacia glass</span>
              </div>
            </>
          )}
        </div>
      </div>
      <p className="device-preview-caption">
        React Native components are not rendered in the browser — what you see on a phone is
        the real thing, so that is what we show.
      </p>
    </div>
  );
}
