export interface OilShock {
  id: number;
  name: string;
  date: Date;
  effect: "up" | "down";
}

export const OIL_SHOCKS: OilShock[] = [
  { id: 1, name: "Embargo Árabe", date: new Date(1973, 9, 17), effect: "up" },
  { id: 2, name: "Revolução Iraniana", date: new Date(1979, 0, 16), effect: "up" },
  { id: 3, name: "Crise do Golfo", date: new Date(1990, 7, 2), effect: "up" },
  { id: 4, name: "Pico de 2008", date: new Date(2008, 6, 3), effect: "up" },
  { id: 5, name: "Colapso do Shale", date: new Date(2014, 5, 20), effect: "down" },
  { id: 6, name: "COVID-19", date: new Date(2020, 3, 20), effect: "down" },
  { id: 7, name: "Guerra Rússia-Ucrânia", date: new Date(2022, 1, 24), effect: "up" },
  { id: 8, name: "Estreito de Hormuz", date: new Date(2026, 2, 1), effect: "up" },
];
