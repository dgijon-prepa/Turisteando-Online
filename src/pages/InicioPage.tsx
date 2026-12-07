import { ArrowRight, MapPin, MessageSquarePlus, Search, Star } from 'lucide-react';
import { CancunPlace, PageId } from '../types/cancun';
import { PlaceImage } from '../components/PlaceImage';

interface InicioPageProps {
  places: CancunPlace[];
  onNavigate: (page: PageId) => void;
  onOpenAddPlace: () => void;
  onSelectPlace: (placeId: string) => void;
}

function getAverageRating(place: CancunPlace): string {
  if (place.reviews.length === 0) return 'Sin reseñas';
  const sum = place.reviews.reduce((acc, r) => acc + r.rating, 0);
  return (sum / place.reviews.length).toFixed(1);
}

export function InicioPage({
  places,
  onNavigate,
  onOpenAddPlace,
  onSelectPlace,
}: InicioPageProps) {
  const totalReviews = places.reduce((acc, p) => acc + p.reviews.length, 0);
  const featuredPlaces = places.slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 space-y-14">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden bg-[#010C59] border border-white/20">
        <div className="aspect-[16/9] min-h-[380px] max-h-[540px] w-full relative">
          <PlaceImage
            src="./src/assets/images/hero_cancun_coast_1796546530508.jpg"
            alt="Vista aérea de la costa turquesa y playas de Cancún"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#010C59] via-[#010C59]/70 to-[#010C59]/25"
            aria-hidden="true"
          />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 md:p-12">
            <p className="text-sm font-medium text-white/90 mb-3">
              Cancún, Quintana Roo · Guía comunitaria y reseñas
            </p>
            <h1 className="font-display font-bold tracking-tight text-white text-balance text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] max-w-3xl">
              Descubre, comparte y reseña lo mejor de Cancún
            </h1>
            <p className="mt-4 text-base md:text-lg text-white/90 max-w-2xl leading-relaxed">
              Una plataforma creada para registrar playas, cenotes, miradores y rincones locales de Cancún, consultar experiencias reales y publicar tu propia calificación.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('explorar')}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] active:bg-[#013754] border border-white/25 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explorar lugares
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Quantitative Context Strip adjacent to Hero */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/15 bg-[#010C59] border-t border-white/15">
          <div className="px-6 py-5">
            <p className="text-2xl font-display font-bold text-white tabular-nums">
              {places.length}
            </p>
            <p className="text-sm text-white/80 mt-0.5">
              Lugares de Cancún registrados en el catálogo
            </p>
          </div>
          <div className="px-6 py-5">
            <p className="text-2xl font-display font-bold text-white tabular-nums">
              {totalReviews}
            </p>
            <p className="text-sm text-white/80 mt-0.5">
              Reseñas escritas por visitantes y locales
            </p>
          </div>
          <div className="px-6 py-5">
            <p className="text-2xl font-display font-bold text-white tabular-nums">
              5 categorías
            </p>
            <p className="text-sm text-white/80 mt-0.5">
              Playas, cenotes, cultura, gastronomía y miradores
            </p>
          </div>
        </div>
      </section>

      {/* Platform Functions Section (Bento Grid) */}
      <section aria-labelledby="funciones-titulo" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2
              id="funciones-titulo"
              className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white text-balance"
            >
              Qué puedes hacer en Turisteando Online
            </h2>
            <p className="mt-2 text-base text-white/95 max-w-2xl">
              Tres herramientas principales pensadas para organizar lugares y compartir opiniones útiles antes de salir a recorrer la ciudad.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Function 01 - Wide prominent card */}
          <article className="md:col-span-2 bg-[#010C59] border border-white/20 rounded-2xl p-7 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-white/75 tabular-nums">
                  01. Registro comunitario
                </span>
                <MapPin className="w-5 h-5 text-white/80 shrink-0" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                Agregar nuevos lugares de Cancún
              </h3>
              <p className="text-base text-white/85 leading-relaxed max-w-xl">
                ¿Conoces una playa tranquila, un cenote poco concurrido o una fonda imperdible en el centro? Regístralo con su zona, categoría, horario sugerido y fotografía para que otros viajeros puedan encontrarlo.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenAddPlace}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Agregar un lugar ahora
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Function 02 */}
          <article className="bg-[#010C59] border border-white/20 rounded-2xl p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-white/75 tabular-nums">
                  02. Consulta rápida
                </span>
                <Search className="w-5 h-5 text-white/80 shrink-0" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                Consultar lugares y filtros
              </h3>
              <p className="text-sm md:text-base text-white/85 leading-relaxed">
                Busca por nombre o zona de Cancún y filtra por playas, cenotes, gastronomía, cultura o miradores para planear tu recorrido.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('explorar')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ir a Explorar
              </button>
            </div>
          </article>

          {/* Function 03 - Full-width horizontal highlight */}
          <article className="md:col-span-3 bg-[#010C59] border border-white/20 rounded-2xl p-7 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-white/75 tabular-nums">
                  03. Opiniones verificables
                </span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <MessageSquarePlus className="w-4 h-4 text-white/80" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl md:text-2xl font-bold text-white">
                Escribir reseñas y calificar con estrellas
              </h3>
              <p className="text-base text-white/85 leading-relaxed">
                Abre la ficha de cualquier sitio en Explorar, revisa los comentarios de otros usuarios y publica tu propia reseña con calificación de 1 a 5 estrellas al instante.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explorar')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver reseñas y opinar
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </article>
        </div>
      </section>

      {/* Featured Places Preview */}
      <section aria-labelledby="destacados-titulo" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="destacados-titulo"
              className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white"
            >
              Lugares destacados en Cancún
            </h2>
            <p className="mt-1.5 text-base text-white/95">
              Selecciona cualquier lugar para consultar sus detalles o dejar una reseña.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explorar')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ver todos ({places.length})
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredPlaces.map((place) => {
            const avg = getAverageRating(place);
            return (
              <article
                key={place.id}
                className="bg-[#010C59] border border-white/20 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#02486E]">
                    <PlaceImage
                      src={place.imageUrl}
                      alt={place.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-white/75">
                      <span className="truncate">{place.category}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-white tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-white text-white" aria-hidden="true" />
                        {avg} ({place.reviews.length})
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white leading-snug">
                      {place.name}
                    </h3>
                    <p className="text-xs text-white/75 truncate">{place.zone}</p>
                    <p className="text-sm text-white/85 line-clamp-2 leading-relaxed">
                      {place.description}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => onSelectPlace(place.id)}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors duration-150 cursor-pointer"
                  >
                    Consultar y reseñar
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Creators Link Banner */}
      <section className="bg-[#010C59] border border-white/20 rounded-2xl p-7 md:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-xl md:text-2xl font-bold text-white">
            ¿Quieres saber quién construyó Turisteando Online?
          </h2>
          <p className="text-sm md:text-base text-white/85 leading-relaxed">
            Visita la sección Sobre para conocer al equipo creador, los objetivos de la guía y sus lugares favoritos en la ciudad.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('sobre')}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Conocer a los creadores
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
