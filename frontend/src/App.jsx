
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Activity, ArrowUpRight, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, CircleHelp,
  LayoutDashboard, LogOut, Menu, Plus, Search,
  Settings, SlidersHorizontal, Sparkles, Trash2, TrendingUp,
  UserRound, X, Pencil, MapPin, ExternalLink, Target
} from "lucide-react";
import "./App.css";

const API = "http://localhost:5000/api";

const emptyJob = {
  company: "",
  position: "",
  location: "",
  jobType: "Internship",
  status: "Applied",
  applicationDate: new Date().toISOString().slice(0, 10),
  jobUrl: "",
  notes: "",
};

const statusColors = {
  Applied: "blue",
  Interview: "purple",
  Assessment: "orange",
  Selected: "green",
  Rejected: "red",
};

const emptyStats = {
  total: 0,
  applied: 0,
  interview: 0,
  assessment: 0,
  selected: 0,
  rejected: 0,
};

function App() {
  const [token, setToken] = useState(() =>
    localStorage.getItem("careertrack_token")
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("careertrack_user")) || null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(emptyStats);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [jobForm, setJobForm] = useState(emptyJob);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const api = useMemo(
    () =>
      axios.create({
        baseURL: API,
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }),
    [token]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("careertrack_token");
    localStorage.removeItem("careertrack_user");
    setToken(null);
    setUser(null);
    setJobs([]);
    setStats(emptyStats);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const [jobsResponse, statsResponse] = await Promise.all([
        api.get("/jobs"),
        api.get("/jobs/stats"),
      ]);

      setJobs(jobsResponse.data.jobs || []);
      setStats(statsResponse.data.stats || emptyStats);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        setError("Your session expired. Please log in again.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to load your applications."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [api, token, logout]);

  // Load dashboard data after authentication without
  // synchronously updating state inside the effect.
  useEffect(() => {
    if (!token) return undefined;

    let active = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [jobsResponse, statsResponse] = await Promise.all([
          api.get("/jobs"),
          api.get("/jobs/stats"),
        ]);

        if (!active) return;

        setJobs(jobsResponse.data.jobs || []);
        setStats(statsResponse.data.stats || emptyStats);
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 401) {
          logout();
          setError("Your session expired. Please log in again.");
        } else {
          setError(
            err.response?.data?.message ||
            "Unable to load your applications."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [api, token, logout]);

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesSearch =
        !term ||
        [job.company, job.position, job.location].some((value) =>
          (value || "").toLowerCase().includes(term)
        );

      return (
        matchesSearch &&
        (filter === "All" || job.status === filter)
      );
    });
  }, [jobs, search, filter]);

  const handleAuth = async (event) => {
    event.preventDefault();
    setError("");
    setAuthLoading(true);

    try {
      const endpoint =
        authMode === "login" ? "/auth/login" : "/auth/register";

      const payload =
        authMode === "login"
          ? {
              email: authForm.email,
              password: authForm.password,
            }
          : authForm;

      const response = await axios.post(
        `${API}${endpoint}`,
        payload
      );

      const {
        token: newToken,
        user: newUser,
      } = response.data;

      if (!newToken || !newUser) {
        throw new Error("Unexpected authentication response.");
      }

      localStorage.setItem("careertrack_token", newToken);
      localStorage.setItem(
        "careertrack_user",
        JSON.stringify(newUser)
      );

      setToken(newToken);
      setUser(newUser);
      setAuthForm({
        name: "",
        email: "",
        password: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Authentication failed."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setJobForm(emptyJob);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingId(job._id);

    setJobForm({
      company: job.company || "",
      position: job.position || "",
      location: job.location || "",
      jobType: job.jobType || "Internship",
      status: job.status || "Applied",
      applicationDate: job.applicationDate
        ? new Date(job.applicationDate).toISOString().slice(0, 10)
        : emptyJob.applicationDate,
      jobUrl: job.jobUrl || "",
      notes: job.notes || "",
    });

    setError("");
    setModalOpen(true);
  };

  const saveJob = async (event) => {
    event.preventDefault();
    setError("");

    try {
      if (editingId) {
        await api.put(`/jobs/${editingId}`, jobForm);
        setNotice("Application updated successfully.");
      } else {
        await api.post("/jobs", jobForm);
        setNotice("Application added successfully.");
      }

      setModalOpen(false);
      await loadDashboard();

      window.setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save application."
      );
    }
  };

  const deleteJob = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this application?"
      )
    ) {
      return;
    }

    try {
      await api.delete(`/jobs/${id}`);
      setNotice("Application deleted successfully.");
      await loadDashboard();

      window.setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete application."
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (!token) {
    return (
      <main className="auth-page">
        <section className="auth-visual">
          <div className="brand auth-brand">
            <span className="brand-mark">
              <BriefcaseBusiness size={21} />
            </span>
            CareerTrack
          </div>

          <div className="auth-hero-copy">
            <span className="eyebrow">
              <Sparkles size={15} /> YOUR CAREER, IN FOCUS
            </span>

            <h1>
              Make every<br />
              <span>opportunity</span><br />
              count.
            </h1>

            <p>
              Bring your job search into focus. Organize applications,
              track progress, and move confidently toward your next
              opportunity.
            </p>

            <div className="auth-proof">
              <div className="proof-avatars">
                <span>V</span>
                <span>C</span>
                <span>A</span>
              </div>
              <span>One workspace for your career journey.</span>
            </div>
          </div>

          <div className="auth-visual-footer">
            A clearer path to your next opportunity.
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-wrap">
            <div className="mobile-brand brand">
              <span className="brand-mark">
                <BriefcaseBusiness size={20} />
              </span>
              CareerTrack
            </div>

            <span className="form-kicker">
              {authMode === "login" ? "WELCOME BACK" : "GET STARTED"}
            </span>

            <h2>
              {authMode === "login"
                ? "Sign in to your account"
                : "Create your account"}
            </h2>

            <p className="auth-subtitle">
              {authMode === "login"
                ? "Enter your details to access your workspace."
                : "Set up your personal job search workspace."}
            </p>

            <form onSubmit={handleAuth} className="auth-form">
              {authMode === "register" && (
                <label>
                  Full name
                  <div className="field-wrap">
                    <UserRound size={17} />
                    <input
                      required
                      value={authForm.name}
                      onChange={(e) =>
                        setAuthForm({
                          ...authForm,
                          name: e.target.value,
                        })
                      }
                      placeholder="Your name"
                    />
                  </div>
                </label>
              )}

              <label>
                Email address
                <div className="field-wrap">
                  <span className="field-at">@</span>
                  <input
                    required
                    type="email"
                    value={authForm.email}
                    onChange={(e) =>
                      setAuthForm({
                        ...authForm,
                        email: e.target.value,
                      })
                    }
                    placeholder="you@example.com"
                  />
                </div>
              </label>

              <label>
                Password
                <div className="field-wrap">
                  <span className="password-symbol">•••</span>
                  <input
                    required
                    type="password"
                    minLength={6}
                    value={authForm.password}
                    onChange={(e) =>
                      setAuthForm({
                        ...authForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="At least 6 characters"
                  />
                </div>
              </label>

              {error && (
                <div className="error-message">{error}</div>
              )}

              <button
                className="primary-button auth-submit"
                disabled={authLoading}
              >
                {authLoading
                  ? "Please wait..."
                  : authMode === "login"
                    ? "Sign in"
                    : "Create account"}
                <ArrowUpRight size={17} />
              </button>
            </form>

            <p className="auth-switch">
              {authMode === "login"
                ? "New to CareerTrack?"
                : "Already have an account?"}{" "}
              <button
                onClick={() => {
                  setAuthMode(
                    authMode === "login" ? "register" : "login"
                  );
                  setError("");
                }}
              >
                {authMode === "login"
                  ? "Create an account"
                  : "Sign in"}
              </button>
            </p>

            <p className="auth-legal">
              By continuing, you agree to use CareerTrack responsibly.
            </p>
          </div>
        </section>
      </main>
    );
  }

  const statCards = [
    {
      label: "Total applications",
      value: stats.total ?? 0,
      icon: BriefcaseBusiness,
      tone: "indigo",
      detail: "All tracked opportunities",
    },
    {
      label: "Applied",
      value: stats.applied ?? 0,
      icon: SendIcon,
      tone: "blue",
      detail: "Applications submitted",
    },
    {
      label: "Interviews",
      value: stats.interview ?? 0,
      icon: CalendarDays,
      tone: "violet",
      detail: "Conversations in progress",
    },
    {
      label: "Selected",
      value: stats.selected ?? 0,
      icon: Target,
      tone: "emerald",
      detail: "Offers and selections",
    },
  ];

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <BriefcaseBusiness size={21} />
          </span>
          <span>CareerTrack</span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          <a className="nav-item active" href="#dashboard">
            <LayoutDashboard size={18} /> Dashboard
          </a>
          <a className="nav-item" href="#applications">
            <BriefcaseBusiness size={18} /> Applications
            <span className="nav-count">{stats.total || 0}</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={18} />
            </div>
            <strong>Need a hand?</strong>
            <p>
              Keep your job search organized, one step at a time.
            </p>
          </div>

          <button className="nav-item logout-button" onClick={logout}>
            <LogOut size={18} /> Sign out
          </button>

          <div className="sidebar-user">
            <div className="user-avatar">
              {(user?.name || user?.email || "U")
                .charAt(0)
                .toUpperCase()}
            </div>
            <div className="user-meta">
              <strong>{user?.name || "Your account"}</strong>
              <span>{user?.email || ""}</span>
            </div>
            <Settings size={17} className="user-settings" />
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>Overview</strong>
          </div>

          <div className="topbar-right">
            <span className="today-label">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
            <div className="top-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="content" id="dashboard">
          <section className="welcome-row">
            <div>
              <span className="section-eyebrow">
                YOUR CAREER OVERVIEW
              </span>
              <h1>
                Good to see you,{" "}
                {user?.name?.split(" ")[0] || "there"}{" "}
                <span className="wave">✦</span>
              </h1>
              <p>Here's what's happening with your job search.</p>
            </div>

            <button
              className="primary-button add-button"
              onClick={openAddModal}
            >
              <Plus size={18} /> Add application
            </button>
          </section>

          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {notice && (
            <div className="success-banner">
              <Check size={17} /> {notice}
            </div>
          )}

          <section className="stats-grid">
            {statCards.map(
              ({ label, value, icon: Icon, tone, detail }) => (
                <article className="stat-card" key={label}>
                  <div className="stat-top">
                    <span>{label}</span>
                    <span className={`stat-icon ${tone}`}>
                      <Icon size={19} />
                    </span>
                  </div>
                  <div className="stat-value">{value}</div>
                  <div className="stat-detail">{detail}</div>
                </article>
              )
            )}
          </section>

          <section className="insight-row">
            <div className="insight-card progress-card">
              <div className="insight-heading">
                <div>
                  <span className="section-eyebrow">
                    APPLICATION ACTIVITY
                  </span>
                  <h3>Your progress</h3>
                </div>
                <span className="insight-icon">
                  <TrendingUp size={19} />
                </span>
              </div>

              <div className="progress-content">
                <div
                  className="progress-ring"
                  style={{
                    "--progress": `${
                      stats.total
                        ? (stats.selected / stats.total) * 100
                        : 0
                    }%`,
                  }}
                >
                  <div>
                    <strong>
                      {stats.total
                        ? Math.round(
                            (stats.selected / stats.total) * 100
                          )
                        : 0}
                      %
                    </strong>
                    <span>Selected</span>
                  </div>
                </div>

                <div className="progress-legend">
                  <div>
                    <i className="legend-dot applied-dot" />
                    Applied <strong>{stats.applied || 0}</strong>
                  </div>
                  <div>
                    <i className="legend-dot interview-dot" />
                    Interview <strong>{stats.interview || 0}</strong>
                  </div>
                  <div>
                    <i className="legend-dot assessment-dot" />
                    Assessment <strong>{stats.assessment || 0}</strong>
                  </div>
                  <div>
                    <i className="legend-dot selected-dot" />
                    Selected <strong>{stats.selected || 0}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="insight-card focus-card">
              <span className="focus-spark">
                <Sparkles size={18} />
              </span>
              <span className="section-eyebrow">STAY ON TRACK</span>
              <h3>
                Every application<br />
                is a new possibility.
              </h3>
              <p>
                Keep your details updated and follow up on the
                opportunities that matter most.
              </p>
              <button
                onClick={() =>
                  document
                    .getElementById("applications")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                View applications <ArrowUpRight size={16} />
              </button>
            </div>
          </section>

          <section className="applications-section" id="applications">
            <div className="applications-heading">
              <div>
                <span className="section-eyebrow">
                  YOUR OPPORTUNITIES
                </span>
                <h2>Job applications</h2>
                <p>
                  Manage and monitor every opportunity in one place.
                </p>
              </div>
              <button
                className="secondary-button"
                onClick={loadDashboard}
              >
                <Activity size={16} /> Refresh
              </button>
            </div>

            <div className="table-toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  placeholder="Search company, role or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <kbd>⌘ K</kbd>
              </div>

              <div className="filter-wrap">
                <SlidersHorizontal size={16} />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option>All</option>
                  <option>Applied</option>
                  <option>Interview</option>
                  <option>Assessment</option>
                  <option>Selected</option>
                  <option>Rejected</option>
                </select>
                <ChevronDown size={14} />
              </div>
            </div>

            <div className="table-card">
              {loading ? (
                <div className="table-state">
                  <div className="spinner" />
                  Loading your applications...
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <BriefcaseBusiness size={25} />
                  </div>
                  <h3>
                    {jobs.length
                      ? "No matching applications"
                      : "Your next opportunity starts here"}
                  </h3>
                  <p>
                    {jobs.length
                      ? "Try changing your search or filter."
                      : "Add your first job application to start tracking your progress."}
                  </p>
                  {!jobs.length && (
                    <button
                      className="primary-button"
                      onClick={openAddModal}
                    >
                      <Plus size={17} /> Add your first application
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>COMPANY & ROLE</th>
                        <th>LOCATION</th>
                        <th>DATE APPLIED</th>
                        <th>STATUS</th>
                        <th>JOB TYPE</th>
                        <th className="action-heading">ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredJobs.map((job) => (
                        <tr key={job._id}>
                          <td>
                            <div className="company-cell">
                              <div className="company-logo">
                                {(job.company || "C")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                              <div>
                                <strong>{job.company}</strong>
                                <span>{job.position}</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="location-cell">
                              <MapPin size={14} />
                              {job.location || "Not specified"}
                            </span>
                          </td>

                          <td>{formatDate(job.applicationDate)}</td>

                          <td>
                            <span
                              className={`status-pill ${
                                statusColors[job.status] || "blue"
                              }`}
                            >
                              <i />
                              {job.status}
                            </span>
                          </td>

                          <td>{job.jobType}</td>

                          <td>
                            <div className="row-actions">
                              <button
                                title="Edit application"
                                onClick={() => openEditModal(job)}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                title="Delete application"
                                className="delete-action"
                                onClick={() => deleteJob(job._id)}
                              >
                                <Trash2 size={16} />
                              </button>

                              {job.jobUrl && (
                                <a
                                  title="Open job posting"
                                  href={job.jobUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <ExternalLink size={16} />
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="table-footer">
              <span>
                Showing <strong>{filteredJobs.length}</strong> of{" "}
                <strong>{jobs.length}</strong> applications
              </span>
              <span>Synced with your workspace</span>
            </div>
          </section>

          <footer className="page-footer">
            <span>© {new Date().getFullYear()} CareerTrack</span>
            <span>Built to keep your career moving forward.</span>
          </footer>
        </div>
      </main>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <section className="job-modal">
            <div className="modal-heading">
              <div>
                <span className="section-eyebrow">
                  {editingId ? "UPDATE DETAILS" : "NEW OPPORTUNITY"}
                </span>
                <h2>
                  {editingId
                    ? "Edit application"
                    : "Add an application"}
                </h2>
                <p>Keep your opportunity details organized.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setModalOpen(false)}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveJob}>
              <div className="modal-grid">
                <label>
                  Company name *
                  <input
                    required
                    value={jobForm.company}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        company: e.target.value,
                      })
                    }
                    placeholder="e.g. Google"
                  />
                </label>

                <label>
                  Job title *
                  <input
                    required
                    value={jobForm.position}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        position: e.target.value,
                      })
                    }
                    placeholder="e.g. Software Engineer Intern"
                  />
                </label>

                <label>
                  Location
                  <input
                    value={jobForm.location}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        location: e.target.value,
                      })
                    }
                    placeholder="e.g. Bangalore"
                  />
                </label>

                <label>
                  Job type
                  <select
                    value={jobForm.jobType}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        jobType: e.target.value,
                      })
                    }
                  >
                    <option>Internship</option>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                  </select>
                </label>

                <label>
                  Application status
                  <select
                    value={jobForm.status}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        status: e.target.value,
                      })
                    }
                  >
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Assessment</option>
                    <option>Selected</option>
                    <option>Rejected</option>
                  </select>
                </label>

                <label>
                  Date applied
                  <input
                    type="date"
                    value={jobForm.applicationDate}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        applicationDate: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="full-field">
                  Job posting URL
                  <input
                    type="url"
                    value={jobForm.jobUrl}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        jobUrl: e.target.value,
                      })
                    }
                    placeholder="https://..."
                  />
                </label>

                <label className="full-field">
                  Notes
                  <textarea
                    rows="3"
                    value={jobForm.notes}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        notes: e.target.value,
                      })
                    }
                    placeholder="Add reminders, interview details or other notes..."
                  />
                </label>
              </div>

              {error && (
                <div className="error-message">{error}</div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button className="primary-button" type="submit">
                  <Check size={17} />
                  {editingId ? "Save changes" : "Save application"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function SendIcon(props) {
  return <ArrowUpRight {...props} />;
}

export default App;
