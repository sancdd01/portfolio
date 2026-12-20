import HeroExperience from "../portfolio-experience/components/HeroExperience";
import IntroPanel from "../portfolio-experience/components/IntroPanel";
import SkillsPanel from "../portfolio-experience/components/SkillsPanel";
import ProjectsPanel from "../portfolio-experience/components/ProjectsPanel";
import "../portfolio-experience/styles/portfolio-experience.css";

function PortfolioExperience() {
  return (
    <main className="portfolio-experience">
      <HeroExperience />
      <IntroPanel />
      <SkillsPanel />
      <ProjectsPanel />
    </main>
  );
}

export default PortfolioExperience;
