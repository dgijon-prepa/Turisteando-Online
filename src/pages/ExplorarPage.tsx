import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  ImagePlus,
  MapPin,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { CancunPlace, PlaceCategory } from '../types/cancun';
import { IMAGE_PRESETS, PLACE_CATEGORIES } from '../data/initialPlaces';
import { PlaceImage } from '../components/PlaceImage';
import { exportPlacesToPdf } from '../utils/exportPlacesPdf';

interface ExplorarPageProps {
  places: CancunPlace[];
  initialFilterSeed?: { query: string; category: string; token: number };
  isAddModalOpen: boolean;
  onOpenAddModal: () => void;
  onCloseAddModal: () => void;
  selectedPlaceId: string | null;
  onSelectPlace: (placeId: string | null) => void;
  onAddPlace: (place: {
    name: string;
    zone: string;
    category: PlaceCategory;
    description: string;
    recommendedHours: string;
    imageUrl: string;
    initialReview?: { author: string; rating: number; comment: string };
  }) => void;
  onUpdatePlace: (
    placeId: string,
    place: {
      name: string;
      zone: string;
      category: PlaceCategory;
      description: string;
      recommendedHours: string;
      imageUrl: string;
    }
  ) => void;
  onDeletePlace: (placeId: string) => void;
  onAddReview: (
    placeId: string,
    review: { author: string; rating: number; comment: string }
  ) => void;
}

type SortOption = 'rating' | 'reviews' | 'recent';

function computeAverage(place: CancunPlace): number {
  if (place.reviews.length === 0) return 0;
  const total = place.reviews.reduce((sum, r) => sum + r.rating, 0);
  return total / place.reviews.length;
}

