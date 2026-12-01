import Link from "next/link";
import type { User } from "../../lib/server/auth";
import { isModerator } from "../../lib/server/roles";
import { BrandLockup } from "../brand-lockup";
import { ABOUT_LINKS } from "../../lib/footer-links";
import { LogOutButton } from "../join/log-out-button";
import { Avatar } from "../social/avatar";
import { Icon, type IconName } from "../social/icons";
import { MenuCloser } from "./menu-closer";
import { MenuMark, NavLink } from "./nav-link";

/*
 * The bar along the top of every signed-in page, as in any social app: the wordmark, a
 * search for people, the five places people go most (with what's waiting in each), a
 * menu of everything else, and your own menu. It stays in place as you move between
 * pages (app/(member)/layout.tsx). On a phone it slims to the wordmark and a few icons;
 * the tab bar at the bottom takes the rest.
 */

export type Counts = { connections: number; messages: number; notifications: number };

const MAIN: { key: string; href: string; label: string; icon: IconName; match?: string[] }[] = [
  { key: "home", href: "/home", label: "Home", icon: "home", match: ["/home", "/notes"] },
  { key: "directory", href: "/people", label: "Directory", icon: "people", match: ["/people", "/batch", "/connections"] },
  { key: "opportunities", href: "/board", label: "Opportunities", icon: "briefcase", match: ["/board", "/openings"] },
  { key: "events", href: "/events", label: "Events", icon: "event" }
];

/* Everything else lives in the profile menu, under "Explore". Mentorship is reached from Home
   and as a Directory view. */
export const MORE: { href: string; label: string; icon: IconName; note: string }[] = [
  { href: "/ask", label: "Mentorship", icon: "ask", note: "Ask a senior for guidance" },
  { href: "/groups", label: "Groups", icon: "group", note: "Your class, club or city" },
  { href: "/causes", label: "Causes", icon: "heart", note: "Give to scholarships and people in need" },
  { href: "/gallery", label: "Gallery", icon: "photo", note: "Photos of HKBK over the years" },
  { href: "/news", label: "News & videos", icon: "event", note: "College news, alumni stories and videos" }
];

/** What a badge counts, said in words for screen readers ("1 connection request"). */
const BADGE_WORDS: Record<string, [string, string]> = {
  connections: ["connection request", "connection requests"],
  messages: ["unread message", "unread messages"],
  notifications: ["new notification", "new notifications"]
};

export function Badge({ n, of }: { n: number; of?: keyof typeof BADGE_WORDS }) {
  if (!n) return null;
  const words = of ? BADGE_WORDS[of][n === 1 ? 0 : 1] : "new";
  return (
    <>
      <span className="wf-count app-bar__badge" aria-hidden="true">
        {n > 99 ? "99+" : n}
      </span>
      <span className="sr-only">
        , {n} {words}
      </span>
    </>
  );
}

export function AppBar({ user, counts, photoId }: { user: User; counts: Counts; photoId: string | null }) {
  return (
    <header className="app-bar">
      <div className="app-bar__inner container">
        <NavLink className="app-bar__brand" href="/home" match={[]} aria-label="Alumnity, go to Home">
          <BrandLockup />
        </NavLink>

        <form className="app-bar__search" role="search" aria-label="Search Alumnity" action="/people">
          <label className="sr-only" htmlFor="app-search">
            Search people
          </label>
          <Icon name="search" size={18} />
          <input id="app-search" name="q" type="search" placeholder="Search people, companies, roles" maxLength={100} autoComplete="off" />
          <span className="app-bar__search-short" aria-hidden="true">
            Search
          </span>
        </form>

        <nav className="app-bar__nav" aria-label="Main">
          {MAIN.map((m) => (
            <NavLink key={m.key} href={m.href} match={m.match} className={`app-bar__tab app-bar__tab--${m.key}`}>
              <span className="app-bar__label">{m.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="app-bar__tools">
          <NavLink href="/messages" className="app-bar__tool app-bar__tool--inbox" aria-label="Inbox">
            <span className="app-bar__icon">
              <Icon name="message" size={22} />
              <Badge n={counts.messages} of="messages" />
            </span>
          </NavLink>
          <NavLink href="/notifications" className="app-bar__tool" aria-label="Notifications">
            <span className="app-bar__icon">
              <Icon name="bell" size={22} />
              <Badge n={counts.notifications} of="notifications" />
            </span>
          </NavLink>

          <details className="app-menu app-bar__me">
            <MenuMark className="app-bar__tool app-bar__tool--me" match={["/me", "/settings", "/desk", ...MORE.map((m) => m.href)]}>
              <Avatar name={user.name} photoId={photoId} size={32} />
              <span className="sr-only">Your profile menu</span>
            </MenuMark>
            <div className="app-menu__panel app-menu__panel--wide">
              <NavLink href="/me" className="app-menu__item app-menu__item--me">
                <Avatar name={user.name} photoId={photoId} size={44} />
                <span>
                  <strong>{user.name}</strong>
                  <small>See your profile</small>
                </span>
              </NavLink>
              <NavLink href="/me/edit" className="app-menu__item">
                <Icon name="you" size={22} />
                <span>Edit profile</span>
              </NavLink>
              <NavLink href="/me/activity" className="app-menu__item">
                <Icon name="bell" size={22} />
                <span>Your activity</span>
              </NavLink>
              <NavLink href="/connections" className="app-menu__item">
                <Icon name="connections" size={22} />
                <span>Connections</span>
              </NavLink>
              <NavLink href="/settings" className="app-menu__item">
                <Icon name="settings" size={22} />
                <span>Settings and privacy</span>
              </NavLink>
              {isModerator(user) && (
                <NavLink href="/desk" className="app-menu__item">
                  <Icon name="shield" size={22} />
                  <span>Administration</span>
                </NavLink>
              )}
              <div className="app-menu__you" role="group" aria-label="Explore">
                {MORE.map((m) => (
                  <NavLink key={m.href} href={m.href} className="app-menu__item">
                    <Icon name={m.icon} size={22} />
                    <span>
                      <strong>{m.label}</strong>
                      <small>{m.note}</small>
                    </span>
                  </NavLink>
                ))}
              </div>
              <LogOutButton className="app-menu__item app-menu__logout">
                <Icon name="logout" size={22} />
              </LogOutButton>
              <nav className="app-menu__about" aria-label="About Alumnity">
                {ABOUT_LINKS.filter(([href]) => href !== "/gallery").map(([href, label]) => (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
          </details>
        </div>
      </div>
      <MenuCloser />
    </header>
  );
}

/** On a phone: Home, Directory, Opportunities, Events and Me, always in reach of a thumb. */
export function TabBar({ counts }: { counts: Counts }) {
  void counts; // Inbox and notifications live in the top bar, with their counts.
  return (
    <nav className="tab-bar" aria-label="Bottom bar">
      <NavLink href="/home" match={["/home", "/notes"]}>
        <Icon name="home" size={24} />
        Home
      </NavLink>
      <NavLink href="/people" match={["/people", "/batch", "/connections"]}>
        <Icon name="people" size={24} />
        Directory
      </NavLink>
      <NavLink href="/board" match={["/board", "/openings"]}>
        <Icon name="briefcase" size={24} />
        Opportunities
      </NavLink>
      <NavLink href="/events">
        <Icon name="event" size={24} />
        Events
      </NavLink>
      <NavLink href="/me" match={["/me", "/settings"]}>
        <Icon name="you" size={24} />
        Me
      </NavLink>
    </nav>
  );
}
