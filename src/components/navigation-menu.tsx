import Link from "next/link";
import {
  getNavigationMenu,
  type NavContext,
  type NavSurface,
} from "@/lib/navigation/registry";

type NavigationMenuProps = {
  surface: NavSurface;
  context?: NavContext;
  title?: string;
  actionHandlers?: Record<string, () => void>;
};

/**
 * Renders the complete registered menu for a surface.
 * Seller/admin callers must place this component inside a server-enforced,
 * authenticated role-protected layout. Client-supplied context is not security.
 */
export function NavigationMenu({
  surface,
  context = {},
  title,
  actionHandlers = {},
}: NavigationMenuProps) {
  const groups = getNavigationMenu(surface, context);

  return (
    <nav className="registered-navigation-menu" aria-label={title ?? surface}>
      {title && <h2 className="registered-navigation-title">{title}</h2>}
      {groups.map((entry) => (
        <section className="registered-navigation-group" key={entry.group?.id ?? "ungrouped"}>
          {entry.group && <h3 className="registered-navigation-group-title">{entry.group.label}</h3>}
          <ul className="registered-navigation-list">
            {entry.items.map((item) => {
              const handler = item.type === "action" ? actionHandlers[item.destination] : undefined;
              const canNavigate = item.implemented && (item.type === "internal" || Boolean(handler));
              const content = (
                <>
                  {item.icon && <span className="registered-navigation-icon" aria-hidden="true">{item.icon}</span>}
                  <span className="registered-navigation-label">{item.label}</span>
                  {!canNavigate && <span className="registered-navigation-status">Coming soon</span>}
                </>
              );

              return (
                <li key={item.id}>
                  {canNavigate && item.type === "internal" ? (
                    <Link className="registered-navigation-item" href={item.destination}>
                      {content}
                    </Link>
                  ) : canNavigate && handler ? (
                    <button className="registered-navigation-item" type="button" onClick={handler}>
                      {content}
                    </button>
                  ) : (
                    <span className="registered-navigation-item is-unavailable" aria-disabled="true" data-nav-status="coming-soon">
                      {content}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
