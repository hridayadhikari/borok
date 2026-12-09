import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import AlphabetGuide from './components/AlphabetGuide';
import LessonPath from './components/LessonPath';
import LessonView from './components/LessonView';
import FlashcardDeck from './components/FlashcardDeck';
import QuizEngine from './components/QuizEngine';
import SpacedRepetitionView from './components/SpacedRepetitionView';
import CountingClassifierTool from './components/CountingClassifierTool';
import DictionarySearch from './components/DictionarySearch';
import GrammarExplorer from './components/GrammarExplorer';
import CultureNotes from './components/CultureNotes';
import ProgressDashboard from './components/ProgressDashboard';
import AdminCMS from './components/AdminCMS';

import { driver } from 'driver.js';

import { lessonsData } from './data/lessonsData';
import { dictionaryData } from './data/dictionaryData';

export default function App() {
  // Check URL pathname for /admin access
  const checkIsAdminRoute = () => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const search = window.location.search.toLowerCase();
    return path === '/admin' || path === '/admin/' || hash === '#admin' || search.includes('admin=true');
  };

  // Navigation, Language & Modal State
  const [currentTab, setCurrentTab] = useState(() => {
    return checkIsAdminRoute() ? 'admin' : 'learn';
  });

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [activeQuizLesson, setActiveQuizLesson] = useState(null);
  const [lang, setLang] = useState('en');

  // Sync URL popstate / hash change for /admin route
  useEffect(() => {
    const handleLocationChange = () => {
      if (checkIsAdminRoute()) {
        setCurrentTab('admin');
      }
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Persistent User Progress State
  const [completedLessons, setCompletedLessons] = useState(() => {
    const saved = localStorage.getItem('kokborok_completed_lessons');
    return saved ? JSON.parse(saved) : [1]; // Lesson I unlocked by default
  });

  const [bookmarks, setBookmarks] = useState(() => {
    const saved = localStorage.getItem('kokborok_bookmarks');
    return saved ? JSON.parse(saved) : [];
  });

  const [srsData, setSrsData] = useState(() => {
    const saved = localStorage.getItem('kokborok_srs_data');
    return saved ? JSON.parse(saved) : {};
  });

  const [customDictData, setCustomDictData] = useState(() => {
    const saved = localStorage.getItem('kokborok_custom_dict');
    return saved ? JSON.parse(saved) : dictionaryData;
  });

  const [auditTrail, setAuditTrail] = useState(() => {
    const saved = localStorage.getItem('kokborok_audit_trail');
    return saved ? JSON.parse(saved) : [
      { action: 'SYSTEM_INIT', details: 'Kokborok preservation portal initialized with 28 lessons', timestamp: new Date().toLocaleString() }
    ];
  });

  // Persist state changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('kokborok_completed_lessons', JSON.stringify(completedLessons));
  }, [completedLessons]);

  useEffect(() => {
    localStorage.setItem('kokborok_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('kokborok_srs_data', JSON.stringify(srsData));
  }, [srsData]);


  useEffect(() => {
    localStorage.setItem('kokborok_custom_dict', JSON.stringify(customDictData));
  }, [customDictData]);

  useEffect(() => {
    localStorage.setItem('kokborok_audit_trail', JSON.stringify(auditTrail));
  }, [auditTrail]);

  // Audio Speech Pronunciation Engine (Supports Cloudinary audio & Web Speech API fallback)
  const handleSpeak = (textOrObj, audioUrlParam) => {
    let text = typeof textOrObj === 'string' ? textOrObj : (textOrObj?.text || textOrObj?.kokborok);
    let url = audioUrlParam || (typeof textOrObj === 'object' ? textOrObj?.audioUrl : null);

    const speakFallback = () => {
      if (!text) return;
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.85;
        utterance.pitch = 1.0;
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.includes('bn') || v.lang.includes('hi') || v.lang.includes('en-IN'));
        if (preferredVoice) utterance.voice = preferredVoice;
        window.speechSynthesis.speak(utterance);
      }
    };

    if (url) {
      const cleanUrl = url.trim();
      const audio = new Audio(cleanUrl);
      audio.preload = 'auto';

      let hasPlayed = false;

      audio.play().then(() => {
        hasPlayed = true;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      }).catch((err) => {
        console.warn('CDN Audio playback error, switching to WebSpeech fallback:', err);
        if (!hasPlayed) {
          speakFallback();
        }
      });

      audio.onerror = (e) => {
        console.warn('CDN Audio source failed to load:', cleanUrl, e);
        if (!hasPlayed) {
          speakFallback();
        }
      };

      return;
    }

    speakFallback();
  };


  // Toggle Lesson Completion
  const handleToggleCompleteLesson = (lessonId) => {
    if (completedLessons.includes(lessonId)) {
      setCompletedLessons(completedLessons.filter(id => id !== lessonId));
    } else {
      setCompletedLessons([...completedLessons, lessonId]);
    }
  };

  // Bookmark Word Toggle
  const handleToggleBookmark = (item) => {
    const exists = bookmarks.some(b => b.kokborok === item.kokborok);
    if (exists) {
      setBookmarks(bookmarks.filter(b => b.kokborok !== item.kokborok));
    } else {
      setBookmarks([...bookmarks, item]);
    }
  };

  // Record SRS Score
  const handleRecordScore = (word, isCorrect) => {
    setSrsData(prev => {
      const current = prev[word] || { correct: 0, incorrect: 0, lastReviewed: Date.now() };
      return {
        ...prev,
        [word]: {
          correct: isCorrect ? current.correct + 1 : current.correct,
          incorrect: !isCorrect ? current.incorrect + 1 : current.incorrect,
          lastReviewed: Date.now()
        }
      };
    });
  };

  // Add Audit Log Entry
  const handleAddAuditLog = (logEntry) => {
    setAuditTrail(prev => [logEntry, ...prev]);
  };

  // Handle Export Progress JSON
  const handleExportProgressData = () => {
    const exportObject = {
      completedLessons,
      bookmarks,
      srsData,
      exportedAt: new Date().toISOString()
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportObject, null, 2));
    const anchor = document.createElement('a');
    anchor.setAttribute("href", dataStr);
    anchor.setAttribute("download", `kokborok_user_progress_${Date.now()}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  // Handle Reset Progress
  const handleResetProgress = () => {
    if (window.confirm("Are you sure you want to reset all lesson progress and bookmarks?")) {
      setCompletedLessons([1]);
      setBookmarks([]);
      setSrsData({});
      localStorage.removeItem('kokborok_completed_lessons');
      localStorage.removeItem('kokborok_bookmarks');
      localStorage.removeItem('kokborok_srs_data');
    }
  };

  // Driver.js Guided Tour configuration
  const startDriverTour = () => {
    const driverObj = driver({
      showProgress: true,
      animate: true,
      allowClose: true,
      nextBtnText: 'Next →',
      prevBtnText: '← Back',
      doneBtnText: 'Get Started 🎉',
      showButtons: ['next', 'previous', 'close'],
      steps: [
        {
          popover: {
            title: '👋 Khulumkha!',
            description: 'Welcome to Borok — your interactive space to learn Kokborok language, culture, and dictionary.',
            nextBtnText: 'Start Tour →'
          }
        },
        {
          element: '[data-tour="nav-learn"]',
          popover: {
            title: '📚 Structured Lessons',
            description: 'Start your Kokborok journey through step-by-step interactive chapters.'
          }
        },
        {
          element: '[data-tour="nav-dictionary"]',
          popover: {
            title: '🔍 Kokborok Dictionary',
            description: 'Search hundreds of words with Bengali script, phonetics, audio pronunciation, and examples.'
          }
        },
        {
          element: '[data-tour="nav-practice"]',
          popover: {
            title: '🎴 Flashcards & Quizzes',
            description: 'Master Kokborok vocabulary through dynamic flashcards and interactive quizzes.'
          }
        }
      ]
    });
    driverObj.drive();
  };

  // Show initial tour modal to everyone on page load
  useEffect(() => {
    const timer = setTimeout(() => {
      startDriverTour();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Header Bar */}
      <Header
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setSelectedLesson(null);
          setCurrentTab(tab);
        }}
        lang={lang}
        setLang={setLang}
        completedCount={completedLessons.length}
        totalLessons={lessonsData.length}
        bookmarkedCount={bookmarks.length}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1 }}>
        {currentTab === 'learn' && selectedLesson ? (
          <LessonView
            lesson={selectedLesson}
            onBack={() => setSelectedLesson(null)}
            isCompleted={completedLessons.includes(selectedLesson.id)}
            onToggleComplete={handleToggleCompleteLesson}
            onSpeak={handleSpeak}
            onStartQuiz={(l) => {
              setActiveQuizLesson(l);
              setSelectedLesson(null);
              setCurrentTab('quiz');
            }}
            onBookmark={handleToggleBookmark}
            bookmarks={bookmarks}
            lang={lang}
          />
        ) : (
          <>
            {currentTab === 'learn' && (
              <LessonPath
                completedLessons={completedLessons}
                onSelectLesson={(lesson) => setSelectedLesson(lesson)}
                lang={lang}
              />
            )}

            {currentTab === 'practice' && (
              <FlashcardDeck
                onSpeak={handleSpeak}
                onBookmark={handleToggleBookmark}
                bookmarks={bookmarks}
                onRecordScore={handleRecordScore}
                lang={lang}
              />
            )}

            {currentTab === 'quiz' && (
              <QuizEngine
                lesson={activeQuizLesson}
                onSelectLesson={(lesson) => setActiveQuizLesson(lesson)}
                onCompleteQuiz={(score, total) => {
                  handleAddAuditLog({
                    action: 'QUIZ_COMPLETED',
                    details: `Completed quiz for ${activeQuizLesson ? `Chapter ${activeQuizLesson.number}` : 'All Chapters'} with score ${score}/${total}`,
                    timestamp: new Date().toLocaleString()
                  });
                }}
                onSpeak={handleSpeak}
                lang={lang}
              />
            )}

            {currentTab === 'srs' && (
              <SpacedRepetitionView
                srsData={srsData}
                onRecordScore={handleRecordScore}
                onSpeak={handleSpeak}
                lang={lang}
              />
            )}

            {currentTab === 'dictionary' && (
              <DictionarySearch
                onSpeak={handleSpeak}
                onBookmark={handleToggleBookmark}
                bookmarks={bookmarks}
                lang={lang}
              />
            )}

            {currentTab === 'grammar' && (
              <GrammarExplorer onSpeak={handleSpeak} />
            )}

            {currentTab === 'counting' && (
              <CountingClassifierTool onSpeak={handleSpeak} />
            )}

            {currentTab === 'script' && (
              <AlphabetGuide onSpeak={handleSpeak} />
            )}

            {currentTab === 'culture' && (
              <CultureNotes />
            )}

            {currentTab === 'progress' && (
              <ProgressDashboard
                completedLessons={completedLessons}
                totalLessons={lessonsData.length}
                bookmarks={bookmarks}
                onRemoveBookmark={(word) => setBookmarks(bookmarks.filter(b => b.kokborok !== word))}
                onResetProgress={handleResetProgress}
                onExportData={handleExportProgressData}
                onSpeak={handleSpeak}
                lang={lang}
              />
            )}

            {currentTab === 'admin' && (
              <AdminCMS
                lang={lang}
                customDictData={customDictData}
                onSaveDictData={(data) => setCustomDictData(data)}
                auditTrail={auditTrail}
                onAddAuditLog={handleAddAuditLog}
              />
            )}
          </>
        )}
      </main>

      {/* Footer Bar */}
      <Footer setTab={(tab) => { setSelectedLesson(null); setCurrentTab(tab); }} />

    </div>
  );
}
