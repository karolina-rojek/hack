const GIFT_SUGGESTIONS = [
  {
    category: "Romantyczne wieczory",
    gifts: [
      "Kolacja we dwoje w ulubionej restauracji",
      "Romantyczny wieczór w spa dla dwojga",
      "Bilet na spektakl teatralny lub operę",
      "Weekendowy wypad do uroczego hotelu",
      "Rejs statkiem z kolacją przy zachodzie słońca",
    ],
  },
  {
    category: "Kwiaty i piękno",
    gifts: [
      "Bukiet ulubionych kwiatów (zapytaj jakie lubi!)",
      "Subskrypcja na cotygodniowe kwiaty",
      "Zestaw pielęgnacyjny od ulubionej marki",
      "Voucher do salonu kosmetycznego",
      "Perfumy, o których marzyła",
    ],
  },
  {
    category: "Czas razem",
    gifts: [
      "Cały weekend BEZ komputera, tylko dla niej",
      "Wspólne warsztaty: gotowanie, ceramika, taniec",
      "Wycieczka do miejsca, o którym mówiła",
      "Piknik w parku zorganizowany przez Ciebie",
      "Maraton jej ulubionych filmów z popcornem",
    ],
  },
  {
    category: "Biżuteria i akcesoria",
    gifts: [
      "Naszyjnik z jej imieniem lub ważną datą",
      "Bransoletka, na którą patrzyła w sklepie",
      "Kolczyki dobrane do jej stylu",
      "Elegancka torebka do pracy",
      "Zegarek, który zawsze chciała mieć",
    ],
  },
  {
    category: "Doświadczenia i przygody",
    gifts: [
      "Lot balonem nad okolicą",
      "Kurs nurkowania lub surfingu",
      "Degustacja win w winiarni",
      "Sesja zdjęciowa dla niej lub Was dwojga",
      "Bilet na koncert jej ulubionego artysty",
    ],
  },
  {
    category: "Słodkości i przyjemności",
    gifts: [
      "Pudełko czekoladek z najlepszej czekoladzierni",
      "Kosz z ulubionymi przysmakami",
      "Tort zamówiony z jej ulubionym motywem",
      "Zestaw herbat lub kawy ze specjalnym kubkiem",
      "Subskrypcja ulubionej usługi streamingowej",
    ],
  },
];

function getRandomGift() {
  const category =
    GIFT_SUGGESTIONS[Math.floor(Math.random() * GIFT_SUGGESTIONS.length)];
  const gift = category.gifts[Math.floor(Math.random() * category.gifts.length)];
  return { category: category.category, gift };
}

function getMultipleGifts(count = 3) {
  const shuffled = [...GIFT_SUGGESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((cat) => ({
    category: cat.category,
    gift: cat.gifts[Math.floor(Math.random() * cat.gifts.length)],
  }));
}

if (typeof module !== "undefined") {
  module.exports = { GIFT_SUGGESTIONS, getRandomGift, getMultipleGifts };
}
