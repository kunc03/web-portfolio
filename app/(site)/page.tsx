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
import { getSkills } from '@/lib/skills';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [home, about, projects, skills, experiences] = await Promise.all([
    getHome(),
    getAbout(),
    getProjects(),
    getSkills(),
    getExperiences(),
  ]);

  return (
    <div className="flex flex-col items-center w-full max-w-full px-4 overflow-x-clip">
      <Intro home={home} />
      <SectionDivider />
      <About paragraphs={about.paragraphs} />
      <Projects projects={projects} />
      <Skills skills={skills.map((s) => s.name)} />
      <Experiences experiences={experiences} />
      <Contact />
    </div>
  );
}
