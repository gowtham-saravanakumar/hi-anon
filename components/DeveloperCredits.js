import { GitHubIcon, CoffeeIcon, LinkedInIcon, InstagramIcon } from "@/components/icons/SocialIcons";

export const SOCIAL_LINKS = [
  {
    name: "GitHub",
    href: "https://github.com/gowtham-saravanakumar/",
    Icon: GitHubIcon,
    hover: "hover:text-ink hover:bg-surfacesunken",
  },
  {
    name: "Buy Me a Coffee",
    href: "https://buymeacoffee.com/gowthamsaravanakumar",
    Icon: CoffeeIcon,
    hover: "hover:text-yellow hover:bg-yellowsoft",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/gowtham-now/",
    Icon: LinkedInIcon,
    hover: "hover:text-blue hover:bg-bluesoft",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/gowtham_saravanakumar/",
    Icon: InstagramIcon,
    hover: "hover:text-brandpink hover:bg-redsoft",
  },
];

/**
 * Developer credit line + social icon row.
 *
 * variant="footer"  — compact, sits at the bottom of the idle/landing
 *                      screen, blends into the existing UI chrome.
 * variant="about"    — slightly larger spacing, used inside the About
 *                      dialog which is reachable from any screen.
 */
export default function DeveloperCredits({ variant = "footer" }) {
  const isAbout = variant === "about";

  return (
    <div className={`flex flex-col items-center ${isAbout ? "gap-3" : "gap-2"}`}>
      <p className={`${isAbout ? "text-sm" : "text-xs"} text-faint text-center`}>
        Designed &amp; Developed by{" "}
        <a
          href="https://gowtham-saravanakumar.github.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-subtle hover:text-blue transition"
        >
          Gowtham Saravanakumar
        </a>
      </p>

      <div className="flex items-center gap-1">
        {SOCIAL_LINKS.map(({ name, href, Icon, hover }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
            title={name}
            className={`h-9 w-9 sm:h-8 sm:w-8 rounded-full flex items-center justify-center text-faint transition active:scale-90 ${hover}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </a>
        ))}
      </div>
    </div>
  );
}
