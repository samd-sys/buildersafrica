
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  BriefcaseBusiness,
  Code,
  ExternalLink,
  Globe,
  Network,
  MapPin,
  FolderOpen,
  CalendarDays,
  Users,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

/* ==============================
   TYPES
============================== */

type Portfolio = {
  id: string;
  user_id: string;
  username: string;
  headline: string | null;
  introduction: string | null;
  is_public: boolean;
  show_projects: boolean;
  show_experience: boolean;
  show_contact_links: boolean;
};

type BuilderProfile = {
  full_name: string | null;
  professional_title: string | null;
  bio: string | null;
  skills: string[] | null;
  country: string | null;
  avatar_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  website_url: string | null;
};

type PortfolioProject = {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  role: string | null;
  contribution: string | null;
  tech_stack: string[] | null;
  project_url: string | null;
  repository_url: string | null;
  is_featured: boolean;
  project_type: "buildersafrica" | "external";

  // Cached BuildersAfrica project details
  project_category: string | null;
  project_stage: string | null;
  project_logo_url: string | null;
  project_location: string | null;
};

type PortfolioExperience = {
  id: string;
  job_title: string;
  company_name: string;
  employment_type: string | null;
  location: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
};

/* ==============================
   SKELETON LOADING
============================== */

function PublicPortfolioSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-8 p-4 py-10 sm:p-8">
      <div className="rounded-2xl border border-border bg-surface p-6 sm:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="h-24 w-24 rounded-2xl bg-surface-secondary" />
          <div className="flex-1 space-y-3">
            <div className="h-7 w-56 max-w-full rounded bg-surface-secondary" />
            <div className="h-4 w-40 rounded bg-surface-secondary" />
            <div className="h-4 w-64 max-w-full rounded bg-surface-secondary" />
          </div>
        </div>
        <div className="mt-8 space-y-3">
          <div className="h-4 w-full rounded bg-surface-secondary" />
          <div className="h-4 w-5/6 rounded bg-surface-secondary" />
          <div className="h-4 w-2/3 rounded bg-surface-secondary" />
        </div>
      </div>
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="rounded-2xl border border-border bg-surface p-6"
        >
          <div className="mb-6 h-6 w-48 rounded bg-surface-secondary" />
          <div className="space-y-3">
            <div className="h-5 w-40 rounded bg-surface-secondary" />
            <div className="h-4 w-full rounded bg-surface-secondary" />
            <div className="h-4 w-3/4 rounded bg-surface-secondary" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==============================
   DATE FORMATTER
============================== */

function formatDate(date: string | null) {
  if (!date) return "Not specified";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en", {
    month: "short",
    year: "numeric",
  });
}

/* ==============================
   MAIN PAGE
============================== */

