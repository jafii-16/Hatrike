import { teams } from "./data.js";
export function readStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    }
    catch {
        return fallback;
    }
}
export function loadSavedCart() {
    const saved = readStorage("hatrike-cart", []);
    return Array.isArray(saved)
        ? saved.filter((row) => teams.some((team) => team.id === row.id) &&
            Number.isInteger(row.qty) &&
            row.qty > 0)
        : [];
}
export function loadSavedWishlist() {
    const saved = readStorage("hatrike-wishlist", []);
    return Array.isArray(saved)
        ? saved.filter((id) => teams.some((team) => team.id === id))
        : [];
}
export function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch (error) {
        console.warn("HATRIKE could not save local data:", error);
    }
}
export const money = (amount) => `$${amount.toFixed(2)}`;

