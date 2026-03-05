export const TRAVELS = [
  { id: 1, from: "London, UK", to: "Tokyo, Japan", countryCode: "JP", city: "Tokyo", country: "Japan", startDate: "2024-03-12", endDate: "2024-03-22", notes: "Cherry blossom season was breathtaking. Explored Shibuya, Asakusa, and took the bullet train to Kyoto for two days. The ramen in Shinjuku was unforgettable.", photos: ["https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=400&h=300&fit=crop", "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=300&fit=crop"] },
  { id: 2, from: "London, UK", to: "Reykjavik, Iceland", countryCode: "IS", city: "Reykjavik", country: "Iceland", startDate: "2024-06-01", endDate: "2024-06-08", notes: "Midnight sun and the Golden Circle. Saw the Northern Lights faintly. Blue Lagoon was surreal. Drove the entire ring road.", photos: ["https://images.unsplash.com/photo-1504829857797-ddff29c27927?w=400&h=300&fit=crop"] },
  { id: 3, from: "London, UK", to: "Marrakech, Morocco", countryCode: "MA", city: "Marrakech", country: "Morocco", startDate: "2024-09-15", endDate: "2024-09-20", notes: "The souks were overwhelming in the best way. Stayed in a stunning riad in the medina. Atlas Mountains day trip was a highlight.", photos: ["https://images.unsplash.com/photo-1509461399763-ae67a981b254?w=400&h=300&fit=crop", "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=400&h=300&fit=crop"] },
  { id: 4, from: "London, UK", to: "New York, USA", countryCode: "US", city: "New York", country: "USA", startDate: "2024-11-28", endDate: "2024-12-05", notes: "Thanksgiving in NYC. Central Park was magical with autumn leaves. Broadway show, pizza crawl in Brooklyn, and the MET.", photos: ["https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?w=400&h=300&fit=crop"] },
  { id: 5, from: "London, UK", to: "Lisbon, Portugal", countryCode: "PT", city: "Lisbon", country: "Portugal", startDate: "2025-01-10", endDate: "2025-01-16", notes: "Pastel de nata on every corner. Tram 28 through Alfama. Sintra day trip felt like stepping into a fairytale.", photos: ["https://images.unsplash.com/photo-1585208798174-6cedd86e019a?w=400&h=300&fit=crop"] },
  { id: 6, from: "London, UK", to: "Kyoto, Japan", countryCode: "JP", city: "Kyoto", country: "Japan", startDate: "2025-04-01", endDate: "2025-04-10", notes: "Returned for the full cherry blossom experience. Fushimi Inari at sunrise, bamboo grove, tea ceremonies. Pure tranquility.", photos: ["https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&h=300&fit=crop"] },
  { id: 7, from: "London, UK", to: "Cape Town, South Africa", countryCode: "ZA", city: "Cape Town", country: "South Africa", startDate: "2025-07-05", endDate: "2025-07-14", notes: "Table Mountain at sunrise, penguin beach, wine tasting in Stellenbosch. The most stunning coastal drives imaginable.", photos: [] },
  { id: 8, from: "London, UK", to: "Buenos Aires, Argentina", countryCode: "AR", city: "Buenos Aires", country: "Argentina", startDate: "2025-10-18", endDate: "2025-10-26", notes: "Tango in San Telmo, incredible steaks, La Boca's colorful streets. A city that never sleeps.", photos: [] },
];

export const DEST_COORDS = { 1: [139.6917, 35.6895], 2: [-21.9426, 64.1466], 3: [-7.9811, 31.6295], 4: [-74.006, 40.7128], 5: [-9.1393, 38.7223], 6: [135.7681, 35.0116], 7: [18.4241, -33.9249], 8: [-58.3816, -34.6037] };

export const LONDON = [-0.1276, 51.5074];

export const SAMPLE_BUCKET = [
  { id: "b1", city: "Santorini", country: "Greece", coords: [25.4615, 36.3932], why: "Blue domes, sunsets over the caldera, and the most photogenic coastline on earth", targetYear: 2026, priority: 1, done: false, doneDate: null },
  { id: "b2", city: "Kyoto", country: "Japan", coords: [135.7681, 35.0116], why: "Already been — checking this one off!", targetYear: 2025, priority: 1, done: true, doneDate: "2025-04-10" },
  { id: "b3", city: "Petra", country: "Jordan", coords: [35.4444, 30.3285], why: "Walk through the Siq and see the Treasury at sunrise — a lifelong dream", targetYear: 2027, priority: 2, done: false, doneDate: null },
  { id: "b4", city: "Queenstown", country: "New Zealand", coords: [168.6626, -45.0312], why: "Bungee jumping, fjords, and Middle-earth landscapes", targetYear: 2028, priority: 3, done: false, doneDate: null },
  { id: "b5", city: "Havana", country: "Cuba", coords: [-82.3666, 23.1136], why: "Classic cars, salsa music, and crumbling colonial architecture frozen in time", targetYear: 2026, priority: 2, done: false, doneDate: null },
  { id: "b6", city: "Tromsø", country: "Norway", coords: [18.9551, 69.6496], why: "Northern Lights from the Arctic, dog sledding, and the polar night", targetYear: 2026, priority: 1, done: false, doneDate: null },
];

export function getTripCoords(tr) {
  if (tr._clickedCoords) return tr._clickedCoords;
  if (tr.coords) return tr.coords;
  return DEST_COORDS[tr.id] || null;
}
