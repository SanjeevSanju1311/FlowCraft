import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Bot } from 'lucide-react';
import Home from './pages/Home';
import About from './pages/About';
import Templates from './pages/Templates';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import Help from './pages/Help';
import Privacy from './pages/Privacy';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/ToastContainer';
import { LocalAssistantDrawer } from './components/assistant/LocalAssistantDrawer';
import { useAppStore } from './store/appStore';

function ScrollToTopAndHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash]);

  return null;
}

function FloatingAssistantTrigger() {
  const { pathname } = useLocation();
  const toggleAssistant = useAppStore((s) => s.toggleAssistant);
  const assistantOpen = useAppStore((s) => s.assistantOpen);

  // Editor already has a dedicated AI Assistant button right in the top toolbar
  if (pathname.startsWith('/editor') || assistantOpen) return null;

  return (
    <motion.button
      type="button"
      onClick={toggleAssistant}
      initial={{ opacity: 0, y: 12, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Open AI Assistant"
      title="FlowCraft AI Assistant"
      className="fc-btn-primary fixed bottom-16 right-6 z-60 inline-flex items-center justify-center w-12 h-12 rounded-full shadow-[0_14px_34px_-8px_rgba(18,19,22,0.45)]"
    >
      <span className="absolute top-2.5 right-2.5 flex h-2 w-2" aria-hidden="true">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8C9BFF] opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8C9BFF]" />
      </span>
      <Bot className="w-5 h-5 text-[#A5B4FC]" />
    </motion.button>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollToTopAndHash />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/editor" element={<Editor />} />
            <Route path="/editor/:id" element={<Editor />} />
            <Route path="/help" element={<Help />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <FloatingAssistantTrigger />
          <LocalAssistantDrawer />
          <ToastContainer />
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
