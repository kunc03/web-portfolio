import type { Metadata } from 'next';
import Intro from '@/components/intro';
import About from '@/components/about';
import Skills from '@/components/skills';
import Contact from '@/components/contact';
import Projects from '@/components/projects';
import Experiences from '@/components/experiences';
import SectionDivider from '@/components/section-divider';
import { getAbout } from '@/lib/about';
import { getExperiences } from '@/lib/experiences';
import { getHome } from '@/lib/home';
import { getProjects } from '@/lib/projects';
import { buildPortfolioJsonLd, serializeJsonLd } from '@/lib/seo';
import { getSkills } from '@/lib/skills';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export default async function Home() {
  const [home, about, projects, skills, experiences] = await Promise.all([
    getHome(),
    getAbout(),
    getProjects(),
    getSkills(),
    getExperiences(),
  ]);

  const jsonLd = buildPortfolioJsonLd({ home, skills, projects });

  return (
    <div className="flex flex-col items-center w-full max-w-full px-4 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <Intro home={home} />
      <SectionDivider />
      <About paragraphs={about.paragraphs} />
      <Projects projects={projects} />
      <Skills skills={skills.map((s) => s.name)} />
      <Experiences experiences={experiences} />
      <Contact
        linkedinUrl={home.showLinkedin ? home.linkedinUrl : ''}
        githubUrl={home.showGithub ? home.githubUrl : ''}
      />
    </div>
  );
}
