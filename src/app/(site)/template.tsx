/** Transition douce à chaque changement de page (rejouée à chaque navigation). */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
