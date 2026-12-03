import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { CheckCircle2, MapPin, Leaf, ShieldCheck, Camera, BadgeCheck, AlertCircle, Loader } from "lucide-react";
import { fetchFarmerProfile } from "../../lib/api/farmers";
import type { FarmerProfile } from "../../lib/types";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { PageTitle, SectionTitle } from "../../components/ui/Typography";

export function FarmerFarmPage() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<FarmerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchFarmerProfile();
        setProfile(data);
      } catch (err: any) {
        console.error("Failed to fetch farm profile:", err);
        setError(err.message || t("errors.fetchFailed") || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [t]);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageTitle>{t("farmerProfile.title")}</PageTitle>
        <Card className="p-8 text-center text-ink-soft">
          <Loader className="mx-auto h-6 w-6 animate-spin text-primary" />
          <p className="mt-4">{t("common.loading")}</p>
        </Card>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="space-y-6">
        <PageTitle>{t("farmerProfile.title")}</PageTitle>
        <Card className="p-8">
          <div className="flex items-start gap-4">
            <AlertCircle className="mt-1 h-5 w-5 flex-shrink-0 text-red-500" />
            <div>
              <p className="font-medium text-ink">{error || t("errors.profileNotFound")}</p>
              <Link to="/farmer/profile/edit">
                <Button size="sm" className="mt-4">
                  {t("farmerProfile.createProfile")}
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl">
      <div className="flex justify-between items-center">
        <PageTitle>{t("farmerProfile.title")}</PageTitle>
        <Link to="/farmer/profile/edit">
          <Button variant="ghost">{t("farmerProfile.edit")}</Button>
        </Link>
      </div>

      {/* Profile Header */}
      <Card className="p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
        <div className="relative group">
          <img 
            src={profile.avatar || "/images/avatar-placeholder.jpg"} 
            alt={profile.farmName}
            className="w-32 h-32 sm:w-40 sm:h-40 rounded-full object-cover shadow-sm border-4 border-canvas"
          />
          <Link to="/farmer/profile/edit" className="absolute inset-0 bg-ink/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
            <Camera size={24} />
          </Link>
        </div>
        
        <div className="flex-1 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <SectionTitle className="text-3xl">{profile.farmName}</SectionTitle>
            {profile.verificationStatus === "verified" && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-nature bg-nature/10 px-3 py-1 rounded-full">
                <CheckCircle2 size={16} />
                {t("farmerProfile.verifiedBadge")}
              </span>
            )}
          </div>
          <p className="flex items-center justify-center md:justify-start gap-1.5 text-muted">
            <MapPin size={18} /> {profile.location?.city || "Location not set"}, {profile.location?.state}
          </p>
          {profile.description && (
            <p className="flex items-center justify-center md:justify-start gap-1.5 text-muted">
              <Leaf size={18} /> {profile.description}
            </p>
          )}
        </div>
      </Card>

      {/* Farm Details */}
      <div className="grid sm:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <SectionTitle>{t("farmerProfile.description")}</SectionTitle>
          <p className="text-ink-soft leading-relaxed">
            {profile.bio || profile.description || t("farmerProfile.bioFallback")}
          </p>
          <div className="pt-4 border-t border-line/70 space-y-2">
            <p className="text-xs uppercase tracking-widest text-muted font-semibold">
              {t("farmerProfile.details")}
            </p>
            <div className="space-y-2">
              {profile.experienceYears !== undefined && (
                <p className="text-sm text-ink-soft">
                  <span className="font-medium text-ink">{profile.experienceYears}</span> years of experience
                </p>
              )}
              {profile.organicCertification && (
                <p className="text-sm text-ink-soft flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-nature" />
                  <span className="font-medium text-ink">Organic Certified</span>
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-nature mb-2">
            <ShieldCheck size={24} />
            <SectionTitle className="text-ink">{t("farmerProfile.certifications")}</SectionTitle>
          </div>
          {profile.certifications && profile.certifications.length > 0 ? (
            <ul className="space-y-3">
              {profile.certifications.map((cert, idx) => (
                <li key={idx} className="flex items-center gap-3 bg-canvas-soft p-3 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-nature/20 flex items-center justify-center text-nature">
                    <BadgeCheck size={18} />
                  </div>
                  <span className="font-medium text-ink">{cert}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted text-sm">{t("farmerProfile.noCertifications")}</p>
          )}
          <Link to="/farmer/profile/edit">
            <Button variant="ghost" className="w-full mt-4">{t("farmerProfile.addCertification")}</Button>
          </Link>
        </Card>
      </div>

      {/* Gallery */}
      {profile.gallery && profile.gallery.length > 0 && (
        <Card className="p-6">
          <SectionTitle>{t("farmerProfile.gallery")}</SectionTitle>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {profile.gallery.map((item, idx) => (
              <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-canvas">
                {item.type === "video" ? (
                  <video
                    src={item.mediaUrl || item.url}
                    className="w-full h-full object-cover"
                    controls
                  />
                ) : (
                  <img
                    src={item.mediaUrl || item.url}
                    alt={`Gallery ${idx}`}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
