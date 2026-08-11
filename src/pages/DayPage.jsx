import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  CheckCircle,
  Github,
  Linkedin,
  Lock,
  Snowflake,
  XCircle,
  ExternalLink,
  Sparkles,
  Check,
  Code,
  FileCode2,
  Calendar,
  AlertCircle,
  Loader2,
  Settings2,
  RefreshCw,
  Edit3
} from 'lucide-react';
import { getStatusMeta } from '../utils/status';
import { submitDayChallenge, generateAndFetchTask, saveCustomTask, resetCustomTask } from '../services/api';

// Strict Regex Validators
export function isValidGitHubUrl(url) {
  if (!url) return false;
  const githubRegex = /^https:\/\/(www\.)?github\.com\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+\/?$/;
  return githubRegex.test(url.trim());
}

export function isValidLinkedInUrl(url) {
  if (!url) return false;
  const linkedinRegex = /^https:\/\/(www\.)?linkedin\.com\/(posts|in|feed|shareArticle)\/[a-zA-Z0-9_.-]+\/?.*$/;
  return linkedinRegex.test(url.trim());
}

export default function DayPage({ daysData, currentDay12State, studentProfile, onSubmissionComplete }) {
  const { dayId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const numericDay = parseInt(dayId || '12', 10);
  const rawDayData = daysData.find((d) => d.day === numericDay) || daysData[11] || { day: numericDay, status: 'future' };

  // Determine status
  const queryState = searchParams.get('state');
  const effectiveStatus = queryState || (numericDay === 12 && !rawDayData.status ? currentDay12State : rawDayData.status);
  const statusMeta = getStatusMeta(effectiveStatus);

  // Tabs state: 'build' | 'prove'
  const [activeTab, setActiveTab] = useState('build');

  // Form fields for Prove tab
  const [githubUrl, setGithubUrl] = useState(rawDayData.github || '');
  const [linkedinUrl, setLinkedinUrl] = useState(rawDayData.linkedin || '');
  const [isSubmitted, setIsSubmitted] = useState(effectiveStatus === 'completed');
  const [showSuccessPop, setShowSuccessPop] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // AI Generation & Custom Tasks State
  const [dayContent, setDayContent] = useState(rawDayData);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [customForm, setCustomForm] = useState({ title: '', description: '' });
  const [customLoading, setCustomLoading] = useState(false);

  useEffect(() => {
    setIsSubmitted(effectiveStatus === 'completed');
  }, [effectiveStatus]);

  useEffect(() => {
    setDayContent(rawDayData);
  }, [rawDayData]);

  // AI Task Generation if missing
  useEffect(() => {
    let mounted = true;
    const generate = async () => {
      // If it's not generated, not a future day, and we aren't already generating it
      if (!dayContent.isGenerated && !dayContent.isCustom && effectiveStatus !== 'future' && studentProfile?.track) {
        setIsGenerating(true);
        const { data, error } = await generateAndFetchTask(numericDay, studentProfile.track);
        if (mounted) {
          setIsGenerating(false);
          if (data && !error) {
            setDayContent(prev => ({
              ...prev,
              task: data.task_title || data.taskTitle || data.task,
              description: data.task_description || data.taskDescription || data.description,
              checklist: data.checklist || prev.checklist,
              resources: data.resources || prev.resources,
              isGenerated: true
            }));
          }
        }
      }
    };
    generate();
    return () => { mounted = false; };
  }, [dayContent.isGenerated, dayContent.isCustom, effectiveStatus, numericDay, studentProfile?.track]);


  // Derived checklist items
  const checklist = dayContent.checklist?.length > 0 ? dayContent.checklist : [
    `Complete core implementation for: "${dayContent.task}"`,
    "Write clean, modular code with descriptive commit messages",
    "Test all edge cases and record a 30-sec demo screen recording for LinkedIn"
  ];

  // Validation Flags
  const isGithubValid = isValidGitHubUrl(githubUrl);
  const isLinkedinValid = isValidLinkedInUrl(linkedinUrl);
  const isFormValid = isGithubValid && isLinkedinValid;

  // Submission handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsSubmitting(true);
    setSubmitError('');

    const result = await submitDayChallenge(numericDay, githubUrl, linkedinUrl);
    setIsSubmitting(false);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }

    // Trigger Confetti Burst
    try {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
    } catch (err) {}

    setShowSuccessPop(true);
    setIsSubmitted(true);
    if (onSubmissionComplete) onSubmissionComplete(numericDay);

    setTimeout(() => { setShowSuccessPop(false); }, 2500);
  };

  const handleCustomSave = async (e) => {
    e.preventDefault();
    if (!customForm.title.trim()) return;
    
    setCustomLoading(true);
    const result = await saveCustomTask(numericDay, {
      title: customForm.title,
      description: customForm.description,
      checklist: dayContent.checklist, // Preserve existing
      resources: dayContent.resources
    });
    setCustomLoading(false);
    
    if (result.success) {
      setDayContent(prev => ({
        ...prev,
        task: customForm.title,
        description: customForm.description,
        isCustom: true
      }));
      setIsCustomizing(false);
      if (onSubmissionComplete) onSubmissionComplete(numericDay); // trigger refresh
    }
  };

  const handleCustomReset = async () => {
    setCustomLoading(true);
    const result = await resetCustomTask(numericDay);
    setCustomLoading(false);
    
    if (result.success) {
      setIsCustomizing(false);
      if (onSubmissionComplete) onSubmissionComplete(numericDay); // trigger refresh
    }
  };

  // LOCKED FUTURE STATE VIEW
  if (effectiveStatus === 'future') {
    return (
      <div className="page-content-wrapper" style={{ padding: '60px 20px', textAlign: 'center', minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px', color: 'var(--text-muted)' }}>
          <Lock size={36} />
        </div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 600, marginBottom: '10px' }}>
          Day {numericDay} is Locked
        </h2>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', maxWidth: '360px', marginBottom: '28px', lineHeight: 1.5 }}>
          This challenge unlocks on <strong style={{ color: '#F5F5F7' }}>{dayContent.date}</strong>. Keep building your daily streak to stay on track!
        </p>
        <Link to="/dashboard" className="flame-btn" style={{ padding: '12px 28px' }}>
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="page-content-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(16px, 3vw, 24px)' }}>
      {/* HEADER BAR */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => navigate('/dashboard')} aria-label="Back to Dashboard" style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid var(--border-subtle)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', cursor: 'pointer' }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 style={{ fontSize: 'clamp(1.3rem, 2.5vw, 1.8rem)', fontWeight: 700, letterSpacing: '-0.01em' }}>
              Day {numericDay} of 60
            </h1>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={13} />
              <span>{dayContent.date}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: 'var(--radius-pill)', background: statusMeta.bgColor, border: `1px solid ${statusMeta.borderColor}`, color: statusMeta.color, fontSize: '0.85rem', fontWeight: 600 }}>
          {effectiveStatus === 'completed' && <CheckCircle size={16} />}
          {effectiveStatus === 'frozen' && <Snowflake size={16} />}
          {effectiveStatus === 'missed' && <XCircle size={16} />}
          {effectiveStatus === 'today' && <Sparkles size={16} />}
          <span>{statusMeta.label}</span>
        </div>
      </div>

      <div className="tab-container">
        <button className={`tab-btn ${activeTab === 'build' ? 'active' : ''}`} onClick={() => setActiveTab('build')}>Build</button>
        <button className={`tab-btn ${activeTab === 'prove' ? 'active' : ''}`} onClick={() => setActiveTab('prove')}>Prove</button>
        <motion.div className="tab-indicator" animate={{ left: activeTab === 'build' ? '4px' : '50%', width: 'calc(50% - 4px)' }} transition={{ type: 'spring', stiffness: 400, damping: 35 }} />
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'build' ? (
          <motion.div key="build-tab" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.25 }} className="grid-responsive-2">
            
            {/* TASK TITLE & DESCRIPTION */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="glass-card" style={{ position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ fontSize: '0.8rem', color: dayContent.isCustom ? '#38BDF8' : '#FF6B35', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {dayContent.isCustom ? 'Custom Task' : 'Challenge Objective'}
                  </div>
                  {effectiveStatus !== 'completed' && (
                    <button 
                      onClick={() => {
                        setCustomForm({ title: dayContent.task || '', description: dayContent.description || '' });
                        setIsCustomizing(!isCustomizing);
                      }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
                    >
                      <Settings2 size={14} /> Customize
                    </button>
                  )}
                </div>

                {isGenerating ? (
                  <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                    <Loader2 size={32} className="spin" color="#FF6B35" />
                    <span>AI is generating your challenge...</span>
                  </div>
                ) : isCustomizing ? (
                  <form onSubmit={handleCustomSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="Task Title"
                      value={customForm.title}
                      onChange={e => setCustomForm({...customForm, title: e.target.value})}
                      required
                    />
                    <textarea 
                      className="input-field"
                      placeholder="Task Description"
                      rows={3}
                      value={customForm.description}
                      onChange={e => setCustomForm({...customForm, description: e.target.value})}
                    />
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button type="submit" className="flame-btn" style={{ flex: 1, padding: '8px' }} disabled={customLoading}>
                        {customLoading ? <Loader2 size={16} className="spin"/> : 'Save Task'}
                      </button>
                      {dayContent.isCustom && (
                        <button type="button" onClick={handleCustomReset} style={{ flex: 1, padding: '8px', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-pill)', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }} disabled={customLoading}>
                          <RefreshCw size={14} /> Reset
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <>
                    <h2 style={{ fontSize: 'clamp(1.2rem, 2vw, 1.5rem)', fontWeight: 600, lineHeight: 1.4, marginBottom: '14px' }}>
                      {dayContent.task}
                    </h2>
                    <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {dayContent.description || 'Implement a fully working solution following industry standards.'}
                    </p>
                  </>
                )}
              </div>

              {/* WHAT TO SHIP CHECKLIST */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle size={20} color={dayContent.isCustom ? '#38BDF8' : '#FF6B35'} />
                  <span>What to Ship Today</span>
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {checklist.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: dayContent.isCustom ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 107, 53, 0.15)', border: `1px solid ${dayContent.isCustom ? 'rgba(56, 189, 248, 0.4)' : 'rgba(255, 107, 53, 0.4)'}`, color: dayContent.isCustom ? '#38BDF8' : '#FF6B35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0, marginTop: '2px' }}>
                        {idx + 1}
                      </div>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RESOURCES LIST */}
            <div>
              {dayContent.resources && dayContent.resources.length > 0 && (
                <div className="glass-card">
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileCode2 size={20} color="#38BDF8" />
                    <span>Curated Learning Resources</span>
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {dayContent.resources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url || res}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '0.875rem' }}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                          {res.title || res.url || res}
                        </span>
                        <ExternalLink size={16} color="var(--text-muted)" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="prove-tab" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.25 }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {effectiveStatus === 'frozen' ? (
              <div className="glass-card" style={{ padding: '40px 20px', textAlign: 'center' }}>
                <Snowflake size={40} color="#38BDF8" style={{ marginBottom: '14px' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>No Submission Required</h3>
              </div>
            ) : effectiveStatus === 'missed' ? (
              <div className="glass-card" style={{ padding: '40px 20px', textAlign: 'center', opacity: 0.75 }}>
                <XCircle size={40} color="#EF4444" style={{ marginBottom: '14px' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Day Closed — Submission Locked</h3>
              </div>
            ) : isSubmitted ? (
              <div className="glass-card" style={{ borderColor: 'rgba(16, 185, 129, 0.4)', background: 'rgba(16, 185, 129, 0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#10B981', fontWeight: 600, fontSize: '1.05rem', marginBottom: '16px' }}><CheckCircle size={22} /><span>Submission Verified & Locked</span></div>
                <div className="grid-responsive-2">
                  <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '6px' }}><Github size={18} /><span>GitHub Repository</span></div>
                    <a href={githubUrl} target="_blank" rel="noreferrer" style={{ color: '#38BDF8', fontSize: '0.95rem', wordBreak: 'break-all' }}>{githubUrl}</a>
                  </div>
                  <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '6px' }}><Linkedin size={18} /><span>LinkedIn Proof Post</span></div>
                    <a href={linkedinUrl} target="_blank" rel="noreferrer" style={{ color: '#38BDF8', fontSize: '0.95rem', wordBreak: 'break-all' }}>{linkedinUrl}</a>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {submitError && (
                  <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={18} />
                    <span>{submitError}</span>
                  </div>
                )}
                <div className="grid-responsive-2">
                  <div className="glass-card">
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}><Github size={20} /><span>1. GitHub Repository URL</span></h3>
                    <input type="url" className="input-field" placeholder="https://github.com/..." value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} required />
                    {githubUrl.length > 0 && (
                      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '12px', padding: '10px 14px', background: isGithubValid ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)', border: `1px solid ${isGithubValid ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`, borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Code size={18} color={isGithubValid ? '#10B981' : '#EF4444'} /><span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{isGithubValid ? '✓ Valid' : 'Invalid GitHub URL format'}</span></div>
                      </motion.div>
                    )}
                  </div>
                  <div className="glass-card">
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}><Linkedin size={20} color="#38BDF8" /><span>2. LinkedIn Proof Post URL</span></h3>
                    <input type="url" className="input-field" placeholder="https://linkedin.com/posts/..." value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} required />
                    {linkedinUrl.length > 0 && (
                      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '12px', padding: '10px 14px', background: isLinkedinValid ? 'rgba(56, 189, 248, 0.08)' : 'rgba(239, 68, 68, 0.08)', border: `1px solid ${isLinkedinValid ? 'rgba(56, 189, 248, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`, borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Linkedin size={18} color={isLinkedinValid ? '#38BDF8' : '#EF4444'} /><span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{isLinkedinValid ? '✓ Valid' : 'Invalid LinkedIn URL format'}</span></div>
                      </motion.div>
                    )}
                  </div>
                </div>
                <button type="submit" disabled={!isFormValid || isSubmitting} className="flame-btn" style={{ width: '100%', opacity: isFormValid && !isSubmitting ? 1 : 0.4, cursor: isFormValid && !isSubmitting ? 'pointer' : 'not-allowed' }}>
                  {isSubmitting ? <Loader2 size={18} className="spin" /> : null}
                  <span>{isSubmitting ? 'Submitting Proof...' : `Submit Day ${numericDay} Proof 🔥`}</span>
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSuccessPop && (
          <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }} style={{ position: 'fixed', top: '40%', left: '50%', transform: 'translate(-50%, -50%)', background: '#18181B', border: '2px solid #10B981', borderRadius: '24px', padding: '32px 40px', textAlign: 'center', zIndex: 999, boxShadow: '0 20px 60px rgba(0,0,0,0.8)' }}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1.2 }} transition={{ type: 'spring', delay: 0.1 }} style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Check size={40} />
            </motion.div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '6px' }}>Day {numericDay} Completed!</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Streak increased & proof saved 🔥</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
