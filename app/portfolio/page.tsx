
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import {
  BriefcaseBusiness,
  ExternalLink,
  Globe,
  Plus,
  Save,
  Trash2,
  FolderOpen,
  Eye,
  EyeOff,
  Loader2,
  Code,
  Network,
} from "lucide-react";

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

type PortfolioProject = {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  role: string | null;
  contribution: string | null;
  tech_stack: string[];
  project_url: string | null;
  repository_url: string | null;
  project_type: string;
  is_featured: boolean;
};

type BuildersAfricaProject = {
  id: string;
  title: string;
  description: string;
  tech_stack: string;
  category: string | null;
  stage: string | null;
  logo_url: string | null;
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

function PortfolioSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-8 p-4 pb-16 sm:p-6 lg:p-8">
      <div className="space-y-3">
        <div className="h-3 w-32 rounded bg-surface-secondary" />
        <div className="h-8 w-56 rounded bg-surface-secondary" />
        <div className="h-4 w-80 max-w-full rounded bg-surface-secondary" />
      </div>
      <div className="rounded-xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-11 w-11 rounded-lg bg-surface-secondary" />
          <div className="space-y-2">
            <div className="h-5 w-44 rounded bg-surface-secondary" />
            <div className="h-3 w-64 max-w-full rounded bg-surface-secondary" />
          </div>
        </div>
        <div className="space-y-5">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="space-y-2">
              <div className="h-4 w-28 rounded bg-surface-secondary" />
              <div className="h-11 w-full rounded-lg bg-surface-secondary" />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-6 h-5 w-48 rounded bg-surface-secondary" />
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="flex items-center justify-between border-b border-border py-5 last:border-0"
          >
            <div className="space-y-2">
              <div className="h-4 w-36 rounded bg-surface-secondary" />
              <div className="h-3 w-52 max-w-full rounded bg-surface-secondary" />
            </div>
            <div className="h-6 w-11 rounded-full bg-surface-secondary" />
          </div>
        ))}
      </div>

      {[1, 2].map((section) => (
        <div
          key={section}
          className="rounded-xl border border-border bg-surface p-5 sm:p-7"
        >
          <div className="mb-6 h-5 w-48 rounded bg-surface-secondary" />
          {[1, 2].map((item) => (
            <div
              key={item}
              className="mb-3 space-y-3 rounded-lg border border-border p-4"
            >
              <div className="h-5 w-40 rounded bg-surface-secondary" />
              <div className="h-3 w-full rounded bg-surface-secondary" />
              <div className="h-3 w-2/3 rounded bg-surface-secondary" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ==============================
   MAIN PORTFOLIO PAGE
============================== */

export default function PortfolioPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState("");
  const [usernameDraft, setUsernameDraft] = useState("");
  const [usernameSaving, setUsernameSaving] = useState(false);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [availableProjects, setAvailableProjects] = useState<
    BuildersAfricaProject[]
  >([]);
  const [experiences, setExperiences] = useState<PortfolioExperience[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [buildersAfricaRole, setBuildersAfricaRole] = useState("");
  const [buildersAfricaContribution, setBuildersAfricaContribution] =
    useState("");
  const [addingBuildersAfricaProject, setAddingBuildersAfricaProject] =
    useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    professional_title: "",
    bio: "",
    skills: "",
    github_url: "",
    linkedin_url: "",
    website_url: "",
  });

  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    role: "",
    contribution: "",
    tech_stack: "",
    project_url: "",
    repository_url: "",
    is_featured: false,
  });

  const [experienceForm, setExperienceForm] = useState({
    job_title: "",
    company_name: "",
    employment_type: "Full-time",
    location: "",
    description: "",
    start_date: "",
    end_date: "",
    is_current: false,
  });

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showExperienceForm, setShowExperienceForm] = useState(false);
  const [message, setMessage] = useState("");

  /* ==============================
     THEME-AWARE STYLES
  ============================== */

  const inputClass =
    "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-[#00AFEF]";

  const labelClass = "mb-2 block text-sm font-medium text-foreground";
  const sectionClass =
    "rounded-xl border border-border bg-surface p-5 sm:p-7";

  /* ==============================
     LOAD PORTFOLIO
  ============================== */

  useEffect(() => {
    loadPortfolio();
  }, []);

  async function loadPortfolio() {
    setLoading(true);
    setMessage("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Please log in to manage your portfolio.");
      setLoading(false);
      return;
    }

    setUserId(user.id);

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select(
        "full_name, professional_title, bio, skills, github_url, linkedin_url, website_url"
      )
      .eq("user_id", user.id)
      .maybeSingle();
    if (profileError) {
      setMessage(profileError.message);
      setLoading(false);
      return;
    }

    setProfile({
      full_name: profileData?.full_name || "",
      professional_title: profileData?.professional_title || "",
      bio: profileData?.bio || "",
      skills: Array.isArray(profileData?.skills)
        ? profileData.skills.join(", ")
        : "",
      github_url: profileData?.github_url || "",
      linkedin_url: profileData?.linkedin_url || "",
      website_url: profileData?.website_url || "",
    });

    let { data: portfolioData, error: portfolioError } = await supabase
      .from("builder_portfolios")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (portfolioError) {
      setMessage(portfolioError.message);
      setLoading(false);
      return;
    }

    if (!portfolioData) {
      const baseUsername =
        (
          profileData?.full_name ||
          user.email?.split("@")[0] ||
          "builder"
        )
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "builder";

      const newPortfolio = {
        user_id: user.id,
        username: `${baseUsername}-${user.id.slice(0, 6)}`,
        headline: profileData?.professional_title || "",
        introduction: profileData?.bio || "",
      };

      const { data: createdPortfolio, error: createError } = await supabase
        .from("builder_portfolios")
        .insert(newPortfolio)
        .select("*")
        .single();

      if (createError) {
        setMessage(createError.message);
        setLoading(false);
        return;
      }

      portfolioData = createdPortfolio;
    }

    setPortfolio(portfolioData as Portfolio);
    setUsernameDraft(portfolioData.username);
    const [
      { data: projectData, error: projectError },
      { data: experienceData, error: experienceError },
    ] = await Promise.all([
      supabase
        .from("portfolio_projects")
        .select("*")
        .eq("user_id", user.id)
        .order("display_order", { ascending: true }),

      supabase
        .from("portfolio_experience")
        .select("*")
        .eq("user_id", user.id)
        .order("start_date", { ascending: false }),
    ]);

    if (projectError || experienceError) {
      setMessage(
        projectError?.message ||
          experienceError?.message ||
          "Could not load portfolio sections."
      );
    }

    const loadedProjects = (projectData || []) as PortfolioProject[];
    setProjects(loadedProjects);
    setExperiences((experienceData || []) as PortfolioExperience[]);
    await loadAvailableProjects(user.id, loadedProjects);

    setLoading(false);
  }

  /* ==============================
     LOAD BUILDERSAFRICA PROJECTS
  ============================== */

  async function loadAvailableProjects(
    currentUserId: string,
    currentPortfolioProjects: PortfolioProject[]
  ) {
    // Load projects founded by the current user.
    const { data: foundedProjects, error: founderError } = await supabase
      .from("projects")
      .select(
        "id, title, description, tech_stack, category, stage, logo_url"
      )
      .eq("user_id", currentUserId)
      .eq("visibility", "public")
      .eq("moderation_status", "active");

    if (founderError) {
      setMessage(founderError.message);
      return;
    }

    // Load active team memberships.
    const { data: memberships, error: membershipError } = await supabase
      .from("team_members")
      .select("project_id")
      .eq("user_id", currentUserId)
      .eq("status", "active");
    if (membershipError) {
      setMessage(membershipError.message);
      return;
    }

    const memberProjectIds = [
      ...new Set((memberships || []).map((item) => item.project_id)),
    ];

    let memberProjects: BuildersAfricaProject[] = [];
    if (memberProjectIds.length > 0) {
      const { data, error } = await supabase
        .from("projects")
        .select(
          "id, title, description, tech_stack, category, stage, logo_url"
        )
        .in("id", memberProjectIds)
        .eq("visibility", "public")
        .eq("moderation_status", "active");
      if (error) {
        setMessage(error.message);
        return;
      }
      memberProjects = (data || []) as BuildersAfricaProject[];
    }
    // Combine founder and team projects without duplicates.
    const combinedProjects = [
      ...new Map(
        [
          ...((foundedProjects || []) as BuildersAfricaProject[]),
          ...memberProjects,
        ].map((project) => [project.id, project])
      ).values(),
    ];

    // Exclude projects already linked to this portfolio.
    const linkedProjectIds = new Set(
      currentPortfolioProjects
        .filter((project) => project.project_type === "buildersafrica")
        .map((project) => project.project_id)
    );
    setAvailableProjects(
      combinedProjects.filter(
        (project) => !linkedProjectIds.has(project.id)
      )
    );
  }

  /* ==============================
     SAVE PROFILE
  ============================== */

  async function savePortfolio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!portfolio || !userId) return;
    setSaving(true);
    setMessage("");
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        professional_title: profile.professional_title,
        bio: profile.bio,
        skills: profile.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
        github_url: profile.github_url || null,
        linkedin_url: profile.linkedin_url || null,
        website_url: profile.website_url || null,
      })
      .eq("user_id", userId);

    if (profileError) {
      setMessage(profileError.message);
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("builder_portfolios")
      .update({
        headline: profile.professional_title,
        introduction: profile.bio,
      })
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) {
      setMessage(error.message);
    } else {
      setPortfolio(data as Portfolio);
      setMessage("Your portfolio profile has been saved.");
    }
    setSaving(false);
  }

  /* ==============================
     UPDATE PORTFOLIO USERNAME
  ============================== */

  async function updateUsername(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!portfolio || !userId) return;

    const newUsername = usernameDraft.trim().toLowerCase();

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(newUsername) ||
        newUsername.length < 3 ||
        newUsername.length > 30) {
      setMessage(
        "Username must be 3–30 characters. Use lowercase letters, numbers, and single hyphens between words."
      );
      return;
    }

    setUsernameSaving(true);
    setMessage("");

    const { data, error } = await supabase
      .from("builder_portfolios")
      .update({ username: newUsername })
      .eq("user_id", userId)
      .select("*")
      .single();

    if (error) {
      setMessage(
        error.code === "23505"
          ? "That username is already taken. Please choose another."
          : error.message
      );
    } else {
      setPortfolio(data as Portfolio);
      setUsernameDraft(data.username);
      setMessage("Your portfolio username has been updated.");
    }

    setUsernameSaving(false);
  }

  /* ==============================
     UPDATE VISIBILITY
  ============================== */

  async function updateVisibility(
    field:
      | "is_public"
      | "show_projects"
      | "show_experience"
      | "show_contact_links",
    value: boolean
  ) {
    if (!portfolio) return;

    const { error } = await supabase
      .from("builder_portfolios")
      .update({ [field]: value })
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setPortfolio({ ...portfolio, [field]: value });
  }

  /* ==============================
     ADD EXTERNAL PROJECT
  ============================== */

  async function addProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!userId || !projectForm.title.trim()) return;

    setSaving(true);
    setMessage("");

    const { data, error } = await supabase
      .from("portfolio_projects")
      .insert({
        user_id: userId,
        title: projectForm.title.trim(),
        description: projectForm.description || null,
        role: projectForm.role || null,
        contribution: projectForm.contribution || null,
        tech_stack: projectForm.tech_stack
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        project_url: projectForm.project_url || null,
        repository_url: projectForm.repository_url || null,
        project_type: "external",
        project_id: null,
        is_featured: projectForm.is_featured,
        display_order: projects.length,
      })
      .select("*")
      .single();

    if (error) {
      setMessage(error.message);
    } else {
      setProjects((current) => [
        ...current,
        data as PortfolioProject,
      ]);

      setProjectForm({
        title: "",
        description: "",
        role: "",
        contribution: "",
        tech_stack: "",
        project_url: "",
        repository_url: "",
        is_featured: false,
      });

      setShowProjectForm(false);
      setMessage("Project added successfully.");
    }

    setSaving(false);
  }

  /* ==============================
     ADD BUILDERSAFRICA PROJECT
  ============================== */

  async function addBuildersAfricaProject(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!userId || !selectedProjectId) {
      setMessage("Please select a BuildersAfrica project.");
      return;
    }

    const selectedProject = availableProjects.find(
      (project) => project.id === selectedProjectId
    );

    if (!selectedProject) {
      setMessage("The selected project could not be found.");
      return;
    }

    setAddingBuildersAfricaProject(true);
    setMessage("");

    // Convert the projects.tech_stack text column into a text array.
    const technologies = selectedProject.tech_stack
      .split(/[,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    const { data, error } = await supabase
      .from("portfolio_projects")
      .insert({
        user_id: userId,
        project_id: selectedProject.id,
        title: selectedProject.title,
        description: selectedProject.description || null,
        role: buildersAfricaRole.trim() || null,
        contribution: buildersAfricaContribution.trim() || null,
        tech_stack: technologies,
        project_type: "buildersafrica",
        is_featured: false,
        display_order: projects.length,
      })
      .select("*")
      .single();

    if (error) {
      setMessage(
        error.code === "23505"
          ? "This project is already in your portfolio."
          : error.message
      );
    } else {
      setProjects((current) => [
        ...current,
        data as PortfolioProject,
      ]);

      setAvailableProjects((current) =>
        current.filter((project) => project.id !== selectedProject.id)
      );

      setSelectedProjectId("");
      setBuildersAfricaRole("");
      setBuildersAfricaContribution("");

      setMessage("BuildersAfrica project added to your portfolio.");
    }

    setAddingBuildersAfricaProject(false);
  }

  /* ==============================
     DELETE PROJECT
  ============================== */

  async function deleteProject(id: string) {
    if (!window.confirm("Are you sure you want to remove this project?")) {
      return;
    }

    const { error } = await supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setProjects((current) =>
      current.filter((project) => project.id !== id)
    );

    setMessage("Project removed.");

    // Refresh eligible projects so a removed BuildersAfrica project
    // becomes available for selection again.
    await loadAvailableProjects(
      userId,
      projects.filter((project) => project.id !== id)
    );
  }

  /* ==============================
     ADD EXPERIENCE
  ============================== */

  async function addExperience(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !userId ||
      !experienceForm.job_title.trim() ||
      !experienceForm.company_name.trim()
    ) {
      return;
    }

    setSaving(true);
    setMessage("");

    const { data, error } = await supabase
      .from("portfolio_experience")
      .insert({
        user_id: userId,
        job_title: experienceForm.job_title.trim(),
        company_name: experienceForm.company_name.trim(),
        employment_type: experienceForm.employment_type || null,
        location: experienceForm.location || null,
        description: experienceForm.description || null,
        start_date: experienceForm.start_date || null,
        end_date: experienceForm.is_current
          ? null
          : experienceForm.end_date || null,
        is_current: experienceForm.is_current,
      })
      .select("*")
      .single();

    if (error) {
      setMessage(error.message);
    } else {
      setExperiences((current) => [
        data as PortfolioExperience,
        ...current,
      ]);

      setExperienceForm({
        job_title: "",
        company_name: "",
        employment_type: "Full-time",
        location: "",
        description: "",
        start_date: "",
        end_date: "",
        is_current: false,
      });

      setShowExperienceForm(false);
      setMessage("Experience added successfully.");
    }

    setSaving(false);
  }

  /* ==============================
     DELETE EXPERIENCE
  ============================== */

  async function deleteExperience(id: string) {
    if (
      !window.confirm("Are you sure you want to remove this experience?")
    ) {
      return;
    }

    const { error } = await supabase
      .from("portfolio_experience")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setExperiences((current) =>
      current.filter((item) => item.id !== id)
    );

    setMessage("Experience removed.");
  }

  /* ==============================
     LOADING STATE
  ============================== */

  if (loading) {
    return <PortfolioSkeleton />;
  }

  /* ==============================
     ERROR STATE
  ============================== */

  if (!portfolio) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-border bg-surface p-6">
          <p className="text-sm text-red-500">
            {message || "Unable to load your portfolio."}
          </p>

          <button
            onClick={loadPortfolio}
            className="mt-4 rounded-lg bg-[#00AFEF] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  /* ==============================
     MAIN UI
  ============================== */

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 pb-16 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-[#00AFEF]">
            BUILDER PROFILE
          </p>

          <h1 className="text-3xl font-bold text-foreground">
            My Portfolio
          </h1>

          <p className="mt-2 text-sm text-muted">
            Showcase your skills, projects and professional experience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`/portfolio/${portfolio.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-[#00AFEF]/40 px-4 py-3 text-sm font-semibold text-[#00AFEF] transition hover:bg-[#00AFEF]/10"
          >
            <ExternalLink className="h-4 w-4" />
            Preview Portfolio
          </a>

          <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3">
            {portfolio.is_public ? (
              <Eye className="h-4 w-4 text-green-500" />
            ) : (
              <EyeOff className="h-4 w-4 text-muted" />
            )}

            <span className="text-sm text-foreground">
              {portfolio.is_public
                ? "Public portfolio"
                : "Private portfolio"}
            </span>
          </div>
        </div>
      </div>

      {/* FEEDBACK MESSAGE */}

      {message && (
        <div className="rounded-lg border border-[#00AFEF]/20 bg-[#00AFEF]/10 px-4 py-3 text-sm text-foreground">
          {message}
        </div>
      )}

      {/* PROFESSIONAL INFORMATION */}

      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-[#00AFEF]/10 p-3">
            <BriefcaseBusiness className="h-5 w-5 text-[#00AFEF]" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Professional Information
            </h2>

            <p className="text-sm text-muted">
              Introduce yourself to other builders and potential collaborators.
            </p>
          </div>
        </div>

        <form onSubmit={savePortfolio} className="space-y-5">
          <div>
            <label className={labelClass}>Full name</label>

            <input
              className={inputClass}
              value={profile.full_name}
              onChange={(e) =>
                setProfile({ ...profile, full_name: e.target.value })
              }
              placeholder="Your full name"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Professional title</label>

            <input
              className={inputClass}
              value={profile.professional_title}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  professional_title: e.target.value,
                })
              }
              placeholder="e.g. Full Stack Developer"
            />
          </div>

          <div>
            <label className={labelClass}>Introduction</label>

            <textarea
              className={inputClass}
              rows={5}
              value={profile.bio}
              onChange={(e) =>
                setProfile({ ...profile, bio: e.target.value })
              }
              placeholder="Tell people about your background, interests and what you build..."
            />
          </div>

          <div>
            <label className={labelClass}>
              Skills and technologies
            </label>

            <input
              className={inputClass}
              value={profile.skills}
              onChange={(e) =>
                setProfile({ ...profile, skills: e.target.value })
              }
              placeholder="React, Next.js, TypeScript, Supabase"
            />

            <p className="mt-2 text-xs text-muted">
              Separate each skill with a comma.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                <Code className="mr-2 inline h-4 w-4" />
                GitHub URL
              </label>

              <input
                className={inputClass}
                type="url"
                value={profile.github_url}
                onChange={(e) =>
                  setProfile({ ...profile, github_url: e.target.value })
                }
                placeholder="https://github.com/username"
              />
            </div>

            <div>
              <label className={labelClass}>
                <Network className="mr-2 inline h-4 w-4" />
                LinkedIn URL
              </label>

              <input
                className={inputClass}
                type="url"
                value={profile.linkedin_url}
                onChange={(e) =>
                  setProfile({ ...profile, linkedin_url: e.target.value })
                }
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                <Globe className="mr-2 inline h-4 w-4" />
                Personal website
              </label>

              <input
                className={inputClass}
                type="url"
                value={profile.website_url}
                onChange={(e) =>
                  setProfile({ ...profile, website_url: e.target.value })
                }
                placeholder="https://yourwebsite.com"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-5">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-[#00AFEF] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </div>
        </form>
      </section>

      {/* PORTFOLIO VISIBILITY */}

      <section className={sectionClass}>
        <h2 className="text-lg font-semibold text-foreground">
          Portfolio Visibility
        </h2>

        <p className="mt-1 text-sm text-muted">
          Choose what visitors can see on your portfolio.
        </p>

        <div className="mt-6 space-y-5">
          {(
            [
              {
                field: "is_public",
                title: "Public portfolio",
                description: "Allow other people to view your portfolio.",
              },
              {
                field: "show_projects",
                title: "Featured projects",
                description: "Display your selected projects.",
              },
              {
                field: "show_experience",
                title: "Professional experience",
                description: "Display your work experience.",
              },
              {
                field: "show_contact_links",
                title: "Professional links",
                description: "Display your GitHub, LinkedIn and website links.",
              },
            ] as const
          ).map((item) => (
            <div
              key={item.field}
              className="flex items-center justify-between gap-4 border-b border-border pb-4 last:border-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {item.title}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={portfolio[item.field]}
                onClick={() =>
                  updateVisibility(item.field, !portfolio[item.field])
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  portfolio[item.field]
                    ? "bg-[#00AFEF]"
                    : "bg-surface-secondary"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    portfolio[item.field] ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PROJECTS */}

      <section className={sectionClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#00AFEF]/10 p-3">
              <FolderOpen className="h-5 w-5 text-[#00AFEF]" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Featured Projects
              </h2>

              <p className="text-sm text-muted">
                Projects you want to showcase.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowProjectForm(!showProjectForm)}
            className="flex items-center gap-2 rounded-lg border border-[#00AFEF]/30 px-4 py-2.5 text-sm font-medium text-[#00AFEF] transition hover:bg-[#00AFEF]/10"
          >
            <Plus className="h-4 w-4" />
            Add External Project
          </button>
        </div>

        {/* BUILDERSAFRICA PROJECT SELECTOR */}

        <div className="mt-6 rounded-lg border border-[#00AFEF]/20 bg-[#00AFEF]/5 p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-foreground">
              Add a BuildersAfrica project
            </h3>

            <p className="mt-1 text-sm text-muted">
              Showcase projects you founded or actively contribute to on BuildersAfrica.
            </p>
          </div>

          {availableProjects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-background p-5 text-center">
              <FolderOpen className="mx-auto h-7 w-7 text-muted" />

              <p className="mt-2 text-sm font-medium text-foreground">
                No available projects
              </p>

              <p className="mt-1 text-xs text-muted">
                Eligible public projects will appear here when you are their
                founder or an active team member.
              </p>
            </div>
          ) : (
            <form
              onSubmit={addBuildersAfricaProject}
              className="space-y-4"
            >
              <div>
                <label className={labelClass}>
                  Select project *
                </label>

                <select
                  className={inputClass}
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  required
                >
                  <option value="">Choose a project</option>

                  {availableProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.title}
                      {project.category ? ` — ${project.category}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              {selectedProjectId && (
                <>
                  {(() => {
                    const selected = availableProjects.find(
                      (project) => project.id === selectedProjectId
                    );

                    if (!selected) return null;

                    return (
                      <div className="rounded-lg border border-border bg-background p-4">
                        <h4 className="font-semibold text-foreground">
                          {selected.title}
                        </h4>

                        <p className="mt-2 text-sm text-muted">
                          {selected.description}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {selected.category && (
                            <span className="rounded-md bg-surface-secondary px-2 py-1 text-xs text-foreground">
                              {selected.category}
                            </span>
                          )}

                          {selected.stage && (
                            <span className="rounded-md bg-surface-secondary px-2 py-1 text-xs text-foreground">
                              {selected.stage}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  <div>
                    <label className={labelClass}>Your role</label>

                    <input
                      className={inputClass}
                      value={buildersAfricaRole}
                      onChange={(e) =>
                        setBuildersAfricaRole(e.target.value)
                      }
                      placeholder="e.g. Full Stack Developer, Project Founder"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Your contribution
                    </label>

                    <textarea
                      className={inputClass}
                      rows={3}
                      value={buildersAfricaContribution}
                      onChange={(e) =>
                        setBuildersAfricaContribution(e.target.value)
                      }
                      placeholder="Describe what you personally contributed to this project."
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={addingBuildersAfricaProject}
                      className="flex items-center gap-2 rounded-lg bg-[#00AFEF] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {addingBuildersAfricaProject ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                      Add to Portfolio
                    </button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>

        {/* ADD EXTERNAL PROJECT FORM */}

        {showProjectForm && (
          <form
            onSubmit={addProject}
            className="mt-6 space-y-4 rounded-lg border border-border bg-background p-5"
          >
            <h3 className="font-semibold text-foreground">
              Add an external project
            </h3>

            <div>
              <label className={labelClass}>Project name *</label>

              <input
                className={inputClass}
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, title: e.target.value })
                }
                placeholder="Project name"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Description</label>

              <textarea
                className={inputClass}
                rows={3}
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    description: e.target.value,
                  })
                }
                placeholder="What does this project do?"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Your role</label>

                <input
                  className={inputClass}
                  value={projectForm.role}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, role: e.target.value })
                  }
                  placeholder="e.g. Frontend Developer"
                />
              </div>

              <div>
                <label className={labelClass}>Technologies</label>

                <input
                  className={inputClass}
                  value={projectForm.tech_stack}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      tech_stack: e.target.value,
                    })
                  }
                  placeholder="React, Node.js, PostgreSQL"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Your contribution</label>

              <textarea
                className={inputClass}
                rows={3}
                value={projectForm.contribution}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    contribution: e.target.value,
                  })
                }
                placeholder="Describe what you personally contributed."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Project URL</label>

                <input
                  className={inputClass}
                  type="url"
                  value={projectForm.project_url}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      project_url: e.target.value,
                    })
                  }
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className={labelClass}>Repository URL</label>

                <input
                  className={inputClass}
                  type="url"
                  value={projectForm.repository_url}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      repository_url: e.target.value,
                    })
                  }
                  placeholder="https://github.com/username/project"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={projectForm.is_featured}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    is_featured: e.target.checked,
                  })
                }
                className="accent-[#00AFEF]"
              />
              Mark as a featured project
            </label>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowProjectForm(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground transition hover:bg-surface-secondary"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#00AFEF] px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Adding..." : "Add Project"}
              </button>
            </div>
          </form>
        )}

        {/* PROJECT LIST */}

        <div className="mt-6 space-y-3">
          {projects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <FolderOpen className="mx-auto h-8 w-8 text-muted" />

              <p className="mt-3 text-sm font-medium text-foreground">
                No projects added yet
              </p>

              <p className="mt-1 text-xs text-muted">
                Add projects to showcase your work and contributions.
              </p>
            </div>
          ) : (
            projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-start"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-foreground">
                      {project.title}
                    </h3>

                    {project.project_type === "buildersafrica" && (
                      <span className="rounded-full bg-[#00AFEF]/10 px-2 py-1 text-xs text-[#00AFEF]">
                        BuildersAfrica
                      </span>
                    )}

                    {project.is_featured && (
                      <span className="rounded-full bg-[#00AFEF]/10 px-2 py-1 text-xs text-[#00AFEF]">
                        Featured
                      </span>
                    )}
                  </div>

                  {project.description && (
                    <p className="mt-2 text-sm text-muted">
                      {project.description}
                    </p>
                  )}

                  {project.role && (
                    <p className="mt-2 text-xs text-muted">
                      Role: {project.role}
                    </p>
                  )}

                  {project.contribution && (
                    <p className="mt-2 text-sm text-muted">
                      {project.contribution}
                    </p>
                  )}

                  {project.tech_stack?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {project.tech_stack.map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="rounded-md bg-surface-secondary px-2 py-1 text-xs text-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {project.project_url && (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open project"
                      className="rounded-lg border border-border p-2 text-muted transition hover:text-[#00AFEF]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}

                  {project.repository_url && (
                    <a
                      href={project.repository_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open repository"
                      className="rounded-lg border border-border p-2 text-muted transition hover:text-[#00AFEF]"
                    >
                      <Code className="h-4 w-4" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteProject(project.id)}
                    aria-label="Delete project"
                    className="rounded-lg border border-border p-2 text-muted transition hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* PROFESSIONAL EXPERIENCE */}

      <section className={sectionClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#00AFEF]/10 p-3">
              <BriefcaseBusiness className="h-5 w-5 text-[#00AFEF]" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Professional Experience
              </h2>

              <p className="text-sm text-muted">
                Add your employment and professional background.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowExperienceForm(!showExperienceForm)}
            className="flex items-center gap-2 rounded-lg border border-[#00AFEF]/30 px-4 py-2.5 text-sm font-medium text-[#00AFEF] transition hover:bg-[#00AFEF]/10"
          >
            <Plus className="h-4 w-4" />
            Add Experience
          </button>
        </div>

        {/* ADD EXPERIENCE FORM */}

        {showExperienceForm && (
          <form
            onSubmit={addExperience}
            className="mt-6 space-y-4 rounded-lg border border-border bg-background p-5"
          >
            <h3 className="font-semibold text-foreground">
              Add experience
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Job title *</label>

                <input
                  className={inputClass}
                  value={experienceForm.job_title}
                  onChange={(e) =>
                    setExperienceForm({
                      ...experienceForm,
                      job_title: e.target.value,
                    })
                  }
                  placeholder="e.g. Software Developer"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Company or organization *
                </label>

                <input
                  className={inputClass}
                  value={experienceForm.company_name}
                  onChange={(e) =>
                    setExperienceForm({
                      ...experienceForm,
                      company_name: e.target.value,
                    })
                  }
                  placeholder="Company name"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Employment type</label>

                <select
                  className={inputClass}
                  value={experienceForm.employment_type}
                  onChange={(e) =>
                    setExperienceForm({
                      ...experienceForm,
                      employment_type: e.target.value,
                    })
                  }
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Freelance</option>
                  <option>Internship</option>
                  <option>Volunteer</option>
                  <option>Self-employed</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Location</label>

                <input
                  className={inputClass}
                  value={experienceForm.location}
                  onChange={(e) =>
                    setExperienceForm({
                      ...experienceForm,
                      location: e.target.value,
                    })
                  }
                  placeholder="e.g. Nairobi, Kenya / Remote"
                />
              </div>

              <div>
                <label className={labelClass}>Start date</label>

                <input
                  type="date"
                  className={inputClass}
                  value={experienceForm.start_date}
                  onChange={(e) =>
                    setExperienceForm({
                      ...experienceForm,
                      start_date: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className={labelClass}>End date</label>

                <input
                  type="date"
                  className={`${inputClass} disabled:opacity-40`}
                  value={experienceForm.end_date}
                  disabled={experienceForm.is_current}
                  onChange={(e) =>
                    setExperienceForm({
                      ...experienceForm,
                      end_date: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={experienceForm.is_current}
                onChange={(e) =>
                  setExperienceForm({
                    ...experienceForm,
                    is_current: e.target.checked,
                    end_date: "",
                  })
                }
                className="accent-[#00AFEF]"
              />
              I currently work here
            </label>

            <div>
              <label className={labelClass}>Description</label>

              <textarea
                className={inputClass}
                rows={3}
                value={experienceForm.description}
                onChange={(e) =>
                  setExperienceForm({
                    ...experienceForm,
                    description: e.target.value,
                  })
                }
                placeholder="Describe your responsibilities and achievements."
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowExperienceForm(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground transition hover:bg-surface-secondary"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#00AFEF] px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Adding..." : "Add Experience"}
              </button>
            </div>
          </form>
        )}

        {/* EXPERIENCE LIST */}

        <div className="mt-6 space-y-3">
          {experiences.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <BriefcaseBusiness className="mx-auto h-8 w-8 text-muted" />

              <p className="mt-3 text-sm font-medium text-foreground">
                No experience added yet
              </p>

              <p className="mt-1 text-xs text-muted">
                Add your professional experience to strengthen your portfolio.
              </p>
            </div>
          ) : (
            experiences.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-start"
              >
                <div>
                  <h3 className="font-semibold text-foreground">
                    {item.job_title}
                  </h3>

                  <p className="mt-1 text-sm text-[#00AFEF]">
                    {item.company_name}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {[item.employment_type, item.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {item.start_date || "Start date not specified"} –{" "}
                    {item.is_current
                      ? "Present"
                      : item.end_date || "End date not specified"}
                  </p>

                  {item.description && (
                    <p className="mt-3 whitespace-pre-wrap text-sm text-muted">
                      {item.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteExperience(item.id)}
                  aria-label="Delete experience"
                  className="self-start rounded-lg border border-border p-2 text-muted transition hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* PORTFOLIO USERNAME */}

      <section className={sectionClass}>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-foreground">
            Portfolio Username
          </h2>

          <p className="mt-1 text-sm text-muted">
            Customize the URL people use to access your public portfolio.
          </p>
        </div>

        <form onSubmit={updateUsername} className="space-y-4">
          <div>
            <label className={labelClass}>Username</label>

            <input
              className={inputClass}
              value={usernameDraft}
              onChange={(e) => setUsernameDraft(e.target.value)}
              placeholder="your-username"
              minLength={3}
              maxLength={30}
              pattern="[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*"
              required
            />

            <p className="mt-2 break-all text-xs text-muted">
              Your portfolio URL:{" "}
              <span className="font-medium text-[#00AFEF]">
                /portfolio/{usernameDraft.trim().toLowerCase()}
              </span>
            </p>

            <p className="mt-2 text-xs text-muted">
              Use 3–30 characters. Letters and numbers are allowed, with
              single hyphens between words.
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                usernameSaving ||
                !usernameDraft.trim() ||
                usernameDraft.trim().toLowerCase() === portfolio.username
              }
              className="flex items-center gap-2 rounded-lg bg-[#00AFEF] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {usernameSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Update Username
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
