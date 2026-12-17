import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "@phosphor-icons/react";
import { Empty } from "@/components/empty";
import { Button } from "@/components/ui/button";

export function VideoLibraryEmpty({
  filtered,
  onReset,
}: {
  filtered: boolean;
  onReset: () => void;
}) {
  return (
    <Empty title={filtered ? "Niciun proiect găsit." : "Salvează primul film."}>
      {filtered ? (
        <Button variant="outline" onClick={onReset}>
          Resetează filtrele
        </Button>
      ) : (
        <>
          <p className="muted">
            Adaugă un fișier video sau un link YouTube și păstrează filmul ca
            ciornă în bibliotecă. Salvarea nu îl publică.
          </p>
          <Button asChild>
            <Link to="/videos/new">
              Adaugă primul video
              <ArrowUpRight size={19} />
            </Link>
          </Button>
        </>
      )}
    </Empty>
  );
}
