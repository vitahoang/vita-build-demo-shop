const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({ testDir: ".", testMatch: "*.spec.cjs", workers: 1, timeout: 120000, reporter: "list" });
