import Header from '@/components/header';
import Footer from '@/components/footer';
import ThemeSwitch from '@/components/theme-switch';
import SeasonCluePill from '@/components/season-clue-pill';
import ActiveSectionContextProvider from '@/context/active-section';
import { SeasonContextProvider } from '@/context/season-context';
import StarryBackground from '@/components/starry-background';
import CursorEffect from '@/components/cursor-effect';
import DevSeasonPreview from '@/components/dev-season-preview';
import { resolveActiveSeason } from '@/lib/season';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { season, customClue, liveWeather, source } = await resolveActiveSeason();
  const seasonScript = `document.documentElement.dataset.season=${JSON.stringify(season)};`;

  return (
    <SeasonContextProvider
      initialSeason={season}
      initialClue={customClue}
      initialWeather={liveWeather}
      initialSource={source}
    >
      <script dangerouslySetInnerHTML={{ __html: seasonScript }} />
      <div data-season={season} className="relative pt-24 sm:pt-36 min-h-screen overflow-x-clip">
        <StarryBackground />
        <CursorEffect />
        <ActiveSectionContextProvider>
          <Header />
          {children}
          <Footer />
        </ActiveSectionContextProvider>
        <div className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-[990] flex items-center gap-2.5">
          <SeasonCluePill />
          <ThemeSwitch docked />
        </div>
        {process.env.NODE_ENV === 'development' && <DevSeasonPreview />}
      </div>
    </SeasonContextProvider>
  );
}
