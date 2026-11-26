const USERS_API = "https://6b08b62e6a4ecd58b0069beb.mockapi.io";
const RESTAURANT_API = "https://6b0051c97fc363ccff0a0a3a.mockapi.io/api/v1";

export async function getUser() {
  const res = await fetch(`${USERS_API}/users/1`, { cache: "no-store" });
  return res.json();
}

export async function updateUserPoints(newPoints: number) {
  const res = await fetch(`${USERS_API}/users/1`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ loyaltyPoints: newPoints }),
  });
  return res.json();
}

export async function getRestaurants() {
  const res = await fetch(`${RESTAURANT_API}/Restaurantes`, { cache: "no-store" });
  return res.json();
}

export async function getRestaurantById(id: string) {
  const res = await fetch(`${RESTAURANT_API}/Restaurantes/${id}`, { cache: "no-store" });
  return res.json();
}

export async function createReservation(data: Record<string, unknown>) {
  const res = await fetch(`${RESTAURANT_API}/Reservas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}