import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { AboutSection } from "@/components/home/AboutSection";
import { ProgramsSection } from "@/components/home/ProgramsSection";
import { TrainersSection } from "@/components/home/TrainersSection";
import { MembershipSection } from "@/components/home/MembershipSection";
import { ClassScheduleSection } from "@/components/home/ClassScheduleSection";
import { GallerySection } from "@/components/home/GallerySection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { ContactSection } from "@/components/home/ContactSection";
import { getCurrentUserProfile, getPublicSiteData } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [siteData, authInfo] = await Promise.all([
    getPublicSiteData(),
    getCurrentUserProfile(),
  ]);

  let bookedClassIds: string[] = [];
  if (authInfo?.userId && siteData.classes.length > 0 && isSupabaseConfigured()) {
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("class_bookings")
        .select("class_id")
        .eq("user_id", authInfo.userId)
        .eq("status", "confirmed")
        .in(
          "class_id",
          siteData.classes.map((c) => c.id)
        );
      bookedClassIds = (data ?? []).map((b) => b.class_id);
    } catch {
      bookedClassIds = [];
    }
  }

  const navUser = authInfo
    ? {
        fullName: authInfo.profile?.full_name || authInfo.email.split("@")[0] || "Member",
        role: authInfo.profile?.role ?? "member",
      }
    : null;

  return (
    <div className="min-h-screen bg-obsidian">
      <Navbar user={navUser} />

      <main>
        <HeroSection hero={siteData.settings.hero} />
        <AboutSection about={siteData.settings.about} />
        <ProgramsSection programs={siteData.programs} />
        <TrainersSection trainers={siteData.trainers} />
        <MembershipSection plans={siteData.plans} />
        <ClassScheduleSection
          initialClasses={siteData.classes}
          bookedClassIds={bookedClassIds}
          isLoggedIn={Boolean(authInfo)}
          dbConnected={siteData.connected}
        />
        <GallerySection items={siteData.gallery} />
        <TestimonialsSection testimonials={siteData.testimonials} />
        <ContactSection contact={siteData.settings.contact} />
      </main>

      <Footer contact={siteData.settings.contact} />
    </div>
  );
}
