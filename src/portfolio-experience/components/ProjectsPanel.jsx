import { useRef } from "react";
import { PROJECTS } from "../data/projects";
import useReveal from "./useReveal";

function ProjectCard({ project }) {
  const videoUrl = `https://www.youtube.com/watch?v=${project.videoId}`;
  return (
    <article className="project-card" data-reveal>
      <a className="project-card__media" href={videoUrl} target="_blank" rel="noreferrer" aria-label={`Watch the ${project.title} demo on YouTube`}>
        <img
          src={project.thumbnail}
          alt=""
          loading="lazy"
          width="480"
          height="270"
        />
        <span className="project-card__play" aria-hidden="true">▶</span>
      </a>
      <div className="project-card__body">
        <h3 className="project-card__title">{project.title}</h3>
        <p className="project-card__summary">{project.summary}</p>
        <ul className="project-card__tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="project-card__links">
          {project.live && (
            <a href={project.live} target="_blank" rel="noreferrer" className="v2-button v2-button--primary">
              Live site
            </a>
          )}
          <a href={project.source} target="_blank" rel="noreferrer" className="v2-button">
            Source code
          </a>
          <a href={videoUrl} target="_blank" rel="noreferrer" className="v2-button">
            Watch demo
          </a>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsPanel() {
  const ref = useRef(null);
  useReveal(ref);

  return (
    <section className="v2-section projects-panel" id="projects" ref={ref}>
      <div className="v2-section__inner">
        <p className="v2-section__label" data-reveal>Selected work</p>
        <h2 className="v2-section__title" data-reveal>Projects</h2>
        <div className="projects-panel__grid">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
