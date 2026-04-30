import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Brain, Cpu, Zap, Terminal, Activity, Settings, BarChart3,
  Shield, Layers, ChevronRight, Power, Gauge, Radio,
  Sparkles, Bot, Eye, MessageSquare, Image, Code2, Music,
  Bell, User, Menu, X, LogOut, AlertCircle, Info, CheckCircle2
} from 'lucide-react';
import { playBootSequenceBeeps, playSuccessSound, playNotificationSound } from './audio';

/* ═══════════════════════════════════════════
   DATA — AI Models
   ═══════════════════════════════════════════ */
const INITIAL_MODELS = [
  { id: 1, name: 'GPT-5 Turbo', desc: 'Advanced reasoning & code generation engine', power: 95, category: 'language', status: 'online', icon: Brain, color: '#00f0ff' },
  { id: 2, name: 'Claude Opus', desc: 'Deep analysis with extended context window', power: 92, category: 'language', status: 'online', icon: Sparkles, color: '#a855f7' },
  { id: 3, name: 'Gemini Ultra', desc: 'Multimodal intelligence with native tool use', power: 90, category: 'language', status: 'standby', icon: Zap, color: '#f472b6' },
  { id: 4, name: 'DALL-E 4', desc: 'Photorealistic image synthesis from text prompts', power: 88, category: 'vision', status: 'online', icon: Image, color: '#22d3ee' },
  { id: 5, name: 'Midjourney v7', desc: 'Artistic visual generation & style transfer', power: 85, category: 'vision', status: 'standby', icon: Eye, color: '#fb923c' },
  { id: 6, name: 'Codex Prime', desc: 'Full-stack autonomous code agent', power: 91, category: 'code', status: 'online', icon: Code2, color: '#4ade80' },
  { id: 7, name: 'Whisper Ultra', desc: 'Real-time multilingual speech recognition', power: 78, category: 'audio', status: 'offline', icon: Music, color: '#f97316' },
  { id: 8, name: 'Sora HD', desc: 'Cinematic video generation from descriptions', power: 82, category: 'vision', status: 'standby', icon: Bot, color: '#e879f9' },
  { id: 9, name: 'DeepChat v3', desc: 'Human-like conversational partner with memory', power: 87, category: 'language', status: 'online', icon: MessageSquare, color: '#38bdf8' },
];

const CATEGORIES = [
  { id: 'all', label: 'All Models', icon: Layers },
  { id: 'language', label: 'Language', icon: Brain },
  { id: 'vision', label: 'Vision', icon: Eye },
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'audio', label: 'Audio', icon: Music },
];

