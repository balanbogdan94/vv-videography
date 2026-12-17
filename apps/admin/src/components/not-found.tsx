import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export function NotFound() {
  return (
    <div className="empty">
      <h1>Pagina nu există.</h1>
      <Button asChild variant="outline">
        <Link to="/videos">
          <ArrowLeft size={18} />
          Înapoi la bibliotecă
        </Link>
      </Button>
    </div>
  );
}
