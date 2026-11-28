import type { Config } from "vike/types";
import vikeReact from "vike-react/config";

// Default config (can be overridden by pages)
// https://vike.dev/config

const config: Config = {
  // https://vike.dev/head-tags
  lang: "id",
  title: "Juanda Art Stone | Katalog Batu Alam Arsitektural",
  description:
    "Katalog batu alam arsitektural: andesit, marmer, granit, dan palimanan pilihan dengan konsultasi langsung melalui WhatsApp.",

  passToClient: ["user"],
  extends: [vikeReact],
};

export default config;