const SIDEBAR_ITEMS = [
  { id: 'dashboard', icon: Activity, label: 'Dashboard' },
  { id: 'models', icon: Brain, label: 'Models' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics' },
  { id: 'security', icon: Shield, label: 'Security' },
  { id: 'terminal', icon: Terminal, label: 'Terminal' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

const LOG_TEMPLATES = [
  { type: 'info', msgs: ['Neural mesh sync completed — latency 2.3ms', 'Token buffer allocated: 128K context', 'Gradient checkpoint restored successfully', 'WebSocket handshake ✓ agent connected'] },
  { type: 'success', msgs: ['Model GPT-5 Turbo inference ready [200 OK]', 'Embedding index rebuilt — 1.2M vectors', 'Batch pipeline #47 finished in 340ms', 'Agent orchestrator deployed to edge node'] },
  { type: 'warn', msgs: ['Memory pressure at 78% — consider pruning cache', 'Rate limit approaching: 850/1000 req/min', 'VRAM thermal warning on GPU-2: 81°C', 'Deprecated API call detected in plugin v2'] },
  { type: 'error', msgs: ['Connection timeout to inference node-03', 'CUDA OOM: requested 4.2GB, available 3.1GB'] },
  { type: 'system', msgs: ['[SYS] Heartbeat OK — all 6 agents responsive', '[SYS] Rotating API keys — next cycle in 3600s', '[SYS] Telemetry flush: 24K events shipped'] },
];

/* ═══════════════════════════════════════════
   HOOK — Terminal Log Generator
   ═══════════════════════════════════════════ */
function useTerminalLogs(isPaused, maxLines = 80) {
  const [logs, setLogs] = useState([]);
  const idRef = useRef(0);

  const seededRef = useRef(false);

  const addLog = useCallback((text, type = 'info', customClass = '') => {
    const ts = new Date().toLocaleTimeString('en-US', { hour12: false });
    const newLog = { id: ++idRef.current, time: ts, type, text, customClass };
    setLogs(prev => [...prev.slice(-(maxLines - 1)), newLog]);
  }, [maxLines]);

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const genLog = () => {
      const group = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      const msg = group.msgs[Math.floor(Math.random() * group.msgs.length)];
      return { type: group.type, text: msg };
    };

    // seed initial logs
    if (!seededRef.current) {
      seededRef.current = true;
      setLogs(Array.from({ length: 12 }, () => {
        const { type, text } = genLog();
        const ts = new Date().toLocaleTimeString('en-US', { hour12: false });
        return { id: ++idRef.current, time: ts, type, text };
      }));
    }

    const iv = setInterval(() => {
      const { type, text } = genLog();
      addLog(text, type);
    }, 1400 + Math.random() * 1200);
    return () => clearInterval(iv);
  }, [isPaused, maxLines, addLog]);

  return { logs, addLog, clearLogs };
}

/* ═══════════════════════════════════════════
   HOOK — Animated Counter
   ═══════════════════════════════════════════ */
function useAnimatedValue(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = null;
    const from = 0;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setValue(Math.round(from + (target - from) * progress));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return value;
}

/* ═══════════════════════════════════════════
   COMPONENT — Sidebar
   ═══════════════════════════════════════════ */
function Sidebar({ collapsed, onToggle, activeView, onChangeView, isMobile, onClose }) {
  const handleViewChange = (viewId) => {
    onChangeView(viewId);
    if (isMobile && onClose) onClose();
  };

  return (
    <aside className={`
      ${isMobile ? 'h-full w-64 shadow-[20px_0_40px_rgba(0,0,0,0.8)]' : 'hidden md:flex h-full shrink-0'} 
      flex-col glass border-r border-white/5 transition-all duration-300 ease-in-out
      ${collapsed && !isMobile ? 'w-[68px]' : 'w-[220px]'}
    `}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 h-16 border-b border-white/5 ${collapsed && !isMobile ? 'justify-center' : ''}`}>
        {!isMobile ? (
          <button onClick={onToggle} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors" id="sidebar-toggle">
            {collapsed ? <Menu size={20} className="text-cyan-400" /> : <X size={18} className="text-cyan-400" />}
          </button>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
            <Sparkles size={18} className="text-white" />
          </div>
        )}
        {(!collapsed || isMobile) && <span className="text-sm font-bold neon-text tracking-widest">ATZ</span>}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeView;
          return (
            <button key={item.id} onClick={() => handleViewChange(item.id)}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                transition-all duration-200 group relative overflow-hidden
                ${isActive
                  ? 'bg-cyan-500/10 text-cyan-400 shadow-[inset_0_0_20px_rgba(0,240,255,0.05)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'}
              `}>
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-cyan-400 rounded-r-full shadow-[0_0_8px_rgba(0,240,255,0.6)]" />}
              <Icon size={18} className={`shrink-0 transition-all duration-200 ${isActive ? 'drop-shadow-[0_0_6px_rgba(0,240,255,0.5)]' : 'group-hover:scale-110'}`} />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom Status */}
      <div className="px-3 pb-4">
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/5 border border-green-500/10 ${(collapsed && !isMobile) ? 'justify-center' : ''}`}>
          <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]" style={{ animation: 'neonPulse 2s ease-in-out infinite' }} />
          {(!collapsed || isMobile) && <span className="text-xs text-green-400 font-medium text-center">System Online</span>}
        </div>
      </div>
    </aside>
  );
}

/* ═══════════════════════════════════════════
   COMPONENT — Header
   ═══════════════════════════════════════════ */
function Header({ selectedModel, models, notifications, setNotifications, onMenuToggle }) {
  const onlineCount = models.filter(m => m.status === 'online').length;
  const limitUsed = 73;
  const animatedLimit = useAnimatedValue(limitUsed);

  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isClosingDropdown, setIsClosingDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Handle closing with animation
  const closeDropdown = useCallback(() => {
    setIsClosingDropdown(true);
    setTimeout(() => {
      setActiveDropdown(null);
      setIsClosingDropdown(false);
    }, 200);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        if (activeDropdown) closeDropdown();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeDropdown, closeDropdown]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const toggleDropdown = (name) => {
    if (activeDropdown === name) {
      closeDropdown();
    } else {
      setActiveDropdown(name);
    }
  };

  const hasUnread = notifications.some(n => !n.read);

  return (
    <header className="h-14 flex items-center justify-between px-4 md:px-5 glass border-b border-white/5 shrink-0 z-[100] relative">
      {/* Left — System Status */}
      <div className="flex items-center gap-3 md:gap-5">
        <button onClick={onMenuToggle} className="md:hidden p-1.5 rounded-lg hover:bg-white/5 text-slate-400">
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <Radio size={14} className="text-green-400 shrink-0" style={{ animation: 'neonPulse 1.5s ease-in-out infinite' }} />
          <span className="text-[10px] md:text-xs text-slate-400 whitespace-nowrap">
            <span className="hidden sm:inline">Agents: </span>
            <span className="text-green-400 font-semibold">{onlineCount}</span>
            <span className="hidden sm:inline">/{models.length}</span>
          </span>
        </div>
        <div className="hidden sm:block h-4 w-px bg-white/10" />
        <div className="hidden lg:flex items-center gap-2">
          <Cpu size={14} className="text-purple-400" />
          <span className="text-xs text-slate-400">GPU Cluster: <span className="text-purple-400 font-semibold">98.2%</span></span>
        </div>
      </div>

      {/* Center — Active Model */}
      <div className="flex items-center gap-2 px-3 md:px-4 py-1 rounded-full bg-white/[0.03] border border-white/5 max-w-[100px] xs:max-w-[150px] sm:max-w-none">
        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(0,240,255,0.5)] shrink-0" />
        <span className="text-[10px] md:text-xs font-medium text-slate-300 truncate">
          <span className="hidden sm:inline">Active: </span>
          {selectedModel?.name || 'None'}
        </span>
      </div>

      {/* Right — Limits & Actions */}
      <div className="flex items-center gap-2 md:gap-4 relative" ref={dropdownRef}>
        {/* Limit Bar */}
        <div className="hidden sm:flex items-center gap-2">
          <Gauge size={14} className="text-amber-400" />
          <div className="w-16 md:w-24 h-1.5 bg-dark-700 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${animatedLimit}%`, background: `linear-gradient(90deg, #22d3ee, ${limitUsed > 80 ? '#f97316' : '#a855f7'})` }} />
          </div>
        </div>
        <div className="hidden sm:block h-4 w-px bg-white/10" />

        {/* Notifications Button */}
        <button
          onClick={() => toggleDropdown('notifications')}
          className={`p-1.5 md:p-2 rounded-xl transition-all duration-300 relative ${activeDropdown === 'notifications' ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.2)]' : 'hover:bg-white/5 text-slate-400'}`}
        >
          <Bell size={18} />
          {hasUnread && (
            <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_6px_rgba(239,68,68,0.8)] border border-[#0f0f16]" />
          )}
        </button>

        {/* User Profile Button */}
        <button
          onClick={() => toggleDropdown('user')}
          className={`p-1.5 md:p-2 rounded-xl transition-all duration-300 ${activeDropdown === 'user' ? 'bg-purple-500/20 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'hover:bg-white/5 text-slate-400'}`}
        >
          <User size={18} />
        </button>

        {/* Dropdowns */}
        {activeDropdown === 'notifications' && (
          <div className={`absolute top-full right-12 mt-4 w-80 bg-[#0f0f1c] border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.8)] rounded-2xl overflow-hidden z-[110] ${isClosingDropdown ? 'dropdown-exit' : 'dropdown-enter'}`}>
            <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/[0.02]">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Bell size={14} className="text-cyan-400" />
                SYSTEM ALERTS
              </h3>
              <button
                onClick={markAllRead}
                className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest hover:text-cyan-300 transition-colors"
              >
                Mark All Read
              </button>
            </div>
            <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">No active alerts.</div>
              ) : (
                notifications.map(notif => (
                  <div key={notif.id} className={`p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer relative ${!notif.read ? 'bg-cyan-500/[0.03]' : ''}`}>
                    {!notif.read && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-8 bg-cyan-400 rounded-r-full shadow-[0_0_8px_rgba(0,240,255,0.6)]" />}
                    <div className="flex gap-3">
                      <div className="shrink-0 mt-1">
                        {notif.type === 'system' && <Info size={16} className="text-cyan-400" />}
                        {notif.type === 'alert' && <AlertCircle size={16} className="text-red-400" />}
                        {notif.type === 'success' && <CheckCircle2 size={16} className="text-green-400" />}
                      </div>
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <span className={`text-xs font-bold ${!notif.read ? 'text-slate-200' : 'text-slate-400'}`}>{notif.title}</span>
                          <span className="text-[9px] text-slate-500 font-mono">{notif.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">{notif.desc}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-3 text-center border-t border-white/5 bg-white/[0.01]">
              <button className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-colors">View All Logs</button>
            </div>
          </div>
        )}

        {activeDropdown === 'user' && (
          <div className={`absolute top-full right-0 mt-4 w-72 bg-[#0f0f1c] border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.8)] rounded-2xl overflow-hidden z-[110] ${isClosingDropdown ? 'dropdown-exit' : 'dropdown-enter'}`}>
            <div className="p-5 border-b border-white/5 bg-gradient-to-br from-purple-500/10 to-transparent relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Shield size={64} /></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-full border-2 border-purple-500/30 flex items-center justify-center bg-black/40 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                  <User size={24} className="text-purple-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Administrator</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_5px_rgba(74,222,128,0.6)]" />
                    <span className="text-[10px] text-green-400 font-mono uppercase tracking-widest">Root Access</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3">
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-white/[0.02] rounded-xl p-3 border border-white/5">
                  <span className="block text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-1">Session</span>
                  <span className="text-xs text-slate-300 font-mono">04:21:49</span>
                </div>
                <div className="bg-white/[0.02] rounded-xl p-3 border border-white/5">
                  <span className="block text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-1">API Calls</span>
                  <span className="text-xs text-slate-300 font-mono">1,402</span>
                </div>
              </div>

              <div className="space-y-1">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-slate-400 hover:text-white group">
                  <Settings size={14} className="group-hover:rotate-90 transition-transform duration-300" />
                  <span className="text-xs font-semibold">System Preferences</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-slate-400 hover:text-white group">
                  <Shield size={14} className="group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold">Security Policies</span>
                </button>
              </div>
            </div>

            <div className="p-3 border-t border-white/5 bg-white/[0.01]">
              <button className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors border border-red-500/20">
                <LogOut size={14} />
                <span className="text-xs font-bold uppercase tracking-widest">Disconnect</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

/* ═══════════════════════════════════════════
   COMPONENT — Category Tabs
   ═══════════════════════════════════════════ */
function CategoryTabs({ active, onChange, models }) {
  return (
    <div className="flex items-center gap-2 px-1 py-3 shrink-0 overflow-x-auto" id="category-tabs">
      {CATEGORIES.map(cat => {
        const Icon = cat.icon;
        const isActive = active === cat.id;
        const count = cat.id === 'all' ? models.length : models.filter(m => m.category === cat.id).length;
        return (
          <button key={cat.id} onClick={() => onChange(cat.id)} id={`tab-${cat.id}`}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap
              transition-all duration-200 border
              ${isActive
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_15px_rgba(0,240,255,0.06)]'
                : 'bg-transparent text-slate-500 border-transparent hover:text-slate-300 hover:bg-white/[0.03]'}
            `}>
            <Icon size={14} />
            <span>{cat.label}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-white/5 text-slate-600'}`}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════
   COMPONENT — Model Card
   ═══════════════════════════════════════════ */
function ModelCard({ model, index, onLaunch, onPreview, isSelected }) {
  const [hovered, setHovered] = useState(false);
  const animatedPower = useAnimatedValue(model.power, 1500);
  const Icon = model.icon;

  const statusColors = { online: 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.5)]', standby: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.5)]', offline: 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.5)]' };
  const statusLabels = { online: 'Online', standby: 'Standby', offline: 'Offline' };

  return (
    <div
      className={`
        card-enter glass glass-hover rounded-2xl p-5 relative overflow-hidden
        transition-all duration-300 ease-out cursor-pointer group
        ${isSelected ? 'ring-1 ring-cyan-500/30 shadow-[0_0_30px_rgba(0,240,255,0.08)]' : ''}
        ${hovered ? 'translate-y-[-2px]' : ''}
      `}
      style={{ animationDelay: `${index * 80}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onPreview(model)}
      id={`model-card-${model.id}`}
    >
      {/* Corner glow on hover */}
      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl pointer-events-none"
        style={{ background: `radial-gradient(circle, ${model.color}20, transparent 70%)` }} />

      {/* Top row: Icon + Status */}
      <div className="flex items-start justify-between mb-4 relative z-[2]">
        <div className="p-2.5 rounded-xl border transition-all duration-300"
          style={{
            background: `linear-gradient(135deg, ${model.color}10, ${model.color}05)`,
            borderColor: hovered ? `${model.color}40` : `${model.color}15`,
            boxShadow: hovered ? `0 0 20px ${model.color}15` : 'none',
          }}>
          <Icon size={22} style={{ color: model.color }} />
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/[0.03]">
          <div className={`w-1.5 h-1.5 rounded-full ${statusColors[model.status]}`} />
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">{statusLabels[model.status]}</span>
        </div>
      </div>

      {/* Name & Description */}
      <h3 className="text-sm font-bold text-slate-100 mb-1 group-hover:text-white transition-colors">{model.name}</h3>
      <p className="text-xs text-slate-500 leading-relaxed mb-4 line-clamp-2">{model.desc}</p>

      {/* Power Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[10px] text-slate-600 uppercase tracking-wider font-medium">Power Index</span>
          <span className="text-xs font-bold font-mono" style={{ color: model.color }}>{animatedPower}%</span>
        </div>
        <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${animatedPower}%`,
              background: `linear-gradient(90deg, ${model.color}80, ${model.color})`,
              boxShadow: hovered ? `0 0 12px ${model.color}60` : 'none',
            }} />
        </div>
      </div>

      {/* Launch Button */}
      <button onClick={(e) => { e.stopPropagation(); onLaunch(model); }} id={`launch-${model.id}`}
        className={`
          w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold
          transition-all duration-300 border
          ${model.status === 'offline'
            ? 'bg-white/[0.02] text-slate-600 border-white/5 cursor-not-allowed'
            : 'bg-white/[0.03] text-slate-300 border-white/5 hover:border-cyan-500/30 hover:text-cyan-400 hover:bg-cyan-500/5 hover:shadow-[0_0_20px_rgba(0,240,255,0.06)]'
          }
        `}
        disabled={model.status === 'offline'}>
        <Power size={13} />
        <span>{model.status === 'offline' ? 'Unavailable' : 'Launch Agent'}</span>
        <ChevronRight size={13} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════
   COMPONENT — Terminal Panel
   ═══════════════════════════════════════════ */
function TerminalPanel({ logs, isExpanded }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs]);

  const typeColors = { info: 'text-cyan-400', success: 'text-green-400', warn: 'text-amber-400', error: 'text-red-400', system: 'text-purple-400' };
  const typeBadges = { info: 'INFO', success: ' OK ', warn: 'WARN', error: ' ERR', system: ' SYS' };

  return (
    <div className={`glass border-t border-white/5 shrink-0 flex flex-col scanline-overlay relative ${isExpanded ? 'terminal-expanded' : 'terminal-normal'} hidden md:flex`}>
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-white/5 shrink-0 z-[2]">
        <div className="flex items-center gap-2">
          <Terminal size={13} className="text-cyan-400" />
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase terminal-text">Neural Activity Log</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
        </div>
      </div>

      {/* Log Lines */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-1 z-[2]">
        {logs.map(log => (
          <div key={log.id} className="flex items-start gap-3 py-[2px] animate-[slideUp_0.3s_ease-out]">
            <span className="text-[9px] text-slate-600 terminal-text shrink-0 mt-px">{log.time}</span>
            <span className={`text-[9px] terminal-text font-bold shrink-0 mt-px px-1 rounded ${typeColors[log.type]}`}>[{typeBadges[log.type]}]</span>
            <span className={`text-[10px] terminal-text leading-relaxed ${log.customClass || 'text-slate-400'}`}>{log.text}</span>
          </div>
        ))}
        <div className="flex items-center gap-1 py-1">
          <span className="text-cyan-400 terminal-text text-xs">❯</span>
          <span className="w-2 h-4 bg-cyan-400/80 terminal-cursor" />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   COMPONENT — Placeholder View
   ═══════════════════════════════════════════ */
function PlaceholderView({ viewId }) {
  const item = SIDEBAR_ITEMS.find(i => i.id === viewId) || SIDEBAR_ITEMS[0];
  const Icon = item.icon;

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="text-center card-enter glass p-12 rounded-3xl border border-white/5 relative overflow-hidden max-w-md w-full">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 pointer-events-none" />
        <div className="text-cyan-400 mb-6 flex justify-center relative z-10" style={{ animation: 'neonPulse 3s ease-in-out infinite' }}>
          <Icon size={56} className="opacity-80 drop-shadow-[0_0_15px_rgba(0,240,255,0.3)]" />
        </div>
        <h2 className="text-2xl font-bold text-slate-100 mb-3 relative z-10">{item.label} Module</h2>
        <p className="text-sm text-slate-400 relative z-10 leading-relaxed">Neural pathways for this sector are currently routing. Module initialization pending.</p>

        <div className="mt-8 flex justify-center gap-2 relative z-10">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_5px_rgba(0,240,255,0.8)]" style={{ animation: 'terminalBlink 1s step-end infinite' }} />
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/30" />
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400/30" />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   COMPONENT — Preview Modal
   ═══════════════════════════════════════════ */
function PreviewModal({ model, onClose, onLaunch }) {
  const [isClosing, setIsClosing] = useState(false);
  const [activeTab, setActiveTab] = useState('specs');

  if (!model && !isClosing) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 300);
  };

  const Icon = model.icon;

  return (
    <div className={`preview-overlay ${isClosing ? 'closing' : ''}`} onClick={handleClose}>
      <div className="bg-glitch" />
      <div className={`preview-modal ${isClosing ? 'closing' : ''} flex flex-col w-full max-w-lg md:max-w-2xl mx-4`}
        style={{ maxHeight: '90vh' }}
        onClick={e => e.stopPropagation()}>
        <div className="preview-glow" />

        {/* Header Section */}
        <div className="p-6 md:p-8 pb-0 shrink-0">
          <div className="flex justify-between items-start mb-4 md:mb-6">
            <div className="p-3 md:p-4 rounded-2xl border"
              style={{
                background: `${model.color}15`,
                borderColor: `${model.color}40`,
                boxShadow: `0 0 30px ${model.color}20`
              }}>
              <Icon size={32} className="md:w-12 md:h-12" style={{ color: model.color }} />
            </div>
            <button onClick={handleClose} className="p-2 rounded-xl hover:bg-white/10 transition-colors text-slate-500 hover:text-white">
              <X size={24} />
            </button>
          </div>

          <div className="mb-4 md:mb-6">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">{model.name}</h2>
              <div className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-[9px] md:text-[10px] text-cyan-400 font-mono">
                REV. 4.2.0
              </div>
            </div>
            <p className="text-slate-400 text-sm md:text-lg leading-relaxed">{model.desc}</p>
          </div>

          {/* Animated Glass Tabs */}
          <div className="relative flex p-1 bg-white/[0.03] rounded-2xl border border-white/5 mb-6 md:mb-8 w-fit">
            <div
              className="absolute h-[calc(100%-8px)] transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) bg-white/10 backdrop-blur-md rounded-xl border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]"
              style={{
                width: 'calc(33.33% - 5.33px)',
                left: activeTab === 'specs' ? '4px' : activeTab === 'neural' ? 'calc(33.33% + 2.66px)' : 'calc(66.66% + 1.33px)',
              }}
            />
            {['specs', 'neural', 'status'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative z-10 px-4 md:px-8 py-2 md:py-2.5 text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-colors duration-500 ${activeTab === tab ? 'text-cyan-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Sliding Content Area */}
        <div className="flex-1 overflow-hidden relative">
          <div
            className="h-full flex transition-transform duration-700 cubic-bezier(0.16, 1, 0.3, 1)"
            style={{ transform: `translateX(${activeTab === 'specs' ? '0%' : activeTab === 'neural' ? '-100%' : '-200%'})` }}
          >
            {/* Specs View */}
            <div className="w-full h-full shrink-0 overflow-y-auto px-6 md:px-8 pb-6 md:pb-8 custom-scrollbar">
              <div className="space-y-4 md:space-y-6">
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div className="glass p-4 md:p-5 rounded-2xl border border-white/5">
                    <span className="text-[9px] md:text-[10px] text-slate-500 uppercase font-bold tracking-widest block mb-1">Architecture</span>
                    <div className="text-base md:text-xl font-bold text-slate-100 flex items-center gap-2">
                      <Cpu size={14} className="text-slate-400" />
                      <span className="capitalize truncate">{model.category}</span>
                    </div>
                  </div>
                  <div className="glass p-4 md:p-5 rounded-2xl border border-white/5">
                    <span className="text-[9px] md:text-[10px] text-slate-500 uppercase font-bold tracking-widest block mb-1">Power Index</span>
                    <div className="text-base md:text-xl font-bold neon-text" style={{ color: model.color }}>{model.power}.0</div>
                  </div>
                </div>

                <div className="glass p-4 md:p-5 rounded-2xl border border-white/5">
                  <div className="flex justify-between items-center mb-3 md:mb-4">
                    <span className="text-[9px] md:text-[10px] text-slate-500 uppercase font-bold tracking-widest">Memory</span>
                    <span className="text-[9px] md:text-[10px] font-mono text-slate-400">128 / 256 GB</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" style={{ width: '52%' }} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 md:gap-3">
                  {[
                    { label: 'Latency', val: '12ms', icon: Zap },
                    { label: 'Load', val: '24%', icon: Activity },
                    { label: 'Uptime', val: '99%', icon: Gauge }
                  ].map((stat, i) => (
                    <div key={i} className="glass p-2 md:p-3 rounded-xl border border-white/5 text-center">
                      <stat.icon size={12} className="mx-auto mb-1 text-slate-500" />
                      <div className="text-[10px] md:text-xs font-bold text-slate-200">{stat.val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Neural View */}
            <div className="w-full h-full shrink-0 overflow-y-auto px-6 md:px-8 pb-6 md:pb-8 custom-scrollbar">
              <div className="space-y-4 md:space-y-6">
                <div className="glass p-4 md:p-6 rounded-2xl border border-white/5 relative overflow-hidden">
                  <h3 className="text-[9px] md:text-xs font-bold text-cyan-400 uppercase tracking-widest mb-3 md:mb-4">Neural Signature</h3>
                  <div className="font-mono text-[9px] md:text-[10px] leading-relaxed text-slate-500 break-all bg-black/20 p-3 md:p-4 rounded-xl border border-white/5">
                    0x74 0x68 0x69 0x73 0x20 0x69 0x73 0x20 0x61 0x20 0x6E 0x65 0x75 0x72 0x61 0x6C
                  </div>
                </div>
                <div className="space-y-2 md:space-y-3">
                  <div className="text-[9px] md:text-[10px] text-slate-500 uppercase font-bold tracking-widest">Active Synapses</div>
                  <div className="flex flex-wrap gap-1.5 md:gap-2">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <div key={i} className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${Math.random() > 0.3 ? 'bg-cyan-500/50' : 'bg-white/5'}`} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Status View */}
            <div className="w-full h-full shrink-0 overflow-y-auto px-6 md:px-8 pb-6 md:pb-8 custom-scrollbar">
              <div className="space-y-2 md:space-y-4">
                {[
                  { label: 'Neural Mesh', status: 'Optimal' },
                  { label: 'Data Stream', status: 'Encrypted' },
                  { label: 'Security Layer', status: 'Active' },
                  { label: 'Sync State', status: 'Sync' }
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center glass p-3 md:p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] md:text-xs font-medium text-slate-300">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] md:text-[10px] font-bold text-cyan-400 uppercase tracking-widest">{item.status}</span>
                      <div className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-cyan-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-6 md:p-8 pt-0 shrink-0">
          <button onClick={() => { onLaunch(model); handleClose(); }}
            className="w-full flex items-center justify-center gap-3 py-3 md:py-4 rounded-2xl text-xs md:text-sm font-black transition-all duration-300
              bg-white/5 border border-white/10 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-400 group uppercase tracking-widest">
            <Power size={18} className="md:w-5 md:h-5" />
            <span>Initialize</span>
          </button>
        </div>
      </div>
    </div>
  );
}



/* ═══════════════════════════════════════════
   COMPONENT — Toast Container
   ═══════════════════════════════════════════ */
function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast-item ${toast.isClosing ? 'exit' : ''}`}>
          <div className="shrink-0">
            {toast.type === 'alert' && <AlertCircle size={18} className="text-red-400" />}
            {toast.type === 'success' && <CheckCircle2 size={18} className="text-green-400" />}
            {toast.type === 'system' && <Info size={18} className="text-cyan-400" />}
          </div>
          <div className="flex flex-col">
            <span className={`text-xs font-black uppercase tracking-widest ${toast.type === 'alert' ? 'text-red-400' : toast.type === 'success' ? 'text-green-400' : 'text-cyan-400'}`}>
              {toast.title}
            </span>
            <span className="text-[10px] text-slate-400 truncate max-w-[200px]">{toast.desc}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════ */
export default function App() {
  const [models] = useState(INITIAL_MODELS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedModel, setSelectedModel] = useState(models[0]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState('models');
  const [isLaunching, setIsLaunching] = useState(false);
  const [previewModel, setPreviewModel] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { logs, addLog } = useTerminalLogs(isLaunching);

  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  // Toast manager
  const showToast = useCallback((notif) => {
    const id = Date.now();
    const newToast = { ...notif, id, isClosing: false };
    setToasts(prev => [...prev, newToast]);

    // Auto-close toast
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, isClosing: true } : t));
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 500);
    }, 4000);

    playNotificationSound(notif.type);
  }, []);

  // Notification generator
  useEffect(() => {
    const interval = setInterval(() => {
      const templates = [
        { title: 'Security Alert', desc: 'Neural firewall bypassed block on port 443.', type: 'alert' },
        { title: 'Sync Success', desc: 'Distributed weights converged in node-4.', type: 'success' },
        { title: 'System Info', desc: 'New model architecture detected in registry.', type: 'system' },
        { title: 'Resource Peak', desc: 'GPU cluster load peaked at 99.8%.', type: 'alert' }
      ];

      setNotifications(prev => {
        if (prev.length >= 5) return prev;
        const t = templates[Math.floor(Math.random() * templates.length)];
        const notif = { ...t, id: Date.now(), time: 'Just now', read: false };
        showToast(notif);
        return [notif, ...prev];
      });
    }, 20000);
    return () => clearInterval(interval);
  }, [showToast]);

  const filteredModels = selectedCategory === 'all'
    ? models
    : models.filter(m => m.category === selectedCategory);

  const handleLaunch = useCallback((model) => {
    if (isLaunching) return;
    setIsLaunching(true);

    // Play sequence sounds
    const stopBeeps = playBootSequenceBeeps();

    // Boot sequence messages
    const sequence = [
      { text: `[SYS] INITIATING SECURE HANDSHAKE WITH ${model.name.toUpperCase()}`, delay: 100 },
      { text: `[NET] Bypassing firewall protocols...`, delay: 300 },
      { text: `[MEM] Allocating 128GB VRAM buffer... [OK]`, delay: 600 },
      { text: `[CPU] Synching neural weights across cluster...`, delay: 900 },
      { text: `[SYS] Decrypting model parameters... 24%`, delay: 1200 },
      { text: `[SYS] Decrypting model parameters... 89%`, delay: 1400 },
      { text: `[SYS] Decrypting model parameters... 100% [OK]`, delay: 1500 },
      { text: `[NET] Establishing WebSocket telemetry stream...`, delay: 1800 },
      { text: `[SYS] IGNITION SEQUENCE COMMENCING...`, delay: 2100 }
    ];

    sequence.forEach((item) => {
      setTimeout(() => {
        addLog(item.text, 'system', 'launch-log-glitch');
      }, item.delay);
    });

    // Final Success Step
    setTimeout(() => {
      stopBeeps();
      playSuccessSound();
      addLog(`[SUCCESS] AGENT ${model.name.toUpperCase()} LAUNCHED SUCCESSFULLY. CONNECTION ESTABLISHED.`, 'success', 'launch-success-text');
      setSelectedModel(model);

      // Close terminal after a delay
      setTimeout(() => {
        setIsLaunching(false);
      }, 4000);
    }, 2600);

  }, [isLaunching, addLog]);

  return (
    <div className="flex h-screen w-screen bg-dark-900 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(p => !p)}
        activeView={activeView}
        onChangeView={setActiveView}
      />

      {/* Sidebar - Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm transition-all" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="drawer-content h-full" onClick={e => e.stopPropagation()}>
            <Sidebar
              collapsed={false}
              activeView={activeView}
              onChangeView={setActiveView}
              isMobile={true}
              onClose={() => setIsMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <Header
          selectedModel={selectedModel}
          models={models}
          notifications={notifications}
          setNotifications={setNotifications}
          onMenuToggle={() => setIsMobileMenuOpen(true)}
        />

        {/* Content Area */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden px-4 md:px-5">
          {activeView === 'models' ? (
            <>
              {/* Category Tabs */}
              <CategoryTabs active={selectedCategory} onChange={setSelectedCategory} models={models} />

              {/* Model Cards Grid */}
              <div className="flex-1 overflow-y-auto pb-4 pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  {filteredModels.map((model, i) => (
                    <ModelCard
                      key={model.id}
                      model={model}
                      index={i}
                      onLaunch={handleLaunch}
                      onPreview={setPreviewModel}
                      isSelected={selectedModel?.id === model.id}
                    />
                  ))}
                </div>
              </div>
            </>
          ) : (
            <PlaceholderView viewId={activeView} />
          )}
        </main>

        {/* Terminal */}
        <div className="hidden md:flex flex-col">
          <TerminalPanel logs={logs} isExpanded={isLaunching} />
        </div>
      </div>

      {/* Preview Modal */}
      <PreviewModal
        model={previewModel}
        onClose={() => setPreviewModel(null)}
        onLaunch={handleLaunch}
      />

      {/* Toast System */}
      <ToastContainer toasts={toasts} />
    </div>
  );
}
