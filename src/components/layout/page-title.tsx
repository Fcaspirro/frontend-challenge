export function DesktopPageTitle({ children }: { children: string }) {
  return <h1 className="sr-only hidden md:block">{children}</h1>
}
