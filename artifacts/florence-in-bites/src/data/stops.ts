export interface Stop {
  id: number;
  name: string;
  location?: string;
  description: string;
  lat: number;
  lng: number;
  audioRole: string;
  duration: number; // in seconds
}

export const STOPS: Stop[] = [
  {
    id: 1,
    name: "Lampredotto Stand",
    location: "San Lorenzo District",
    description: "Traditional Florentine street food made from slow-cooked tripe served in bread with salsa verde.",
    lat: 43.7762,
    lng: 11.2531,
    audioRole: "Begins the narrative — introduces Florence's working-class food culture while guiding toward Mercato Centrale",
    duration: 105
  },
  {
    id: 2,
    name: "Mercato Centrale",
    description: "Historic indoor food market featuring Tuscan ingredients and street food culture.",
    lat: 43.7751,
    lng: 11.2537,
    audioRole: "Narrates while walking from Stop 1 — explains evolution of Florentine food culture, prepares for market",
    duration: 120
  },
  {
    id: 3,
    name: "All'Antico Vinaio",
    description: "Famous Florentine sandwich shop known for schiacciata bread and Tuscan fillings.",
    lat: 43.7697,
    lng: 11.2566,
    audioRole: "Guides from traditional food culture into modern viral food tourism in Florence",
    duration: 95
  },
  {
    id: 4,
    name: "Piazza della Signoria",
    location: "Gelato Stop",
    description: "Final stop in a historic square, focusing on artisan gelato and Italian dessert culture.",
    lat: 43.7697,
    lng: 11.2559,
    audioRole: "Final segment — narration becomes reflective, emotional conclusion of the experience",
    duration: 110
  }
];
