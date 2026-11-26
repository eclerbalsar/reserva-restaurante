"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Home,
  Compass,
  Search,
  Heart,
  Star,
  ChevronRight,
} from "lucide-react";
import { getUser, updateUserPoints, getRestaurants } from "@/lib/api";

const FALLBACK_RESTAURANTS = [
  {
    id: "1",
    name: "Leceister Square kitchen",
    pricePerPerson: 270,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4",
  },
  {
    id: "2",
    name: "Köd",
    pricePerPerson: 195,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [activeDot, setActiveDot] = useState(0);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    "1": true,
  });
  const [claimed, setClaimed] = useState(false);
  const [activeTab, setActiveTab] = useState<"Home" | "Explore" | "Search" | "Saved">("Home");

  useEffect(() => {
    getUser()
      .then((data) => {
        if (data && !Array.isArray(data) && data.id) setUser(data);
      })
      .catch(() => {});

    getRestaurants()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setRestaurants(data);
        } else {
          setRestaurants(FALLBACK_RESTAURANTS);
        }
      })
      .catch(() => {
        setRestaurants(FALLBACK_RESTAURANTS);
      });
  }, []);

  const displayRestaurants =
    restaurants.length > 0 ? restaurants : FALLBACK_RESTAURANTS;

  const handleClaimPoints = async () => {
    if (claimed) return;
    const current = Number(user?.loyaltyPoints ?? 850);
    const updatedPoints = current + 50;
    setUser((prev: any) => ({ ...(prev || {}), loyaltyPoints: updatedPoints }));
    setClaimed(true);

    try {
      const updatedUser = await updateUserPoints(updatedPoints);
      if (updatedUser?.id) setUser(updatedUser);
    } catch {
      // Mantiene la actualización visual aunque falle la red
    }
  };

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Evita navegar al tocar solo el corazón
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectRestaurant = (id: string) => {
    router.push(`/restaurant/${id}`);
  };

  return (
    <div className="min-h-screen bg-white pb-24">
      <div className="p-5 pb-2">
        {/* Header superior */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Good Morning</h1>
            <span className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-medium bg-pink-100 text-pink-600">
              {user?.loyaltyPoints ?? 850} Points
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notificaciones"
              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-full"
            >
              <Bell className="w-5 h-5" />
            </button>
            <img
              src={user?.avatar || "https://i.pravatar.cc/150?img=11"}
              alt="Avatar"
              className="w-9 h-9 rounded-full object-cover border border-gray-200"
            />
          </div>
        </div>

        {/* Tarjeta Morada Loyalty Points */}
        <div className="rounded-2xl bg-gradient-to-br from-[#3A145B] via-[#581C87] to-[#7E22CE] text-white p-5 shadow-md">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-purple-200">Loyalty Points</p>
              <p className="text-3xl font-bold mt-0.5">
                {user?.loyaltyPoints ?? 850}{" "}
                <span className="text-sm font-normal">Pts</span>
              </p>
              <p className="text-[11px] text-purple-200 mt-1">
                Earn more points and Enjoy exclusive benefits
              </p>
            </div>
            <span className="text-4xl">🎁</span>
          </div>

          <div className="mt-4 bg-white/15 backdrop-blur-sm rounded-xl p-3 flex justify-between items-center">
            <div>
              <p className="text-xs font-semibold">Free 50 Points</p>
              <p className="text-[10px] text-purple-200">
                Time Remaining 10:45:22
              </p>
            </div>
            <button
              type="button"
              onClick={handleClaimPoints}
              disabled={claimed}
              className="bg-white text-[#3A145B] font-semibold text-xs px-4 py-1.5 rounded-lg disabled:opacity-60 hover:bg-gray-100 transition"
            >
              {claimed ? "Claimed" : "Claim"}
            </button>
          </div>
        </div>

        {/* 4 Puntitos indicadores */}
        <div className="flex justify-center items-center gap-2 my-4">
          {[0, 1, 2, 3].map((dot) => (
            <button
              key={dot}
              type="button"
              aria-label={`Slide ${dot + 1}`}
              onClick={() => setActiveDot(dot)}
              className={`rounded-full transition-all ${
                activeDot === dot
                  ? "w-3.5 h-3.5 border-2 border-[#3A145B] bg-white"
                  : "w-2 h-2 bg-gray-200"
              }`}
            />
          ))}
        </div>

        {/* Encabezado Fine Dining + See all > */}
        <div className="flex justify-between items-center mb-3 mt-2">
          <h2 className="font-bold text-gray-900 text-base">Fine Dining</h2>
          <button
            type="button"
            onClick={() => handleSelectRestaurant(displayRestaurants[0]?.id || "1")}
            className="flex items-center gap-0.5 text-xs font-semibold text-[#3A145B] hover:underline"
          >
            <span>See all</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Carrusel Horizontal de Restaurantes (Al dar clic va a /restaurant/[id]) */}
      <div className="flex gap-4 overflow-x-auto px-5 pb-4 snap-x snap-mandatory no-scrollbar">
        {displayRestaurants.map((rest) => {
          const isFav = !!favorites[String(rest.id)];
          return (
            <div
              key={rest.id}
              onClick={() => handleSelectRestaurant(String(rest.id))}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSelectRestaurant(String(rest.id));
              }}
              className="min-w-[275px] max-w-[275px] snap-start cursor-pointer group shrink-0"
            >
              {/* Imagen con badge $270 y botón de corazón */}
              <div className="relative h-48 w-full rounded-2xl overflow-hidden bg-gray-100 shadow-sm">
                <img
                  src={
                    rest.image ||
                    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"
                  }
                  alt={rest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />

                {/* Badge de precio morado */}
                <div className="absolute top-3 left-3 bg-[#3A145B] text-white px-3 py-1.5 rounded-lg flex items-baseline gap-0.5 shadow">
                  <span className="text-[11px] font-medium">$</span>
                  <span className="text-base font-bold leading-none">
                    {rest.pricePerPerson || 270}
                  </span>
                </div>

                {/* Botón circular corazón */}
                <button
                  type="button"
                  aria-label="Guardar favorito"
                  onClick={(e) => toggleFavorite(e, String(rest.id))}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow hover:bg-white transition"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isFav
                        ? "fill-red-500 text-red-500"
                        : "text-gray-600"
                    }`}
                  />
                </button>
              </div>

              {/* Nombre y calificación debajo de la tarjeta */}
              <div className="flex justify-between items-center mt-2.5 px-0.5">
                <h3 className="font-bold text-sm text-gray-900 truncate pr-2">
                  {rest.name}
                </h3>
                <div className="flex items-center gap-1 shrink-0">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-xs font-semibold text-gray-800">
                    {rest.rating || 4.9}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Barra de navegación inferior */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 py-2.5 px-7 flex justify-between items-center z-40">
        <button
          type="button"
          onClick={() => setActiveTab("Home")}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === "Home"
              ? "text-[#3A145B] font-bold"
              : "text-gray-400 font-medium"
          }`}
        >
          <Home
            className={`w-5 h-5 ${
              activeTab === "Home" ? "fill-[#3A145B] text-[#3A145B]" : ""
            }`}
          />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Explore")}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === "Explore"
              ? "text-[#3A145B] font-bold"
              : "text-gray-400 font-medium"
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>Explore</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Search")}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === "Search"
              ? "text-[#3A145B] font-bold"
              : "text-gray-400 font-medium"
          }`}
        >
          <Search className="w-5 h-5" />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Saved")}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === "Saved"
              ? "text-[#3A145B] font-bold"
              : "text-gray-400 font-medium"
          }`}
        >
          <Heart className="w-5 h-5" />
          <span>Saved</span>
        </button>
      </nav>
    </div>
  );
}