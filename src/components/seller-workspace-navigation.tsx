import Link from "next/link";

const destinations = [
  { href: "/seller/dashboard", label: "Dashboard" },
  { href: "/seller/shop", label: "My shops" },
  { href: "/seller/apply", label: "Seller application" },
] as const;

export function SellerWorkspaceNavigation({
  current,
}: {
  current: "dashboard" | "shops" | "detail";
}) {
  return (
    <nav
      aria-label="Private seller workspace"
      className="flex flex-wrap gap-2 rounded-xl border bg-white p-2"
    >
      {destinations.map((item, index) => {
        const active =
          (index === 0 && current === "dashboard") ||
          (index === 1 && current === "shops");

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-md px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 ${
              active
                ? "bg-[#315b45] text-white"
                : "text-neutral-800 hover:bg-neutral-100"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
