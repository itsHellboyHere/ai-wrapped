// Background — animated mesh gradient blobs plus a grain overlay. Colours follow the CSS variables.
export default function Background() {
  return (
    <>
      <div className="mesh" aria-hidden="true">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
