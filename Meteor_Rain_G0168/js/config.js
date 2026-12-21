
export const CONFIG = {
    width: 960,
    height: 540,

    duration: 60,

    levels: [
        {
            name: "01 / FIRST IMPACT",
            shelters: 1,
            materials: {
                steel: 4,
                foam: 2
            },
            spawn: 1.35,
            wind: 0,
            static: true,
            text: "Protect one shelter from falling meteors and static obstacles."
        },

        {
            name: "02 / DOUBLE TROUBLE",
            shelters: 2,
            materials: {
                steel: 5,
                foam: 3
            },
            spawn: 0.82,
            wind: 1,
            static: false,
            text: "Protect two shelters from faster meteor waves and dynamic wind."
        }
    ]
};

export const COLORS = {
    cyan: "#54e5f2",
    orange: "#ff9d57",
    red: "#ff526b",
    white: "#edf5ff"
};
