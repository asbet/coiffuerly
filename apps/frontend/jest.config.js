module.exports = {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    // Handle absolute imports if you use paths like @/components/...
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
