// Haftalık yarış. Sunucu da bu dosyayı kullanır (C:\GemiOyunu_sunucu\src\yaris.js).
// Puan altına değil yapılan işe bakar: benzetimde ilk saatten sonra 50. seviyedeki de 190. seviyedeki de saatte yakın puan toplar.
export const WEEK_MS = 7 * 864e5;
const FIRST_MONDAY = Date.UTC(1970, 0, 4, 21); // Pazartesi 00.00, Türkiye saati
export const weekOf = (ms) => Math.floor((ms - FIRST_MONDAY) / WEEK_MS);
export const weekStart = (no) => FIRST_MONDAY + no * WEEK_MS;
export const weekEnd = (no) => weekStart(no + 1);

// Birleştirilen gemi filonun en yüksek seviyesine ne kadar yakınsa o kadar puan; 6 seviyeden aşağısı saymaz
export const MERGE_POINTS = [5, 4, 3, 2, 2, 1, 1];
export const mergePoints = (level, top) => MERGE_POINTS[Math.max(0, top - level)] || 0;
export const POINTS = { chest: 1, raid: 10, boss: 40, tasks: 100, rebirth: 250 }; // boss: batan her korsanın puanına ek

// Ödüller elmasla; sıralamaya yalnızca katılmış olmak yetmesin diye alt sınır var
export const PRIZES = [150, 100, 60, 25, 25, 25, 25, 25, 25, 25];
export const MIN_POINTS = 300; // yarım saatlik oyun
export const FIRST_PRIZE_WEEK = weekOf(Date.UTC(2026, 11, 28)); // ilk tam hafta
export const prizeOf = (rank, points, no) => (no >= FIRST_PRIZE_WEEK && points >= MIN_POINTS && PRIZES[rank - 1]) || 0;
