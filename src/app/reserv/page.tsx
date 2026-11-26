"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  MapPin,
  Users,
  Calendar,
  ChevronDown,
  X,
} from "lucide-react";
import {
  getRestaurantById,
  createReservation,
  getUser,
  updateUserPoints,
} from "@/lib/api";

function ReserveContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const guests = searchParams.get("guests") || "2";
  const dateParam = searchParams.get("date");
  const date =
    !dateParam || dateParam === "Today" || dateParam === "Tomorrow"
      ? "Wed, July 18"
      : dateParam;
  const time = searchParams.get("time") || "7:30 pm";

  const [restaurant, setRestaurant] = useState<any>(null);
  const [step, setStep] = useState<"form" | "preview">("form");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [countryCode, setCountryCode] = useState("NG");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    occasion: "",
    specialRequest: "",
    acceptedTerms: false,
  });

  useEffect(() => {
    if (params.id) {
      getRestaurantById(params.id as string)
        .then((data) => {
          if (data && !Array.isArray(data) && data.id) setRestaurant(data);
        })
        .catch(() => {});
    }
  }, [params.id]);

  const restaurantName = restaurant?.name || "Leceister Square kitchen";
  const restaurantAddress =
    restaurant?.address || "31-36 Leicester Square, England";
  const restaurantImage =
    restaurant?.image ||
    "https://images.unsplash.com/photo-1544025162-d76694265947";
  const pointsReward = Number(restaurant?.pointsReward || 100);

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.acceptedTerms) {
      alert("Por favor acepta los Terms of Use y Privacy Policy.");
      return;
    }
    setStep("preview");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReserveNow = async () => {
    setLoading(true);
    try {
      const prefixMap: Record<string, string> = {
        NG: "+234",
        GB: "+44",
        BO: "+591",
        US: "+1",
      };
      const fullPhone = `${prefixMap[countryCode] || "+234"} ${formData.phone}`.trim();

      await createReservation({
        restaurantId: String(params.id || "1"),
        restaurantName,
        guests: Number(guests),
        date,
        time,
        fullName: formData.fullName,
        email: formData.email,
        phone: fullPhone,
        occasion: formData.occasion,
        specialRequest: formData.specialRequest,
        pointsEarned: pointsReward,
      });

      const user = await getUser();
      const currentPoints = Number(user?.loyaltyPoints ?? 850);
      await updateUserPoints(currentPoints + pointsReward);

      setShowSuccessModal(true);
    } catch (error) {
      console.error("Error al confirmar la reserva:", error);
      alert("Ocurrió un error al guardar la reserva en MockAPI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-5 pb-10 relative">
      {/* Botón atrás */}
      <button
        type="button"
        onClick={() => (step === "preview" ? setStep("form") : router.back())}
        aria-label="Volver"
        className="w-8 h-8 -ml-2 mb-3 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-full transition"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Título y subtítulo */}
      <h1 className="text-xl font-bold text-gray-900">Reservation Preview</h1>
      <p className="text-xs text-gray-400 mt-1 mb-5">
        Confirm if there are errors in the entered details.
      </p>

      {/* Tarjeta resumen del restaurante */}
      <div className="flex items-center gap-3.5 p-3 rounded-xl border border-gray-100 shadow-sm bg-white mb-6">
        <img
          src={restaurantImage}
          alt={restaurantName}
          className="w-16 h-16 rounded-lg object-cover shrink-0"
        />
        <div className="min-w-0">
          <h2 className="font-bold text-sm text-gray-900 truncate">
            {restaurantName}
          </h2>
          <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-1 truncate">
            <MapPin className="w-3 h-3 text-[#3A145B] shrink-0" />
            <span>{restaurantAddress}</span>
          </p>
          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-600">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3 text-gray-400" />
              {guests} Guests
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-gray-400" />
              {date}
            </span>
          </div>
        </div>
      </div>

      {step === "form" ? (
        /* PANTALLA DE INGRESO DE DATOS */
        <form onSubmit={handleProceed} className="space-y-4">
          <h3 className="text-sm font-bold text-gray-900">Dinner Details</h3>

          <div>
            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
              Full Name
            </label>
            <input
              required
              type="text"
              placeholder="Enter your Full Name"
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              className="w-full border border-gray-200 rounded-lg px-3.5 py-3 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#3A145B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
              Email Address
            </label>
            <input
              required
              type="email"
              placeholder="Enter your Email Address"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full border border-gray-200 rounded-lg px-3.5 py-3 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#3A145B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
              Phone Number
            </label>
            <div className="flex items-center border border-gray-200 rounded-lg px-3 py-2.5 bg-white focus-within:border-[#3A145B]">
              <div className="flex items-center gap-1 pr-2.5 border-r border-gray-200">
                <span className="text-sm leading-none">
                  {countryCode === "NG"
                    ? "🇳🇬"
                    : countryCode === "GB"
                    ? "🇬🇧"
                    : countryCode === "BO"
                    ? "🇧🇴"
                    : "🇺🇸"}
                </span>
                <select
                  aria-label="Código de país"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="bg-transparent text-xs text-gray-700 outline-none cursor-pointer"
                >
                  <option value="NG">NG</option>
                  <option value="GB">GB</option>
                  <option value="BO">BO</option>
                  <option value="US">US</option>
                </select>
              </div>
              <input
                required
                type="tel"
                placeholder="Enter your Full Name"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full pl-3 text-xs text-gray-800 placeholder:text-gray-400 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
              Select an Occasion (Optional)
            </label>
            <div className="relative">
              <select
                value={formData.occasion}
                onChange={(e) =>
                  setFormData({ ...formData, occasion: e.target.value })
                }
                className="w-full appearance-none border border-gray-200 rounded-lg px-3.5 py-3 text-xs text-gray-700 bg-white focus:outline-none focus:border-[#3A145B]"
              >
                <option value="">Select Occasion</option>
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
                <option value="Date Night">Date Night</option>
                <option value="Business Dinner">Business Dinner</option>
              </select>
              <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-800 mb-1.5">
              Add a Special Request (Optional)
            </label>
            <textarea
              rows={5}
              placeholder="Enter your special request"
              value={formData.specialRequest}
              onChange={(e) =>
                setFormData({ ...formData, specialRequest: e.target.value })
              }
              className="w-full border border-gray-200 rounded-lg px-3.5 py-3 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#3A145B] resize-none"
            />
          </div>

          <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acceptedTerms}
              onChange={(e) =>
                setFormData({ ...formData, acceptedTerms: e.target.checked })
              }
              className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#3A145B] focus:ring-[#3A145B]"
            />
            <span className="text-[11px] text-gray-500 leading-snug">
              By clicking “Reserve Now” you agree to the{" "}
              <span className="text-[#3A145B] font-medium">Terms of Use</span>{" "}
              and{" "}
              <span className="text-[#3A145B] font-medium">
                Privacy Policy
              </span>
              .
            </span>
          </label>

          <button
            type="submit"
            className="w-full bg-[#3A145B] hover:bg-[#4E1B7A] text-white text-xs font-semibold py-3.5 rounded-lg transition mt-2"
          >
            Proceed
          </button>
        </form>
      ) : (
        /* VISTA PREVIA DE RESERVA */
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-gray-900">Dinner Details</h3>

          <div className="space-y-3.5">
            <div>
              <p className="text-[11px] text-gray-400">Full Name</p>
              <p className="text-xs font-medium text-gray-800 mt-0.5">
                {formData.fullName}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-gray-400">Email Address</p>
              <p className="text-xs font-medium text-gray-800 mt-0.5">
                {formData.email}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-gray-400">Phone Number</p>
              <p className="text-xs font-medium text-gray-800 mt-0.5">
                {formData.phone}
              </p>
            </div>

            {formData.occasion && (
              <div>
                <p className="text-[11px] text-gray-400">Select an Occasion</p>
                <p className="text-xs font-medium text-gray-800 mt-0.5">
                  {formData.occasion}
                </p>
              </div>
            )}

            {formData.specialRequest && (
              <div>
                <p className="text-[11px] text-gray-400">
                  Add a Special Request
                </p>
                <p className="text-xs font-medium text-gray-800 mt-0.5 leading-relaxed">
                  {formData.specialRequest}
                </p>
              </div>
            )}
          </div>

          <div className="pt-6 space-y-3">
            <button
              type="button"
              onClick={() => setStep("form")}
              className="w-full border border-[#3A145B] text-[#3A145B] hover:bg-purple-50 text-xs font-semibold py-3.5 rounded-lg transition"
            >
              Edit Reservation Details
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleReserveNow}
              className="w-full bg-[#3A145B] hover:bg-[#4E1B7A] text-white text-xs font-semibold py-3.5 rounded-lg transition disabled:opacity-60"
            >
              {loading ? "Saving Reservation..." : "Reserve Now"}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE ÉXITO (100 PTS) */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-5 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-xs w-full text-center relative shadow-2xl">
            <button
              type="button"
              onClick={() => router.push("/")}
              aria-label="Cerrar"
              className="absolute top-3.5 right-3.5 w-7 h-7 bg-[#3A145B] text-white rounded-full flex items-center justify-center hover:bg-[#4E1B7A] transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="relative py-4 flex justify-center items-center">
              <span className="text-5xl">🏅</span>
              <span className="absolute top-2 left-10 text-sm">🎉</span>
              <span className="absolute bottom-2 right-10 text-sm">✨</span>
              <span className="absolute top-3 right-12 text-xs">🎊</span>
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              {pointsReward}{" "}
              <span className="text-xs font-semibold text-gray-600">Pts</span>
            </h2>

            <p className="text-[11px] text-gray-500 mt-2 mb-6 px-2 leading-relaxed">
              You have earned {pointsReward} Loyalty Points for the reservation
              done.
            </p>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="w-full bg-[#3A145B] hover:bg-[#4E1B7A] text-white py-3 rounded-lg text-xs font-semibold transition"
            >
              Make another Reservation
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ReservePage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-xs text-gray-500">Cargando reserva...</div>}
    >
      <ReserveContent />
    </Suspense>
  );
}
