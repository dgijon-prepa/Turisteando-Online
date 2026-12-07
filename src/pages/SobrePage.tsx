import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, HeartHandshake, MapPin } from 'lucide-react';
import { CREATORS } from '../data/initialPlaces';
import { CancunPlace, PageId } from '../types/cancun';

interface SobrePageProps {
  places: CancunPlace[];
  onNavigate: (page: PageId) => void;
  onSelectPlaceByName: (name: string) => void;
}

export function SobrePage({
  places,
  onNavigate,
  onSelectPlaceByName,
}: SobrePageProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [messageText, setMessageText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitContact = (e: FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !messageText.trim()) return;
    setSubmitted(true);
    setSenderName('');
    setSenderEmail('');
    setMessageText('');
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 space-y-14">
      {/* Intro Header */}
      <section className="bg-[#010C59] border border-white/20 rounded-2xl p-8 md:p-12 space-y-5">
        <div className="flex items-center gap-3.5">
          <span className="w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0">
            <img
              src="./assets/aistudio/image_c0087e6b.png"
              alt="Logo de Turisteando Online"
              className="w-full h-full object-contain"
            />
          </span>
          <p className="text-sm font-medium text-white/80">
            Sobre el proyecto · Cancún, Quintana Roo
          </p>
        </div>
        <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white text-balance max-w-3xl">
          Conoce a los creadores detrás de Turisteando Online
        </h1>
        <p className="text-base md:text-lg text-white/85 max-w-2xl leading-relaxed">
          Turisteando Online nació con una meta sencilla: reunir en un mismo espacio recomendaciones reales sobre playas públicas, cenotes, miradores y comida local en Cancún, permitiendo que cualquier persona agregue lugares y comparta reseñas honestas.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('explorar')}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/25 rounded-lg transition-colors cursor-pointer"
          >
            Explorar el catálogo ({places.length} lugares)
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Creator Section (Centered) */}
      <section aria-labelledby="creadores-titulo" className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2
            id="creadores-titulo"
            className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white"
          >
            Creadora del proyecto
          </h2>
          <p className="mt-1.5 text-base text-white/95">
            Conoce quién diseñó y dio vida a esta guía comunitaria sobre Cancún.
          </p>
        </div>

        <div className="flex justify-center">
          {CREATORS.map((creator) => (
            <article
              key={creator.id}
              className="w-full max-w-lg bg-[#010C59] border border-white/20 rounded-2xl p-7 md:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-xl bg-[#02486E] border border-white/25 flex items-center justify-center font-display text-xl font-bold text-white shrink-0"
                    aria-hidden="true"
                  >
                    {creator.initials}
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-white leading-snug">
                      {creator.name}
                    </h3>
                    <p className="text-xs text-white/75 mt-0.5">{creator.role}</p>
                  </div>
                </div>

                <p className="text-sm md:text-base text-white/85 leading-relaxed">
                  {creator.bio}
                </p>

                <div className="pt-2 border-t border-white/15 space-y-1.5 text-xs text-white/80">
                  <p>
                    <span className="font-semibold text-white">Aporte principal:</span>{' '}
                    {creator.contribution}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlaceByName(creator.favoritePlaceName)}
                className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Favorito: {creator.favoritePlaceName}</span>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Project Principles */}
      <section aria-labelledby="principios-titulo" className="space-y-6">
        <h2
          id="principios-titulo"
          className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white"
        >
          Cómo pensamos esta plataforma
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#010C59] border border-white/20 rounded-2xl p-6 space-y-2.5">
            <Compass className="w-5 h-5 text-white/85" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-white">
              01. Más allá de lo turístico tradicional
            </h3>
            <p className="text-sm text-white/85 leading-relaxed">
              Incluimos tanto playas de la Zona Hotelera como mercados, parques y cenotes valorados por quienes viven en Cancún.
            </p>
          </div>

          <div className="bg-[#010C59] border border-white/20 rounded-2xl p-6 space-y-2.5">
            <HeartHandshake className="w-5 h-5 text-white/85" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-white">
              02. Reseñas abiertas y claras
            </h3>
            <p className="text-sm text-white/85 leading-relaxed">
              Cada calificación ayuda a conocer horarios ideales, oleaje, costos de entrada y consejos útiles sin rodeos.
            </p>
          </div>

          <div className="bg-[#010C59] border border-white/20 rounded-2xl p-6 space-y-2.5">
            <MapPin className="w-5 h-5 text-white/85" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-white">
              03. Catálogo en crecimiento
            </h3>
            <p className="text-sm text-white/85 leading-relaxed">
              La sección Explorar está lista para seguir integrando nuevas tecnologías, mapas y herramientas en próximas etapas.
            </p>
          </div>
        </div>
      </section>

      {/* Contact / Suggestions Form */}
      <section className="bg-[#010C59] border border-white/20 rounded-2xl p-7 md:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-white">
            Contacta a los creadores
          </h2>
          <p className="text-sm md:text-base text-white/85 leading-relaxed">
            ¿Tienes una sugerencia de mejora, una nueva categoría o quieres colaborar con información sobre Cancún? Envíanos tu mensaje directamente.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white/10 border border-white/25 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-white font-semibold">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>¡Mensaje recibido!</span>
            </div>
            <p className="text-sm text-white/85">
              Gracias por escribir al equipo de Turisteando Online. Tomaremos en cuenta tu comentario para las próximas actualizaciones.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg cursor-pointer"
            >
              Enviar otro mensaje
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitContact} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="sobre-nombre" className="block text-sm font-medium text-white">
                  Nombre
                </label>
                <input
                  id="sobre-nombre"
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="sobre-correo" className="block text-sm font-medium text-white">
                  Correo electrónico
                </label>
                <input
                  id="sobre-correo"
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="sobre-mensaje" className="block text-sm font-medium text-white">
                Mensaje o sugerencia
              </label>
              <textarea
                id="sobre-mensaje"
                rows={3}
                required
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Cuéntanos qué función o lugar te gustaría ver..."
                className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/55 focus:outline-none focus:border-white"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#02486E] hover:bg-[#035A89] border border-white/20 rounded-lg transition-colors cursor-pointer"
            >
              Enviar mensaje
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
