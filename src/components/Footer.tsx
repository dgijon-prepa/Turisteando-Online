import { PageId } from '../types/cancun';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#010C59] text-white border-t border-white/15 mt-16">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex items-center gap-3.5">
          <span className="w-10 h-10 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
            <img
              src="./assets/aistudio/image_c0087e6b.png"
              alt="Logo de Turisteando Online"
              className="w-full h-full object-contain"
            />
          </span>
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-white">
              Turisteando Online
            </p>
            <p className="text-sm text-white/80 mt-0.5">
              Guía colaborativa de lugares y reseñas en Cancún, Quintana Roo.
            </p>
          </div>
        </div>

        <nav aria-label="Navegación de pie de página" className="flex flex-wrap items-center gap-6 text-sm">
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="text-white/85 hover:text-white hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('explorar')}
            className="text-white/85 hover:text-white hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Explorar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sobre')}
            className="text-white/85 hover:text-white hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            Sobre
          </button>
        </nav>

        <p className="text-xs text-white/75 tabular-nums">
          © 2026 Turisteando Online · Hecho para descubrir el Caribe Mexicano. Pagina hecha por Daira Gijon Torres
        </p>
      </div>
    </footer>
  );
}
