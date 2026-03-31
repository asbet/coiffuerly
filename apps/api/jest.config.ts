/** @type {import('jest').Config} */
const config = {
    testEnvironment: "node",
    preset: "ts-jest/presets/default-esm",

    extensionsToTreatAsEsm: [".ts"],

    transform: {
        "^.+\\.ts$": [
            "ts-jest",
            {
                useESM: true,
                tsconfig: "tsconfig.json",
            },
        ],
    },

    moduleNameMapper: {
        "^(\\.{1,2}/.*)\\.js$": "$1",
    },
};

export default config;