export default function PublicPortfolioPage() {
  const params = useParams<{ username: string }>();
  const username = decodeURIComponent(params.username);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [profile, setProfile] = useState<BuilderProfile | null>(null);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [experiences, setExperiences] = useState<PortfolioExperience[]>([]);

  /* ==============================
     LOAD PUBLIC PORTFOLIO
  ============================== */

  useEffect(() => {
    let cancelled = false;
    async function loadPublicPortfolio() {
      setLoading(true);
      setNotFound(false);

      try {
        // Fetch public portfolio
        const { data: portfolioData, error: portfolioError } =
          await supabase
            .from("builder_portfolios")
            .select(
              "id, user_id, username, headline, introduction, is_public, show_projects, show_experience, show_contact_links"
            )
            .eq("username", username)
            .eq("is_public", true)
            .maybeSingle();

        if (cancelled) return;
        if (portfolioError || !portfolioData) {
          console.error("Portfolio loading error:", portfolioError);
          setNotFound(true);
          setLoading(false);
          return;
        }

        const currentPortfolio = portfolioData as Portfolio;
        setPortfolio(currentPortfolio);
        // Fetch safe public profile information
        const {
          data: profileData,
          error: profileError,
        } = await supabase
          .rpc("get_public_portfolio_profile", {
            p_user_id: currentPortfolio.user_id,
          })
          .maybeSingle();

        if (cancelled) return;
        if (profileError || !profileData) {
          console.error("Portfolio profile error:", profileError);
          setNotFound(true);
          setLoading(false);
          return;
        }

        // Fetch projects and experience according to visibility settings
        const [
          { data: projectData, error: projectError },
          { data: experienceData, error: experienceError },
        ] = await Promise.all([
          currentPortfolio.show_projects
            ? supabase
                .from("portfolio_projects")
                .select(                 `
                    id,
                    project_id,
                    title,
                    description,
                    role,
                    contribution,
                    tech_stack,
                    project_url,
                    repository_url,
                    is_featured,
                    project_type,
                    project_category,
                    project_stage,
                    project_logo_url,
                    project_location
                  `
                )
                .eq("user_id", currentPortfolio.user_id)
                .order("is_featured", { ascending: false })
                .order("created_at", { ascending: false })
                : Promise.resolve({ data: [], error: null }),
                currentPortfolio.show_experience
               ? supabase
                .from("portfolio_experience")
                .select(
                  "id, job_title, company_name, employment_type, location, description, start_date, end_date, is_current"
                )
                .eq("user_id", currentPortfolio.user_id)
                .order("start_date", { ascending: false })
            : Promise.resolve({ data: [], error: null }),
        ]);

        if (cancelled) return;
        if (projectError || experienceError) {
          console.error("Portfolio content error:", {
            projectError,
            experienceError,
          });
          setNotFound(true);
          setLoading(false);
          return;
        }

        setProfile(profileData as BuilderProfile);
        setProjects((projectData || []) as PortfolioProject[]);
        setExperiences((experienceData || []) as PortfolioExperience[]);

        setLoading(false);
      } catch (error) {
        console.error("Unexpected portfolio error:", error);
        if (!cancelled) {
          setNotFound(true);
          setLoading(false);
        }
      }
    }

    loadPublicPortfolio();

    return () => {
      cancelled = true;
    };
  }, [username]);

  /* ==============================
     LOADING
  ============================== */

  if (loading) {
    return <PublicPortfolioSkeleton />;
  }

  /* ==============================
     NOT FOUND
  ============================== */

  if (notFound || !portfolio || !profile) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-secondary">
            <BriefcaseBusiness className="h-8 w-8 text-muted" />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-foreground">
            Portfolio not found
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            This portfolio may not exist, or its owner has made it private.
          </p>
          <a
            href="/projects"
            className="mt-6 inline-flex items-center rounded-lg bg-[#00AFEF] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Explore Projects
          </a>
        </div>
      </div>
    );
  }

  /* ==============================
     PROFILE INFORMATION
  ============================== */

  const skills = profile.skills || [];
  const contactLinks = portfolio.show_contact_links
    ? [
        {
          label: "GitHub",
          url: profile.github_url,
          icon: Code,
        },
        {
          label: "LinkedIn",
          url: profile.linkedin_url,
          icon: Network,
        },
        {
          label: "Website",
          url: profile.website_url,
          icon: Globe,
        },
      ].filter((item) => item.url)
    : [];

  /* ==============================
     MAIN UI
  ============================== */

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">

        {/* PORTFOLIO HEADER */}

        <section className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="h-2 bg-[#00AFEF]" />
          <div className="p-6 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">

              {/* AVATAR */}

              <div className="shrink-0">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name || "Builder"}
                    className="h-24 w-24 rounded-2xl border border-border object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#00AFEF]/10 text-3xl font-bold text-[#00AFEF]">
                    {(profile.full_name || "B")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}
              </div>

              {/* BUILDER DETAILS */}
              <div className="min-w-0 flex-1">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#00AFEF]">
                  BUILDER PORTFOLIO
                </p>

                <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
                  {profile.full_name || "Builder"}
                </h1>
                <p className="mt-2 text-lg font-medium text-[#00AFEF]">
                  {portfolio.headline ||
                    profile.professional_title ||
                    "Builder"}
                </p>
                {profile.country && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                    <MapPin className="h-4 w-4" />
                    {profile.country}
                  </div>
                )}
                {/* CONTACT LINKS */}
                {contactLinks.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {contactLinks.map((link) => {
                      const Icon = link.icon;
                      return (
                        <a
                          key={link.label}
                          href={link.url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition hover:border-[#00AFEF] hover:text-[#00AFEF]"
                        >
                          <Icon className="h-4 w-4" />
                          {link.label}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* INTRODUCTION */}
            {(portfolio.introduction || profile.bio) && (
              <div className="mt-8 border-t border-border pt-7">
                <h2 className="mb-3 text-lg font-semibold text-foreground">
                  About Me
                </h2>
                <p className="whitespace-pre-wrap text-sm leading-7 text-muted sm:text-base">
                  {portfolio.introduction || profile.bio}
                </p>
              </div>
            )}
          </div>
        </section>
        {/* SKILLS */}
        {skills.length > 0 && (
          <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-[#00AFEF]/10 p-3">
                <Code className="h-5 w-5 text-[#00AFEF]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Skills & Technologies
                </h2>
                <p className="text-sm text-muted">
                  Areas of expertise and technologies I work with.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
        {/* PROJECTS */}
        {portfolio.show_projects && (
          <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="mb-7 flex items-center gap-3">
              <div className="rounded-lg bg-[#00AFEF]/10 p-3">
                <FolderOpen className="h-5 w-5 text-[#00AFEF]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Featured Projects
                </h2>
                <p className="text-sm text-muted">
                  Selected projects and work.
                </p>
              </div>
            </div>
            {projects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <FolderOpen className="mx-auto h-8 w-8 text-muted" />
                <p className="mt-3 text-sm text-muted">
                  No projects have been added yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {projects.map((project) => {
                  const isBuildersAfricaProject =
                    project.project_type === "buildersafrica";
                  const projectProfileUrl =
                    isBuildersAfricaProject && project.project_id
                      ? `/projects/${project.project_id}`
                      : null;
                  return (
                    <article
                      key={project.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-border bg-background transition hover:border-[#00AFEF]/50"
                    >
                      {/* PROJECT LOGO */}

                      {isBuildersAfricaProject && project.project_logo_url && (
                        <div className="flex h-44 items-center justify-center border-b border-border bg-surface p-5">
                          <img
                            src={project.project_logo_url}
                            alt={`${project.title} logo`}
                            className="max-h-full max-w-full rounded-xl object-contain"
                          />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-5">
                        {/* PROJECT HEADER */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {projectProfileUrl ? (
                              <Link
                                href={projectProfileUrl}
                                className="group inline-flex items-center gap-2 text-lg font-semibold text-foreground transition hover:text-[#00AFEF]"
                              >
                                {project.title}
                                <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 transition group-hover:opacity-100" />
                              </Link>
                            ) : (
                              <h3 className="text-lg font-semibold text-foreground">
                                {project.title}
                              </h3>
                            )}

                            {project.role && (
                              <p className="mt-1 text-sm text-[#00AFEF]">
                                {project.role}
                              </p>
                            )}
                          </div>
                          {project.is_featured && (
                            <span className="shrink-0 rounded-full bg-[#00AFEF]/10 px-2.5 py-1 text-xs font-medium text-[#00AFEF]">
                              Featured
                            </span>
                          )}
                        </div>

                        {/* PROJECT SOURCE */}

                        <div className="mt-3">
                          {isBuildersAfricaProject ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00AFEF]/30 bg-[#00AFEF]/10 px-2.5 py-1 text-xs font-medium text-[#00AFEF]">
                              <Users className="h-3.5 w-3.5" />
                              BuildersAfrica Project
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-muted">
                              <Globe className="h-3.5 w-3.5" />
                              External Project
                            </span>
                          )}
                        </div>

                        {/* BUILDERSAFRICA PROJECT DETAILS */}

                        {isBuildersAfricaProject && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {project.project_category && (
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-foreground">
                                <Layers className="h-3.5 w-3.5 text-[#00AFEF]" />
                                {project.project_category}
                              </span>
                            )}

                            {project.project_stage && (
                              <span className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-foreground">
                                {project.project_stage}
                              </span>
                            )}

                            {project.project_location && (
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-muted">
                                <MapPin className="h-3.5 w-3.5" />
                                {project.project_location}
                              </span>
                            )}
                          </div>
                        )}

                        {/* DESCRIPTION */}

                        {project.description && (
                          <p className="mt-4 text-sm leading-6 text-muted">
                            {project.description}
                          </p>
                        )}

                        {/* CONTRIBUTION */}

                        {project.contribution && (
                          <div className="mt-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                              My Contribution
                            </p>
                            <p className="mt-2 text-sm leading-6 text-foreground">
                              {project.contribution}
                            </p>
                          </div>
                        )}

                       {/* TECHNOLOGIES */}

                         {project.tech_stack &&
                         project.tech_stack.length > 0 && (
                        <div className="mt-5">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                      Tech Stack
                  </p>
                <div className="flex flex-wrap gap-2">
             {project.tech_stack.map((tech, index) => {
           const cleanTech = tech
              .replace(/^["']|["']$/g, "")
               .trim();

               if (!cleanTech) return null;

          return (
            <span
              key={`${cleanTech}-${index}`}
              className="rounded-md border border-[#00AFEF]/20 bg-[#00AFEF]/5 px-2.5 py-1 text-xs font-medium text-foreground transition hover:border-[#00AFEF]/50 hover:bg-[#00AFEF]/10"
            >
              {cleanTech}
            </span>
          );
        })}
      </div>
    </div>
  )}

                        {/* PROJECT LINKS */}

                        <div className="mt-auto mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
                          {project.project_url && (
                            <a
                              href={project.project_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm font-medium text-[#00AFEF] hover:underline"
                            >
                              <ExternalLink className="h-4 w-4" />
                              {isBuildersAfricaProject
                                ? "External Link"
                                : "View Project"}
                            </a>
                          )}
                          {project.repository_url && (
                            <a
                              href={project.repository_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm font-medium text-[#00AFEF] hover:underline"
                            >
                              <Code className="h-4 w-4" />
                              Repository
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* EXPERIENCE */}

        {portfolio.show_experience && (
          <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="mb-7 flex items-center gap-3">
              <div className="rounded-lg bg-[#00AFEF]/10 p-3">
                <BriefcaseBusiness className="h-5 w-5 text-[#00AFEF]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Professional Experience
                </h2>
                <p className="text-sm text-muted">
                  Work history and professional background.
                </p>
              </div>
            </div>
            {experiences.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <BriefcaseBusiness className="mx-auto h-8 w-8 text-muted" />
                <p className="mt-3 text-sm text-muted">
                  No professional experience has been added yet.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {experiences.map((item) => (
                  <div
                    key={item.id}
                    className="relative border-l-2 border-[#00AFEF]/30 pl-6 pb-2 last:pb-0"
                  >
                    <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-[#00AFEF] bg-surface" />
                    <h3 className="text-lg font-semibold text-foreground">
                      {item.job_title}
                    </h3>
                    <p className="mt-1 font-medium text-[#00AFEF]">
                      {item.company_name}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
                      {item.employment_type && (
                        <span>{item.employment_type}</span>
                      )}
                      {item.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {item.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />
                        {formatDate(item.start_date)} –{" "}
                        {item.is_current
                          ? "Present"
                          : formatDate(item.end_date)}
                      </span>
                    </div>

                    {item.description && (
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* FOOTER */}

        <footer className="border-t border-border py-7 text-center">
          <p className="text-sm text-muted">
            Built with{" "}
            <span className="font-semibold text-[#00AFEF]">
              BuildersAfrica
            </span>
          </p>
          <p className="mt-2 text-xs text-muted">
            Connecting Africa&apos;s builders, one collaboration at a time.
          </p>
        </footer>
      </div>
    </main>
  );
}