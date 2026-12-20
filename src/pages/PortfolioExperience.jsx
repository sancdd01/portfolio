import HeroExperience from "../portfolio-experience/components/HeroExperience";
import KC10Flyover from "../portfolio-experience/components/KC10Flyover";
import IntroPanel from "../portfolio-experience/components/IntroPanel";
import SkillsPanel from "../portfolio-experience/components/SkillsPanel";
import ProjectsPanel from "../portfolio-experience/components/ProjectsPanel";
import LetsTalk from "../portfolio-experience/components/LetsTalk";
import "../portfolio-experience/styles/portfolio-experience.css";

function PortfolioExperience() {
  return (
    <main className="portfolio-experience">
      <HeroExperience />
      <KC10Flyover />
      <IntroPanel />
      <SkillsPanel />
      <ProjectsPanel />
      <LetsTalk />
    </main>
  );
}

export default PortfolioExperience;
