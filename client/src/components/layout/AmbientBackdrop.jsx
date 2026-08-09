import './AmbientBackdrop.css';

export default function AmbientBackdrop() {
  return (
    <div className="abg" aria-hidden="true">
      <div className="abg-base" />
      <div className="abg-bloom" />
      <div className="abg-sheen" />
      <div className="abg-grain" />
    </div>
  );
}