export function ExplorarPage({
  places,
  initialFilterSeed,
  isAddModalOpen,
  onOpenAddModal,
  onCloseAddModal,
  selectedPlaceId,
  onSelectPlace,
  onAddPlace,
  onUpdatePlace,
  onDeletePlace,
  onAddReview,
}: ExplorarPageProps) {
  const [searchQuery, setSearchQuery] = useState(initialFilterSeed?.query ?? '');
  const [activeCategory, setActiveCategory] = useState<'Todos' | PlaceCategory>(
    initialFilterSeed?.category ?? 'Todos'
  );
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!initialFilterSeed || initialFilterSeed.token === 0) return;
    setSearchQuery(initialFilterSeed.query);
    setActiveCategory(initialFilterSeed.category);
  }, [initialFilterSeed]);

  // 3-dot card menu & edit/delete state
  const [openMenuPlaceId, setOpenMenuPlaceId] = useState<string | null>(null);
  const [editingPlaceId, setEditingPlaceId] = useState<string | null>(null);
  const [placePendingDelete, setPlacePendingDelete] = useState<CancunPlace | null>(null);

  // Add / Edit Place Form State
  const [placeName, setPlaceName] = useState('');
  const [placeZone, setPlaceZone] = useState('');
  const [placeCategorySelect, setPlaceCategorySelect] = useState<string>('Playas');
  const [customCategory, setCustomCategory] = useState('');
  const [placeDescription, setPlaceDescription] = useState('');
  const [placeHours, setPlaceHours] = useState('');
  const [placeImageUrl, setPlaceImageUrl] = useState(IMAGE_PRESETS[0].url);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [uploadedImageDataUrl, setUploadedImageDataUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [includeFirstReview, setIncludeFirstReview] = useState(false);
  const [firstAuthor, setFirstAuthor] = useState('');
  const [firstRating, setFirstRating] = useState(5);
  const [firstComment, setFirstComment] = useState('');
  const [placeFormError, setPlaceFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Add Review Form State (inside Detail Modal)
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => setFeedbackMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  useEffect(() => {
    if (!openMenuPlaceId) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-card-menu-root="true"]')) {
        setOpenMenuPlaceId(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuPlaceId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [openMenuPlaceId]);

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

  const selectedPlace = useMemo(
    () => places.find((p) => p.id === selectedPlaceId) ?? null,
    [places, selectedPlaceId]
  );

  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = places.filter((place) => {
      const matchesCat =
        activeCategory === 'Todos' ||
        place.category.toLowerCase() === activeCategory.toLowerCase();
      const matchesQuery =
        !q ||
        place.name.toLowerCase().includes(q) ||
        place.zone.toLowerCase().includes(q) ||
        place.category.toLowerCase().includes(q) ||
        place.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') {
        return computeAverage(b) - computeAverage(a);
      }
      if (sortBy === 'reviews') {
        return b.reviews.length - a.reviews.length;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [places, searchQuery, activeCategory, sortBy]);

  const resetAddPlaceForm = () => {
    setEditingPlaceId(null);
    setPlaceName('');
    setPlaceZone('');
    setPlaceCategorySelect('Playas');
    setCustomCategory('');
    setPlaceDescription('');
    setPlaceHours('');
    setPlaceImageUrl(IMAGE_PRESETS[0].url);
    setCustomImageUrl('');
    setUploadedImageDataUrl('');
    setUploadedFileName('');
    setIsProcessingImage(false);
    setIncludeFirstReview(false);
    setFirstAuthor('');
    setFirstRating(5);
    setFirstComment('');
    setPlaceFormError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openCreateModal = () => {
    resetAddPlaceForm();
    onOpenAddModal();
  };

  const openEditModal = (place: CancunPlace) => {
    setOpenMenuPlaceId(null);
    setEditingPlaceId(place.id);
    setPlaceName(place.name);
    setPlaceZone(place.zone);

    const matchedCategory = availableCategories.find(
      (cat) => cat.toLowerCase() === place.category.toLowerCase()
    );
    if (matchedCategory) {
      setPlaceCategorySelect(matchedCategory);
      setCustomCategory('');
    } else {
      setPlaceCategorySelect('__custom__');
      setCustomCategory(place.category);
    }

    setPlaceDescription(place.description);
    setPlaceHours(place.recommendedHours);

    const isPreset = IMAGE_PRESETS.some((preset) => preset.url === place.imageUrl);
    if (isPreset) {
      setPlaceImageUrl(place.imageUrl);
      setCustomImageUrl('');
      setUploadedImageDataUrl('');
      setUploadedFileName('');
    } else if (place.imageUrl.startsWith('data:')) {
      setUploadedImageDataUrl(place.imageUrl);
      setUploadedFileName('Foto actual del sitio');
      setCustomImageUrl('');
    } else {
      setCustomImageUrl(place.imageUrl);
      setUploadedImageDataUrl('');
      setUploadedFileName('');
    }

    setIncludeFirstReview(false);
    setFirstAuthor('');
    setFirstRating(5);
    setFirstComment('');
    setPlaceFormError(null);
    onOpenAddModal();
  };

  const handleImageFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPlaceFormError('Selecciona un archivo de imagen válido (JPG, PNG, WEBP, etc.).');
      return;
    }

    setPlaceFormError(null);
    setIsProcessingImage(true);
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setIsProcessingImage(false);
        setPlaceFormError('No se pudo leer la imagen seleccionada.');
        return;
      }

      // Compress raster images slightly so localStorage stays fast and reliable
      const img = new Image();
      img.onload = () => {
        const maxSide = 1200;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setUploadedImageDataUrl(compressed);
        } else {
          setUploadedImageDataUrl(result);
        }
        setCustomImageUrl('');
        setIsProcessingImage(false);
      };
      img.onerror = () => {
        setUploadedImageDataUrl(result);
        setCustomImageUrl('');
        setIsProcessingImage(false);
      };
      img.src = result;
    };
    reader.onerror = () => {
      setIsProcessingImage(false);
      setPlaceFormError('Ocurrió un error al cargar tu fotografía.');
    };
    reader.readAsDataURL(file);
  };

  const handleCreateOrUpdatePlace = (e: FormEvent) => {
    e.preventDefault();
    const resolvedCategory =
      placeCategorySelect === '__custom__'
        ? customCategory.trim()
        : placeCategorySelect;

    if (!placeName.trim() || !placeZone.trim() || !placeDescription.trim()) {
      setPlaceFormError('Por favor completa el nombre, la zona y la descripción del lugar.');
      return;
    }

    if (!resolvedCategory) {
      setPlaceFormError('Escribe el nombre de tu categoría personalizada.');
      return;
    }

    if (
      !editingPlaceId &&
      includeFirstReview &&
      (!firstAuthor.trim() || !firstComment.trim())
    ) {
      setPlaceFormError('Completa tu nombre y comentario para publicar tu reseña inicial.');
      return;
    }

    const chosenImage =
      uploadedImageDataUrl || customImageUrl.trim() || placeImageUrl;

    const savedTitle = placeName.trim();

    if (editingPlaceId) {
      onUpdatePlace(editingPlaceId, {
        name: savedTitle,
        zone: placeZone.trim(),
        category: resolvedCategory,
        description: placeDescription.trim(),
        recommendedHours: placeHours.trim() || 'Horario abierto / Consultar en sitio',
        imageUrl: chosenImage,
      });
      resetAddPlaceForm();
      onCloseAddModal();
      setFeedbackMessage(`Se actualizaron los datos de "${savedTitle}".`);
      return;
    }

    onAddPlace({
      name: savedTitle,
      zone: placeZone.trim(),
      category: resolvedCategory,
      description: placeDescription.trim(),
      recommendedHours: placeHours.trim() || 'Horario abierto / Consultar en sitio',
      imageUrl: chosenImage,
      initialReview: includeFirstReview
        ? {
            author: firstAuthor.trim(),
            rating: firstRating,
            comment: firstComment.trim(),
          }
        : undefined,
    });

    resetAddPlaceForm();
    onCloseAddModal();
    setFeedbackMessage(`"${savedTitle}" se agregó al catálogo de Cancún.`);
  };

  const handleConfirmDeletePlace = () => {
    if (!placePendingDelete) return;
    const deletedName = placePendingDelete.name;
    onDeletePlace(placePendingDelete.id);
    setPlacePendingDelete(null);
    setFeedbackMessage(`"${deletedName}" fue eliminado del catálogo.`);
  };

  const handleDownloadPdf = () => {
    if (filteredPlaces.length === 0) return;
    exportPlacesToPdf(filteredPlaces, activeCategory);
    setFeedbackMessage(
      `Se descargó el PDF con ${filteredPlaces.length} ${
        filteredPlaces.length === 1 ? 'sitio' : 'sitios'
      } para consultar y dejar reseña.`
    );
  };

  const handleCreateReview = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedPlace) return;
    if (!reviewAuthor.trim() || !reviewComment.trim()) {
      setReviewError('Escribe tu nombre y tu opinión sobre el lugar.');
      return;
    }

    onAddReview(selectedPlace.id, {
      author: reviewAuthor.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
    });

    setReviewAuthor('');
    setReviewRating(5);
    setReviewComment('');
    setReviewError(null);
    setFeedbackMessage(`Tu reseña para "${selectedPlace.name}" fue publicada.`);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 space-y-8">
      {/* Page Title & Action Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white text-balance">
            Explorar lugares de Cancún
          </h1>
          <p className="text-base text-white/95 leading-relaxed">
            Consulta los sitios registrados, lee las experiencias de la comunidad o agrega un nuevo lugar de Cancún para que otros puedan reseñarlo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={filteredPlaces.length === 0}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] active:bg-[#013754] disabled:opacity-50 disabled:cursor-not-allowed border border-white/25 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Descargar PDF
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] active:bg-[#013754] border border-white/25 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Agregar nuevo lugar
          </button>
        </div>
      </section>

      {/* Confirmation Toast */}
      {feedbackMessage && (
        <div
          role="status"
          className="bg-[#010C59] border border-white/30 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4 text-sm text-white"
        >
          <span className="inline-flex items-center gap-2.5 font-medium">
            <CheckCircle2 className="w-5 h-5 text-white shrink-0" aria-hidden="true" />
            {feedbackMessage}
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Cerrar aviso"
            className="text-white/75 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search, Filter Tabs & Sort Bar */}
      <section
        aria-label="Filtros de lugares"
        className="bg-[#010C59] border border-white/20 rounded-2xl p-5 md:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <label htmlFor="buscar-lugares" className="sr-only">
              Buscar lugares en Cancún
            </label>
            <Search
              className="w-4 h-4 text-white/70 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="buscar-lugares"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, zona (ej. Zona Hotelera, Centro) o descripción..."
              className="w-full pl-11 pr-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/60 focus:outline-none focus:border-white"
            />
          </div>

          <div>
            <label htmlFor="ordenar-lugares" className="sr-only">
              Ordenar resultados
            </label>
            <select
              id="ordenar-lugares"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-4 py-2.5 bg-[#02486E] border border-white/20 rounded-lg text-sm font-medium text-white focus:outline-none focus:border-white cursor-pointer"
            >
              <option value="rating">Ordenar: Mejor calificados</option>
              <option value="reviews">Ordenar: Más reseñas</option>
              <option value="recent">Ordenar: Agregados recientemente</option>
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
          {['Todos', ...availableCategories].map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSelected
                    ? 'bg-[#02486E] text-white border-white/40'
                    : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/15 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Places Directory Grid */}
      {filteredPlaces.length === 0 ? (
        <div className="bg-[#010C59] border border-white/20 rounded-2xl p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-white">
            No encontramos lugares con ese filtro
          </h2>
          <p className="text-sm text-white/80 max-w-md mx-auto">
            Prueba limpiando la búsqueda o agrega tú mismo este lugar al catálogo de Cancún.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('Todos');
              }}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg cursor-pointer"
            >
              Mostrar todos los lugares
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg cursor-pointer"
            >
              Agregar este lugar
            </button>
          </div>
        </div>
      ) : (
        <section
          aria-label="Catálogo de lugares en Cancún"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredPlaces.map((place) => {
            const avg = computeAverage(place);
            const avgDisplay = place.reviews.length > 0 ? avg.toFixed(1) : 'Nuevo';
            const isMenuOpen = openMenuPlaceId === place.id;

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
                        {avgDisplay} · {place.reviews.length}{' '}
                        {place.reviews.length === 1 ? 'reseña' : 'reseñas'}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2 relative" data-card-menu-root="true">
                      <h2 className="font-display text-xl font-bold text-white leading-snug">
                        {place.name}
                      </h2>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuPlaceId((prev) =>
                            prev === place.id ? null : place.id
                          )
                        }
                        aria-label={`Opciones para ${place.name}`}
                        aria-haspopup="menu"
                        aria-expanded={isMenuOpen}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#02486E] hover:bg-[#035A89] text-white border border-white/20 shrink-0 cursor-pointer transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" aria-hidden="true" />
                      </button>

                      {isMenuOpen && (
                        <div
                          role="menu"
                          aria-label={`Acciones de ${place.name}`}
                          className="absolute right-0 top-10 z-20 w-44 bg-[#010C59] border border-white/25 rounded-xl py-1.5 shadow-xl"
                        >
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => openEditModal(place)}
                            className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-[#02486E] flex items-center gap-2.5 cursor-pointer transition-colors"
                          >
                            <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Editar sitio</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuPlaceId(null);
                              setPlacePendingDelete(place);
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm text-white hover:bg-[#02486E] flex items-center gap-2.5 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Borrar sitio</span>
                          </button>
                        </div>
                      )}
                    </div>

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
                    onClick={() => {
                      setReviewError(null);
                      onSelectPlace(place.id);
                    }}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] active:bg-[#013754] border border-white/20 rounded-lg transition-colors duration-150 cursor-pointer"
                  >
                    Ver reseñas y calificar
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Modal: Agregar Nuevo Lugar */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-agregar-titulo"
        >
          <div className="bg-[#010C59] border border-white/25 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 text-white space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <h2
                  id="modal-agregar-titulo"
                  className="font-display text-2xl font-bold text-white"
                >
                  {editingPlaceId ? 'Editar lugar de Cancún' : 'Agregar lugar de Cancún'}
                </h2>
                <p className="text-sm text-white/80 mt-1">
                  {editingPlaceId
                    ? 'Actualiza los datos, categoría o fotografía de este sitio.'
                    : 'Registra un sitio para que aparezca en Explorar y reciba reseñas.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetAddPlaceForm();
                  onCloseAddModal();
                }}
                aria-label="Cerrar formulario"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#02486E] hover:bg-[#035A89] text-white border border-white/20 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOrUpdatePlace} className="space-y-5">
              {placeFormError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-[#02486E] border border-white/40 text-sm text-white"
                >
                  {placeFormError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="lugar-nombre" className="block text-sm font-medium text-white">
                    Nombre del lugar *
                  </label>
                  <input
                    id="lugar-nombre"
                    type="text"
                    required
                    value={placeName}
                    onChange={(e) => setPlaceName(e.target.value)}
                    placeholder="Ej. Playa Forum o Parque Las Palapas"
                    className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="lugar-categoria" className="block text-sm font-medium text-white">
                    Categoría *
                  </label>
                  <select
                    id="lugar-categoria"
                    value={placeCategorySelect}
                    onChange={(e) => setPlaceCategorySelect(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#02486E] border border-white/20 rounded-lg text-sm text-white focus:outline-none focus:border-white cursor-pointer"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__custom__">+ Agregar categoría personalizada...</option>
                  </select>
                </div>
              </div>

              {placeCategorySelect === '__custom__' && (
                <div className="space-y-1.5">
                  <label htmlFor="lugar-categoria-custom" className="block text-sm font-medium text-white">
                    Nombre de tu categoría personalizada *
                  </label>
                  <input
                    id="lugar-categoria-custom"
                    type="text"
                    required
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Ej. Parques, Vida Nocturna, Museos, Deportes Acuáticos..."
                    className="w-full px-3.5 py-2.5 bg-white/10 border border-white/25 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="lugar-zona" className="block text-sm font-medium text-white">
                    Zona o dirección en Cancún *
                  </label>
                  <input
                    id="lugar-zona"
                    type="text"
                    required
                    value={placeZone}
                    onChange={(e) => setPlaceZone(e.target.value)}
                    placeholder="Ej. Blvd. Kukulcán Km 9.5 o SM 22"
                    className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="lugar-horario" className="block text-sm font-medium text-white">
                    Horario recomendado
                  </label>
                  <input
                    id="lugar-horario"
                    type="text"
                    value={placeHours}
                    onChange={(e) => setPlaceHours(e.target.value)}
                    placeholder="Ej. 08:00 a 18:00 h"
                    className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="lugar-descripcion" className="block text-sm font-medium text-white">
                  Descripción *
                </label>
                <textarea
                  id="lugar-descripcion"
                  required
                  rows={3}
                  value={placeDescription}
                  onChange={(e) => setPlaceDescription(e.target.value)}
                  placeholder="Describe qué hace especial este lugar, qué servicios hay o qué llevar..."
                  className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                />
              </div>

              {/* Any Photo Upload / URL / Presets */}
              <div className="space-y-3">
                <span className="block text-sm font-medium text-white">
                  Fotografía del lugar (elige una opción o sube cualquier foto)
                </span>

                {/* Upload from device */}
                <div className="bg-white/5 border border-white/15 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium text-white">
                        Subir foto desde tu dispositivo
                      </p>
                      <p className="text-xs text-white/70">
                        Acepta cualquier imagen (JPG, PNG, WEBP).
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        id="lugar-archivo-imagen"
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="sr-only"
                      />
                      <label
                        htmlFor="lugar-archivo-imagen"
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        <ImagePlus className="w-4 h-4" aria-hidden="true" />
                        {isProcessingImage ? 'Cargando...' : 'Elegir foto'}
                      </label>
                      {uploadedImageDataUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedImageDataUrl('');
                            setUploadedFileName('');
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          aria-label="Quitar foto subida"
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Quitar
                        </button>
                      )}
                    </div>
                  </div>

                  {uploadedImageDataUrl && (
                    <div className="flex items-center gap-3 pt-1">
                      <div className="w-20 aspect-[4/3] rounded-lg overflow-hidden border border-white/30 shrink-0">
                        <img
                          src={uploadedImageDataUrl}
                          alt="Vista previa de foto subida"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-xs text-white/85 truncate">
                        Foto seleccionada: {uploadedFileName}
                      </span>
                    </div>
                  )}
                </div>

                {/* URL input */}
                <div>
                  <label htmlFor="lugar-url-imagen" className="block text-xs text-white/75 mb-1">
                    O pega el enlace (URL) de cualquier imagen de internet
                  </label>
                  <input
                    id="lugar-url-imagen"
                    type="url"
                    value={customImageUrl}
                    onChange={(e) => {
                      setCustomImageUrl(e.target.value);
                      if (e.target.value.trim()) {
                        setUploadedImageDataUrl('');
                        setUploadedFileName('');
                      }
                    }}
                    placeholder="https://ejemplo.com/mi-foto-de-cancun.jpg"
                    className="w-full px-3.5 py-2 bg-white/10 border border-white/20 rounded-lg text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-white"
                  />
                </div>

                {/* Curated presets */}
                <div className="space-y-1.5">
                  <span className="block text-xs text-white/75">
                    O usa una fotografía de referencia de Cancún:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {IMAGE_PRESETS.map((preset) => {
                      const selected =
                        !uploadedImageDataUrl &&
                        !customImageUrl.trim() &&
                        placeImageUrl === preset.url;
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => {
                            setPlaceImageUrl(preset.url);
                            setCustomImageUrl('');
                            setUploadedImageDataUrl('');
                            setUploadedFileName('');
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className={`rounded-lg overflow-hidden border text-left transition-all cursor-pointer ${
                            selected
                              ? 'border-white ring-2 ring-white'
                              : 'border-white/20 opacity-80 hover:opacity-100'
                          }`}
                        >
                          <div className="aspect-[4/3] w-full">
                            <PlaceImage
                              src={preset.url}
                              alt={preset.label}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="block text-[11px] px-2 py-1 truncate bg-[#02486E] text-white">
                            {preset.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Optional Creator Review (only shown when adding a new place) */}
              {!editingPlaceId && (
                <div className="border-t border-white/15 pt-4 space-y-4">
                  <div className="space-y-1">
                    <label className="inline-flex items-center gap-2.5 text-sm font-medium text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeFirstReview}
                        onChange={(e) => setIncludeFirstReview(e.target.checked)}
                        className="w-4 h-4 accent-[#02486E]"
                      />
                      Agregar una reseña opcional como creador del lugar
                    </label>
                    <p className="text-xs text-white/70 pl-6">
                      Si prefieres, puedes dejarlo sin reseña por ahora para que otras personas opinen primero.
                    </p>
                  </div>

                  {includeFirstReview && (
                    <div className="grid grid-cols-1 gap-3 bg-white/5 border border-white/15 rounded-xl p-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={firstAuthor}
                          onChange={(e) => setFirstAuthor(e.target.value)}
                          placeholder="Tu nombre (creador del lugar)"
                          className="w-full px-3.5 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-white/80">Calificación:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setFirstRating(star)}
                                aria-label={`${star} estrellas`}
                                className="p-1 cursor-pointer"
                              >
                                <Star
                                  className={`w-5 h-5 ${
                                    star <= firstRating
                                      ? 'fill-white text-white'
                                      : 'text-white/35'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={firstComment}
                        onChange={(e) => setFirstComment(e.target.value)}
                        placeholder="Escribe tu experiencia o recomendación inicial como creador..."
                        className="w-full px-3.5 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAddPlaceForm();
                    onCloseAddModal();
                  }}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/25 rounded-lg cursor-pointer"
                >
                  {editingPlaceId ? 'Guardar cambios' : 'Guardar lugar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Borrar Sitio */}
      {placePendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-borrar-titulo"
        >
          <div className="bg-[#010C59] border border-white/25 rounded-2xl w-full max-w-md p-6 md:p-7 text-white space-y-5">
            <div className="space-y-2">
              <h2 id="modal-borrar-titulo" className="font-display text-xl font-bold text-white">
                ¿Borrar este sitio?
              </h2>
              <p className="text-sm text-white/85 leading-relaxed">
                Vas a eliminar <strong>{placePendingDelete.name}</strong> y sus reseñas de esta sesión del navegador. Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPlacePendingDelete(null)}
                className="px-4 py-2.5 text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeletePlace}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/25 rounded-lg cursor-pointer"
              >
                Sí, borrar sitio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Detalle del Lugar y Reseñas */}
      {selectedPlace && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-detalle-titulo"
        >
          <div className="bg-[#010C59] border border-white/25 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto text-white">
            <div className="relative aspect-[16/9] max-h-[300px] w-full bg-[#02486E]">
              <PlaceImage
                src={selectedPlace.imageUrl}
                alt={selectedPlace.name}
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#010C59] via-[#010C59]/30 to-transparent"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onSelectPlace(null)}
                aria-label="Cerrar detalle del lugar"
                className="absolute top-4 right-4 w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#02486E] hover:bg-[#035A89] text-white border border-white/30 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              {/* Place Summary */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-white/80">
                  <span>{selectedPlace.category}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white tabular-nums">
                    <Star className="w-4 h-4 fill-white text-white" aria-hidden="true" />
                    {selectedPlace.reviews.length > 0
                      ? `${computeAverage(selectedPlace).toFixed(1)} / 5.0`
                      : 'Sin calificación'}
                    <span className="text-white/70 font-normal">
                      · {selectedPlace.reviews.length}{' '}
                      {selectedPlace.reviews.length === 1 ? 'reseña' : 'reseñas'}
                    </span>
                  </span>
                </div>

                <h2
                  id="modal-detalle-titulo"
                  className="font-display text-2xl md:text-3xl font-bold text-white"
                >
                  {selectedPlace.name}
                </h2>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/85">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-white/75 shrink-0" aria-hidden="true" />
                    {selectedPlace.zone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-white/75 shrink-0" aria-hidden="true" />
                    {selectedPlace.recommendedHours}
                  </span>
                </div>

                <p className="text-base text-white/90 leading-relaxed pt-1">
                  {selectedPlace.description}
                </p>
              </div>

              {/* Write a Review Form */}
              <form
                onSubmit={handleCreateReview}
                className="bg-white/5 border border-white/15 rounded-xl p-5 md:p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-white">
                  Escribir una reseña
                </h3>

                {reviewError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-[#02486E] border border-white/30 text-sm text-white"
                  >
                    {reviewError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="resena-autor" className="block text-sm font-medium text-white">
                      Tu nombre
                    </label>
                    <input
                      id="resena-autor"
                      type="text"
                      required
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      placeholder="Ej. Ana María López"
                      className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-sm font-medium text-white">
                      Calificación ({reviewRating} de 5)
                    </span>
                    <div className="flex items-center gap-1.5 h-[42px]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Calificar con ${star} estrellas`}
                          className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              star <= reviewRating
                                ? 'fill-white text-white'
                                : 'text-white/35'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="resena-comentario" className="block text-sm font-medium text-white">
                    Tu opinión sobre este lugar
                  </label>
                  <textarea
                    id="resena-comentario"
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Comparte cómo estuvo el acceso, los precios, el ambiente o recomendaciones..."
                    className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] active:bg-[#013754] border border-white/20 rounded-lg transition-colors cursor-pointer"
                  >
                    Publicar reseña
                  </button>
                </div>
              </form>

              {/* Existing Reviews List */}
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Reseñas de la comunidad ({selectedPlace.reviews.length})
                </h3>

                {selectedPlace.reviews.length === 0 ? (
                  <p className="text-sm text-white/75 py-4 border-t border-white/15">
                    Este lugar aún no tiene reseñas. Sé la primera persona en compartir tu experiencia.
                  </p>
                ) : (
                  <div className="divide-y divide-white/15 border-t border-white/15">
                    {selectedPlace.reviews.map((rev) => (
                      <article key={rev.id} className="py-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-semibold text-white">{rev.author}</span>
                            {rev.isCreator && (
                              <>
                                <span aria-hidden="true" className="text-white/40">·</span>
                                <span className="text-xs font-medium text-white/85">
                                  Creador del lugar
                                </span>
                              </>
                            )}
                            <span aria-hidden="true" className="text-white/40">·</span>
                            <span className="text-xs text-white/70 tabular-nums">{rev.date}</span>
                          </div>
                          <div
                            className="inline-flex items-center gap-1"
                            aria-label={`Calificación: ${rev.rating} de 5 estrellas`}
                          >
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= rev.rating
                                    ? 'fill-white text-white'
                                    : 'text-white/30'
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-white/90 leading-relaxed">
                          {rev.comment}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
