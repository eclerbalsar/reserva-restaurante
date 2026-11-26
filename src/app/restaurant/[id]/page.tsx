"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  MoreVertical,
  Image as ImageIcon,
  MapPin,
  Share,
  Heart,
  Users,
  Calendar,
  X,
} from "lucide-react";
import { getRestaurantById } from "@/lib/api";

const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1544025162-d76694265947",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
];

export default function RestaurantDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [restaurant, setRestaurant] = useState<any>(null);
  const [guests, setGuests] = useState("2");
  const [dateLabel, setDateLabel] = useState("Today");
  const [saved, setSaved] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (params.id) {
      getRestaurantById(params.id as string).then(setRestaurant);
    }
  }, [params.id]);

  const restaurantName = restaurant?.name || "Leceister Square kitchen";
  const address = restaurant?.address || "31-36 Leicester Square, England";
  const heroImage = restaurant?.image || GALLERY_IMAGES[0];
  const pointsReward = restaurant?.pointsReward || 100;
  const aboutText =
    restaurant?.about ||
    "Leicester Square Kitchen introduces a Mexican and Peruvian dining experience serving small plates and innovative cocktails. From exquisite tacos to fine skewered meats from the Peruvian barbecue, the menu takes diners on a journey through the unique flavours of South America.";

  const lunchSlots: string[] =
    typeof restaurant?.lunchSlots === "string" && restaurant.lunchSlots.includes(",")
      ? restaurant.lunchSlots.split(",").map((s: string) => s.trim())
      : [
          "1:00 pm",
          "1:30 pm",
          "2:00 pm",
          "2:30 pm",
          "3:00 pm",
          "3:30 pm",
          "4:00 pm",
          "4:30 pm",
          "5:30 pm",
        ];

  const dinnerSlots: string[] =
    typeof restaurant?.dinnerSlots === "string" && restaurant.dinnerSlots.includes(",")
      ? restaurant.dinnerSlots.split(",").map((s: string) => s.trim())
      : [
          "6:00 pm",
          "6:30 pm",
          "7:00 pm",
          "7:30 pm",
          "8:00 pm",
          "8:30 pm",
          "9:00 pm",
          "9:30 pm",
          "10:00 pm",
          "10:30 pm",
          "11:00 pm",
          "11:30 pm",
        ];

  const handleSelectTime = (time: string) => {
    router.push(
      `/reserve/${params.id || 1}?guests=${encodeURIComponent(guests)}&date=${encodeURIComponent(
        dateLabel
      )}&time=${encodeURIComponent(time)}`
    );
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-8">
      {/* Imagen principal con controles superiores y View All (5) */}
      <div className="relative h-64 w-full bg-gray-900">
        <img src={heroImage} alt={restaurantName} className="w-full h-full object-cover" />

        <button
          onClick={() => router.back()}
          aria-label="Volver"
          className="absolute top-4 left-4 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          onClick={() => setShowGallery(true)}
          aria-label="Opciones"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition"
        >
          <MoreVertical className="w-4 h-4" />
        </button>

        <button
          onClick={() => setShowGallery(true)}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white text-gray-800 text-xs font-medium px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5 hover:bg-gray-50 transition"
        >
          <ImageIcon className="w-3.5 h-3.5 text-[#3D155F]" />
          View All (5)
        </button>
      </div>

      {/* Contenido de detalles */}
      <div className="p-5">
        <h1 className="text-xl font-bold text-gray-900">{restaurantName}</h1>

        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
          <MapPin className="w-3.5 h-3.5 text-[#3D155F] shrink-0" />
          <span>{address}</span>
        </p>

        {/* Acciones: Share, Save, 100pts */}
        <div className="flex items-center gap-2 mt-3.5 flex-wrap">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 border border-gray-200 rounded-full px-3.5 py-1.5 text-xs text-gray-700 hover:bg-gray-50 transition"
          >
            <Share className="w-3.5 h-3.5 text-gray-500" />
            <span>{copied ? "Copied" : "Share"}</span>
          </button>

          <button
            onClick={() => setSaved(!saved)}
            className={`flex items-center gap-1.5 border rounded-full px-3.5 py-1.5 text-xs transition ${
              saved
                ? "border-[#3D155F] bg-purple-50 text-[#3D155F] font-medium"
                : "border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? "fill-[#3D155F] text-[#3D155F]" : "text-gray-500"}`} />
            <span>Save</span>
          </button>

          <span className="flex items-center gap-1 border border-gray-200 rounded-full px-3.5 py-1.5 text-xs font-medium text-gray-800 bg-white">
            <span>🏅</span>
            <span>{pointsReward}pts</span>
          </span>
        </div>

        {/* Selector de invitados y fecha */}
        <div className="flex items-center justify-between mt-5 pb-3 border-b border-gray-100 text-xs">
          <div className="flex items-center gap-1.5 text-gray-800 font-medium">
            <Users className="w-4 h-4 text-[#3D155F]" />
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="bg-transparent text-gray-800 font-medium outline-none cursor-pointer"
            >
              <option value="1">1 Guest</option>
              <option value="2">2 Guests</option>
              <option value="3">3 Guests</option>
              <option value="4">4 Guests</option>
              <option value="6">6 Guests</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-[#3D155F] font-medium">
            <Calendar className="w-4 h-4 text-[#3D155F]" />
            <select
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="bg-transparent text-[#3D155F] font-medium outline-none cursor-pointer"
            >
              <option value="Today">Today</option>
              <option value="Tomorrow">Tomorrow</option>
              <option value="Wed, July 18">Wed, July 18</option>
            </select>
          </div>
        </div>

        {/* Horarios Lunch */}
        <div className="mt-4">
          <h2 className="text-xs font-medium text-gray-500 mb-2.5">Lunch</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {lunchSlots.map((slot) => (
              <button
                key={slot}
                onClick={() => handleSelectTime(slot)}
                className="bg-[#3A145B] hover:bg-[#521C80] active:scale-[0.99] text-white text-xs font-medium py-2.5 rounded-lg transition"
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Horarios Dinner */}
        <div className="mt-5">
          <h2 className="text-xs font-medium text-gray-500 mb-2.5">Dinner</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {dinnerSlots.map((slot) => (
              <button
                key={slot}
                onClick={() => handleSelectTime(slot)}
                className="bg-[#3A145B] hover:bg-[#521C80] active:scale-[0.99] text-white text-xs font-medium py-2.5 rounded-lg transition"
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Acerca del restaurante */}
        <div className="mt-6">
          <h2 className="text-sm font-bold text-gray-900 mb-1.5">About {restaurantName}</h2>
          <p className="text-xs text-gray-500 leading-relaxed">{aboutText}</p>
        </div>

        {/* Mapa y Get Directions */}
        <div className="mt-5 rounded-xl overflow-hidden border border-gray-200 bg-white">
          <div className="relative h-36 w-full bg-[#E8F0E6] overflow-hidden">
            {/* Calles estilizadas del mapa */}
            <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] opacity-40" />
            <div className="absolute top-6 left-0 right-0 h-2 bg-white/90 rotate-6" />
            <div className="absolute top-16 left-0 right-0 h-2.5 bg-amber-200/90 -rotate-12" />
            <div className="absolute top-0 bottom-0 left-1/3 w-2 bg-white/90 rotate-12" />

            <span className="absolute top-3 left-3 text-[10px] font-semibold tracking-wider text-gray-500 uppercase">
              LESTONE PARK
            </span>
            <span className="absolute top-11 right-8 text-[10px] font-semibold text-emerald-800">
              Leicester Square
            </span>

            {/* Pin de ubicación */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-7 h-7 rounded-full bg-[#3A145B] text-white flex items-center justify-center shadow-md border-2 border-white">
                <MapPin className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-3 text-xs font-medium text-[#3A145B] hover:bg-gray-50 transition"
          >
            <MapPin className="w-4 h-4 text-[#3A145B]" />
            <span>Get Directions</span>
          </a>
        </div>
      </div>

      {/* Modal de galería para "View All (5)" */}
      {showGallery && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-900">Photos ({GALLERY_IMAGES.length})</h3>
              <button
                onClick={() => setShowGallery(false)}
                className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {GALLERY_IMAGES.map((imgUrl, idx) => (
                <img
                  key={idx}
                  src={imgUrl}
                  alt={`${restaurantName} ${idx + 1}`}
                  className="w-full h-44 object-cover rounded-xl"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

