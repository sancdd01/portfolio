import pawneeThumb from "../assets/project-pawnee.webp";
import pokedexThumb from "../assets/project-pokedex.webp";

// Projects shown in v2. Copied from the v1 data (src/containers/projects/data.json) with links checked.
// Marlons Auto Shop is left out until it has a real site and repository.
export const PROJECTS = [
  {
    title: "Pawnee City Website",
    summary:
      "Full-stack city website built with React and Django, with a database designed for user interactions, two REST APIs between front end and back end, and user authentication.",
    tags: ["React", "Django", "PostgreSQL", "REST"],
    videoId: "nTMscjT8wXE",
    thumbnail: pawneeThumb,
    source: "https://github.com/sancdd01/Pawnee_Website",
  },
  {
    title: "PokeDex App",
    summary:
      "Interactive React app built test-first. Pulls every Pokémon species from the PokeAPI and lets you build and save custom teams.",
    tags: ["React", "TDD", "PokeAPI"],
    videoId: "S5yAbGuPDDc",
    thumbnail: pokedexThumb,
    live: "https://sancdd01.github.io/PokeDex/",
    source: "https://github.com/sancdd01/PokeDex",
  },
];
