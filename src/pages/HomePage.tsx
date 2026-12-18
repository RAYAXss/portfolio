import React from "react";

import Hero from "../components/sections/Hero";
import About from "../components/sections/About";
import Experience from "../components/sections/Experience";
import Skills from "../components/sections/Skills";
import Projects from "../components/sections/Projects";
import Studio from "../components/sections/Studio";
import Cyber from "../components/sections/Cyber";
import Contact from "../components/sections/Contact";
import { ParcoursProvider } from "../contexts/ParcoursContext";
import { ProjectsProvider } from "../contexts/ProjectsContext";

const HomePage: React.FC = () => {
  return (
    // ProjectsProvider : projet ouvert dans le panneau de la section Projets
    <ProjectsProvider>
      <main>
        <Hero />
        <About />
        {/* Compétences juste au-dessus des expériences : le choix d'une compétence allume celles qui y sont liées */}
        <ParcoursProvider>
          <Skills />
          <Experience />
        </ParcoursProvider>
        <Projects />
        <Studio />
        <Cyber />
        <Contact />
      </main>
    </ProjectsProvider>
  );
};

export default HomePage;
