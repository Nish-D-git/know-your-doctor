import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { QuickAccessCards } from './QuickAccessCards';
import { AboutSection } from './AboutSection';
import { OrthodontistCvSection } from './OrthodontistCvSection';
import { EducationSection, ExperienceSection } from './EducationExperienceSection';
import { TreatmentsSection } from './TreatmentsSection';
import { SmileGallerySection } from './SmileGallerySection';
import { AchievementsSection } from './AchievementsSection';
import { ClinicSection } from './ClinicSection';
import { GallerySection } from './GallerySection';
import { ContactSection } from './ContactSection';
import { Footer } from './Footer';
import { ReadingProgressBar } from './ReadingProgressBar';
import { QuickContactDock } from './QuickContactDock';
import { mergeSiteSettings } from '@/data/defaultSiteSettings';
import type { PortfolioSnapshot, SmileCaseItem } from '@/types/portfolio';

interface PortfolioViewProps {
  snapshot: PortfolioSnapshot;
  smileCases?: SmileCaseItem[];
  isPreview?: boolean;
  portraitOverrideUrl?: string;
  galleryOverrideUrls?: Record<string, string>;
}

/**
 * Shared presentation layer for both the public website (published snapshot)
 * and the authenticated admin's private draft preview.
 * Every label, heading, metric, button text, and section visibility toggle is
 * dynamically controlled from Admin → Site Text & Sections.
 */
export function PortfolioView({
  snapshot,
  smileCases = [],
  isPreview = false,
  portraitOverrideUrl,
  galleryOverrideUrls,
}: PortfolioViewProps) {
  const settings = mergeSiteSettings(snapshot.siteSettings);
  const v = settings.visibility;

  const publicCaseCount = isPreview
    ? smileCases.length
    : smileCases.filter((c) => c.status === 'published' && c.consent_confirmed).length;

  return (
    <div className="pb-safe min-h-[100dvh] bg-surface text-navy-900 sm:pb-0">
      <ReadingProgressBar />
      <Navbar
        doctor={snapshot.doctor}
        clinic={snapshot.clinic}
        settings={settings}
        isPreview={isPreview}
      />
      <main>
        <HeroSection
          doctor={snapshot.doctor}
          clinic={snapshot.clinic}
          settings={settings}
          portraitOverrideUrl={portraitOverrideUrl}
        />
        {v.showQuickAccess && (
          <QuickAccessCards
            cvHeading={snapshot.orthodontistCv?.heading || 'Know Your Orthodontist'}
            smileCaseCount={publicCaseCount}
            settings={settings}
          />
        )}
        {v.showAbout && <AboutSection doctor={snapshot.doctor} settings={settings} />}
        {v.showOrthodontistCv && (
          <OrthodontistCvSection
            snapshot={snapshot}
            portraitOverrideUrl={portraitOverrideUrl}
          />
        )}
        {v.showSmileGallery && (
          <SmileGallerySection
            cases={smileCases}
            isPreview={isPreview}
            settings={settings}
          />
        )}
        {v.showEducation && (
          <EducationSection items={snapshot.education} settings={settings} />
        )}
        {v.showExperience && (
          <ExperienceSection items={snapshot.experience} settings={settings} />
        )}
        {v.showTreatments && (
          <TreatmentsSection items={snapshot.specializations} settings={settings} />
        )}
        {v.showAchievements && (
          <AchievementsSection items={snapshot.achievements} settings={settings} />
        )}
        {v.showClinic && (
          <ClinicSection clinic={snapshot.clinic} doctor={snapshot.doctor} settings={settings} />
        )}
        {v.showGallery && (
          <GallerySection
            items={snapshot.gallery}
            overrideUrls={galleryOverrideUrls}
            settings={settings}
          />
        )}
        {v.showContact && (
          <ContactSection
            clinic={snapshot.clinic}
            doctor={snapshot.doctor}
            specializations={snapshot.specializations}
            settings={settings}
            isPreview={isPreview}
          />
        )}
      </main>
      <Footer
        doctor={snapshot.doctor}
        clinic={snapshot.clinic}
        socialLinks={snapshot.socialLinks}
        settings={settings}
      />
      <QuickContactDock
        clinic={snapshot.clinic}
        doctor={snapshot.doctor}
        showContact={v.showContact}
      />
    </div>
  );
}
