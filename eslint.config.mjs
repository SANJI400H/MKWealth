import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    // New React Compiler rules from eslint-plugin-react-hooks 7. Existing components predate them;
    // keep them visible as warnings until those components are refactored.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/preserve-manual-memoization": "warn",
      "react-hooks/immutability": "warn",
    },
  },
  {
    ignores: [".next/**", ".next-dev/**", "node_modules/**", "public/**", ".claude/**", ".agents/**", "next-env.d.ts"],
  },
];

export default config;
