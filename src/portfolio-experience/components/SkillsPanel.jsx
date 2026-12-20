import { useRef } from "react";
import { SKILL_GROUPS } from "../data/skills";
import useReveal from "./useReveal";

export default function SkillsPanel() {
  const ref = useRef(null);
  useReveal(ref);

  return (
    <section className="v2-section skills-panel" id="skills" ref={ref}>
      <div className="v2-section__inner">
        <p className="v2-section__label" data-reveal>Toolkit</p>
        <h2 className="v2-section__title" data-reveal>Skills</h2>

        <div className="skills-panel__groups">
          {SKILL_GROUPS.map((group) => (
            <div className="skills-panel__group" key={group.label} data-reveal>
              <h3 className="skills-panel__group-label">{group.label}</h3>
              <ul className="skills-panel__list">
                {group.skills.map((skill) => (
                  <li className="skills-panel__skill" key={skill.name}>
                    <img src={skill.icon} alt="" width="28" height="28" loading="lazy" />
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
