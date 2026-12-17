import { Link } from "@tanstack/react-router";

export function VideoNotFound() {
  return (
    <section className="empty">
      <h1>Videoul nu există.</h1>
      <Link to="/videos">Înapoi la bibliotecă</Link>
    </section>
  );
}
