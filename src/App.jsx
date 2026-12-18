import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import JourneyHUD from './components/JourneyHUD';
import SoundDock from './components/SoundDock';
import Home from './pages/Home';
import Work from './pages/Work';
import Persona from './pages/Persona';
import Skills from './pages/Skills';
import Credentials from './pages/Credentials';
import Kiro from './pages/Kiro';

const Scene3D = lazy(() => import('./components/Scene3D'));

function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();

  return (
    <div className="app-root min-h-screen flex flex-col">
      <ScrollReset />
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
      <Navbar />
      <JourneyHUD />

      <main className="flex-grow page-stage" key={pathname}>
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<Work />} />
              <Route path="/about" element={<Persona />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/credentials" element={<Credentials />} />
              <Route path="/kiro" element={<Kiro />} />
              <Route path="/buy" element={<Home />} />
              <Route path="/gallery" element={<Work />} />
              <Route path="/spectrum" element={<Skills />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />
      <SoundDock />
    </div>
  );
}
