import css from "../../assets/css.svg";
import django from "../../assets/django.svg";
import html from "../../assets/html.svg";
import java from "../../assets/java.svg";
import js from "../../assets/js.svg";
import postgresql from "../../assets/postgresql.svg";
import python from "../../assets/python.svg";
import react from "../../assets/react1.svg";
import ts from "../../assets/ts.svg";

export const SKILL_GROUPS = [
  {
    label: "Languages",
    skills: [
      { name: "Java", icon: java },
      { name: "Python", icon: python },
      { name: "JavaScript", icon: js },
      { name: "TypeScript", icon: ts },
      { name: "HTML", icon: html },
      { name: "CSS", icon: css },
    ],
  },
  {
    label: "Frameworks",
    skills: [
      { name: "React", icon: react },
      { name: "Django", icon: django },
    ],
  },
  {
    label: "Data",
    skills: [{ name: "PostgreSQL", icon: postgresql }],
  },
];
