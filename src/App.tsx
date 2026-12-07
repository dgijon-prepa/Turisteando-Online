import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { INITIAL_PLACES } from './data/initialPlaces';
import { ExplorarPage } from './pages/ExplorarPage';
import { LandingPage } from './pages/LandingPage';
import { SobrePage } from './pages/SobrePage';
import { CancunPlace, PageId, PlaceCategory } from './types/cancun';

const STORAGE_KEY = 'turisteando_online_places_session_v1';

function loadPlaces(): CancunPlace[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PLACES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return INITIAL_PLACES;
  } catch {
    return INITIAL_PLACES;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('inicio');
  const [places, setPlaces] = useState<CancunPlace[]>(() => loadPlaces());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [exploreFilterSeed, setExploreFilterSeed] = useState<{
    query: string;
    category: string;
    token: number;
  }>({ query: '', category: 'Todos', token: 0 });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(places));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [places]);

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAddPlace = () => {
    setCurrentPage('explorar');
    setSelectedPlaceId(null);
    setIsAddModalOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlaceFromOtherPage = (placeId: string) => {
    setCurrentPage('explorar');
    setIsAddModalOpen(false);
    setSelectedPlaceId(placeId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreWithFilter = (query: string, category: string) => {
    setExploreFilterSeed((prev) => ({
      query,
      category,
      token: prev.token + 1,
    }));
    setSelectedPlaceId(null);
    setIsAddModalOpen(false);
    setCurrentPage('explorar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlaceByName = (placeName: string) => {
    const target = placeName.toLowerCase();
    const found = places.find(
      (p) =>
        p.name.toLowerCase() === target ||
        p.name.toLowerCase().includes(target)
    );
    setCurrentPage('explorar');
    setIsAddModalOpen(false);
    setSelectedPlaceId(found ? found.id : places[0]?.id ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddPlace = (input: {
    name: string;
    zone: string;
    category: PlaceCategory;
    description: string;
    recommendedHours: string;
    imageUrl: string;
    initialReview?: { author: string; rating: number; comment: string };
  }) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newPlace: CancunPlace = {
      id: `lugar-${Date.now()}`,
      name: input.name,
      zone: input.zone,
      category: input.category,
      description: input.description,
      recommendedHours: input.recommendedHours,
      imageUrl: input.imageUrl,
      createdAt: now.toISOString(),
      reviews: input.initialReview
        ? [
            {
              id: `rev-${Date.now()}`,
              author: input.initialReview.author,
              rating: input.initialReview.rating,
              comment: input.initialReview.comment,
              date: formattedDate,
              isCreator: true,
            },
          ]
        : [],
    };

    setPlaces((prev) => [newPlace, ...prev]);
  };

  const handleAddReview = (
    placeId: string,
    reviewInput: { author: string; rating: number; comment: string }
  ) => {
    const formattedDate = new Date().toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    setPlaces((prev) =>
      prev.map((place) => {
        if (place.id !== placeId) return place;
        return {
          ...place,
          reviews: [
            {
              id: `rev-${Date.now()}`,
              author: reviewInput.author,
              rating: reviewInput.rating,
              comment: reviewInput.comment,
              date: formattedDate,
            },
            ...place.reviews,
          ],
        };
      })
    );
  };

  const handleUpdatePlace = (
    placeId: string,
    input: {
      name: string;
      zone: string;
      category: PlaceCategory;
      description: string;
      recommendedHours: string;
      imageUrl: string;
    }
  ) => {
    setPlaces((prev) =>
      prev.map((place) => {
        if (place.id !== placeId) return place;
        return {
          ...place,
          name: input.name,
          zone: input.zone,
          category: input.category,
          description: input.description,
          recommendedHours: input.recommendedHours,
          imageUrl: input.imageUrl,
        };
      })
    );
  };

  const handleDeletePlace = (placeId: string) => {
    setPlaces((prev) => prev.filter((place) => place.id !== placeId));
    setSelectedPlaceId((prev) => (prev === placeId ? null : prev));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#2791F5] text-white">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenAddPlace={handleOpenAddPlace}
      />

      <main className="flex-1">
        {currentPage === 'inicio' && (
          <LandingPage
            places={places}
            onNavigate={handleNavigate}
            onOpenAddPlace={handleOpenAddPlace}
            onSelectPlace={handleSelectPlaceFromOtherPage}
            onExploreWithFilter={handleExploreWithFilter}
          />
        )}

        {currentPage === 'explorar' && (
          <ExplorarPage
            places={places}
            initialFilterSeed={exploreFilterSeed}
            isAddModalOpen={isAddModalOpen}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onCloseAddModal={() => setIsAddModalOpen(false)}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={setSelectedPlaceId}
            onAddPlace={handleAddPlace}
            onUpdatePlace={handleUpdatePlace}
            onDeletePlace={handleDeletePlace}
            onAddReview={handleAddReview}
          />
        )}

        {currentPage === 'sobre' && (
          <SobrePage
            places={places}
            onNavigate={handleNavigate}
            onSelectPlaceByName={handleSelectPlaceByName}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
