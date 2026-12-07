import { FormEvent, useMemo, useState } from 'react';
import { ArrowRight, MapPin, Plus, Search, Star, X } from 'lucide-react';
import { PLACE_CATEGORIES } from '../data/initialPlaces';
import { CancunPlace, PageId } from '../types/cancun';
import { PlaceImage } from '../components/PlaceImage';

interface LandingPageProps {
  places: CancunPlace[];
  onNavigate: (page: PageId) => void;
  onOpenAddPlace: () => void;
  onSelectPlace: (placeId: string) => void;
  onExploreWithFilter: (query: string, category: string) => void;
}

function getAverageValue(place: CancunPlace): number {
  if (place.reviews.length === 0) return 0;
  const sum = place.reviews.reduce((acc, r) => acc + r.rating, 0);
  return sum / place.reviews.length;
}

export function LandingPage({
  places,
  onOpenAddPlace,
  onSelectPlace,
  onExploreWithFilter,
}: LandingPageProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const availableCategories = useMemo(() => {
    const seen = new Set<string>();
    const combined: string[] = [];
    for (const cat of [...PLACE_CATEGORIES, ...places.map((p) => p.category)]) {
      const normalized = cat.trim();
      if (normalized && !seen.has(normalized.toLowerCase())) {
        seen.add(normalized.toLowerCase());
        combined.push(normalized);
      }
    }
    return combined;
  }, [places]);

  const matchingPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = places.filter((place) => {
      const matchesCat =
        selectedCategory === 'Todos' ||
        place.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesQuery =
        !q ||
        place.name.toLowerCase().includes(q) ||
        place.zone.toLowerCase().includes(q) ||
        place.category.toLowerCase().includes(q) ||
        place.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => getAverageValue(b) - getAverageValue(a));
  }, [places, query, selectedCategory]);

  const hasActiveFilter = query.trim().length > 0 || selectedCategory !== 'Todos';

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const resultsEl = document.getElementById('resultados-landing');
    if (resultsEl) {
      resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 space-y-12">
      {/* Search-First Hero Landing */}
      <section className="relative rounded-2xl overflow-hidden bg-[#010C59] border border-white/20">
        <div className="relative min-h-[430px] md:min-h-[480px] w-full flex flex-col justify-end">
          <PlaceImage
            src="./src/assets/images/hero_cancun_coast_1796546530508.jpg"
            alt="Vista aérea de la costa turquesa y playas de Cancún"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#010C59] via-[#010C59]/80 to-[#010C59]/35"
            aria-hidden="true"
          />

          <div className="relative z-10 p-6 sm:p-10 md:p-12 space-y-6">
            <div className="space-y-3 max-w-3xl">
              <p className="text-sm font-medium text-white/90">
                Cancún, Quintana Roo · Turisteando Online
              </p>
              <h1 className="font-display font-bold tracking-tight text-white text-balance text-[clamp(2rem,4vw,3.5rem)] leading-[1.08]">
                Busca y descubre los mejores lugares de Cancún
              </h1>
              <p className="text-base md:text-lg text-white/90 max-w-2xl leading-relaxed">
                Escribe el nombre de una playa, cenote, mirador o zona para consultar reseñas reales desde el primer momento.
              </p>
            </div>

            {/* Instant Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="bg-[#010C59]/95 border border-white/25 rounded-xl p-3 sm:p-4 space-y-3 max-w-4xl"
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <label htmlFor="landing-buscador" className="sr-only">
                    Buscar lugares en Cancún
                  </label>
                  <Search
                    className="w-4 h-4 text-white/75 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="landing-buscador"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar lugar, zona o categoría (ej. Playa Delfines, Cenote, Centro)..."
                    className="w-full pl-11 pr-10 py-3 bg-white/10 border border-white/20 rounded-lg text-sm md:text-base text-white placeholder:text-white/65 focus:outline-none focus:border-white"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpiar texto de búsqueda"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/75 hover:text-white cursor-pointer p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] active:bg-[#013754] border border-white/25 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  Buscar lugares
                </button>
              </div>

              {/* Category Quick Selectors */}
              <div
                className="flex flex-wrap items-center gap-2 pt-1"
                role="group"
                aria-label="Filtrar búsqueda por categoría"
              >
                {['Todos', ...availableCategories].map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        isActive
                          ? 'bg-[#02486E] text-white border-white/45'
                          : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Live Search Results Section */}
      <section
        id="resultados-landing"
        aria-labelledby="resultados-titulo"
        className="space-y-6 scroll-mt-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="resultados-titulo"
              className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white"
            >
              {hasActiveFilter
                ? `Resultados encontrados (${matchingPlaces.length})`
                : `Lugares populares en Cancún (${matchingPlaces.length})`}
            </h2>
            <p className="mt-1.5 text-base text-white/95">
              {hasActiveFilter
                ? 'Haz clic en cualquier sitio para ver sus reseñas o abrir la búsqueda completa en Explorar.'
                : 'Explora los sitios mejor valorados o escribe arriba para filtrar al instante.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('Todos');
                }}
                className="px-4 py-2.5 text-sm font-medium text-white bg-[#010C59] hover:bg-[#02486E] border border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
            <button
              type="button"
              onClick={() => onExploreWithFilter(query, selectedCategory)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ir a Explorar
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {matchingPlaces.length === 0 ? (
          <div className="bg-[#010C59] border border-white/20 rounded-2xl p-10 text-center space-y-4">
            <h3 className="font-display text-xl font-bold text-white">
              No encontramos lugares que coincidan con &ldquo;{query.trim() || selectedCategory}&rdquo;
            </h3>
            <p className="text-sm text-white/80 max-w-md mx-auto">
              Intenta con otro término de búsqueda o registra este nuevo lugar de Cancún en el catálogo.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('Todos');
                }}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg cursor-pointer"
              >
                Ver todos los lugares
              </button>
              <button
                type="button"
                onClick={onOpenAddPlace}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Agregar este lugar
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchingPlaces.map((place) => {
              const avg = getAverageValue(place);
              const avgLabel = place.reviews.length > 0 ? avg.toFixed(1) : 'Nuevo';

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
                          {avgLabel} · {place.reviews.length}{' '}
                          {place.reviews.length === 1 ? 'reseña' : 'reseñas'}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold text-white leading-snug">
                        {place.name}
                      </h3>

                      <p className="text-xs text-white/80 flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-white/70" aria-hidden="true" />
                        <span className="truncate">{place.zone}</span>
                      </p>

                      <p className="text-sm text-white/85 line-clamp-3 leading-relaxed">
                        {place.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectPlace(place.id)}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] active:bg-[#013754] border border-white/20 rounded-lg transition-colors duration-150 cursor-pointer"
                    >
                      Ver reseñas y calificar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Action Callout */}
      <section className="bg-[#010C59] border border-white/20 rounded-2xl p-7 md:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-xl md:text-2xl font-bold text-white">
            ¿Conoces un rincón de Cancún que aún no aparece aquí?
          </h2>
          <p className="text-sm md:text-base text-white/85 leading-relaxed">
            Agrégalo en la sección Explorar con su categoría, fotografía y horario recomendado para que más personas lo descubran.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddPlace}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Agregar lugar
        </button>
      </section>
    </div>
  );
}
