
export const CONFIG = {
  width: 900,
  height: 540,
  duration: 60,
  spawnInterval: 850,
  groundHeight: 55,

  materials: {
    metal: {
      count: 5,
      health: 5,
      width: 105,
      color: "#8dd9f5"
    },
    energy: {
      count: 3,
      health: 8,
      width: 115,
      color: "#b18cff"
    },
    stone: {
      count: 5,
      health: 3,
      width: 125,
      color: "#c4a98c"
    }
  },

  levels: [
    {
      name: "LEVEL 01",
      shelters: 1,
      meteorSpeed: 2.2,
      spawnInterval: 950,
      wind: 0
    },
    {
      name: "LEVEL 02",
      shelters: 2,
      meteorSpeed: 3.1,
      spawnInterval: 700,
      wind: 0.65
    }
  ]
};
