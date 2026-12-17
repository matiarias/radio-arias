import { FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { useLanguage } from "./language";

const email = "maticarlosarias@gmail.com";

export function Contact() {
  const { t } = useLanguage();
  return (
    <div className="contact">
      <h3>{t("Soy Matías Arias")}</h3>
      <p className="contact-role">{t("Software engineer de San Juan, Argentina.")}</p>
      <p>
        {t(
          "Creé este proyecto con mucho amor en memoria de mi papá. Ojalá que, al sintonizar una radio local, puedas viajar por un ratito y sentirte en otra ciudad.",
        )}
      </p>
      <div className="contact-links">
        <a
          href="https://www.linkedin.com/in/matiasarias27/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FiLinkedin aria-hidden="true" />
          LinkedIn
        </a>
        <a href="https://github.com/matiarias" target="_blank" rel="noopener noreferrer">
          <FiGithub aria-hidden="true" />
          GitHub
        </a>
        <a href={"mailto:" + email}>
          <FiMail aria-hidden="true" />
          {email}
        </a>
      </div>
    </div>
  );
}
