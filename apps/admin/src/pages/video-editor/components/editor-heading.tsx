import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "@phosphor-icons/react";

export function EditorHeading({
  isNew,
  firstVideo,
}: {
  isNew: boolean;
  firstVideo: boolean;
}) {
  return (
    <>
      <Link className="back-link" to="/videos">
        <ArrowLeft size={17} />
        Înapoi la videouri
      </Link>
      <div className="page-heading">
        <div>
          {!firstVideo && <p className="eyebrow">Fiecare cadru contează</p>}
          <h1>{isNew ? "Un film nou." : "Editează video"}</h1>
          <p className="muted">
            {firstVideo
              ? "Pentru prima ciornă, adaugă titlurile în română și engleză, alege o categorie și încarcă un video sau folosește un link YouTube."
              : "Pregătește povestea în ambele limbi."}
          </p>
        </div>
      </div>
    </>
  );
}
