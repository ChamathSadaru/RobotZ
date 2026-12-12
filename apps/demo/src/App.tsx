import { useMemo, useState } from 'react';
import { RoboTourProvider, useRoboTour, type RoboStep } from 'robotz';
import 'robotz/styles.css';
import { MOCK_CLASSES, type LmsClass } from './data/mockClasses';

const TOUR_STORAGE_KEY = 'robo_guide_lms_demo_seen_v1';

// Tiny silent/chime WAV Data URI so the optional audioUrl + mute/replay controls work offline
const DEMO_CHIME_AUDIO_URL =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function LmsDashboard({
  selectedClass,
  onSelectClass,
  onCloseModal,
  onSlipUploaded,
  toastMessage,
}: {
  selectedClass: LmsClass | null;
  onSelectClass: (cls: LmsClass) => void;
  onCloseModal: () => void;
  onSlipUploaded: () => void;
  toastMessage: string | null;
}) {
  const { isTourActive, startTour } = useRoboTour();

  // Real student starts with 0 enrolled classes; during the tour we inject MOCK_CLASSES
  const realClasses: LmsClass[] = [];
  const displayedClasses = isTourActive ? MOCK_CLASSES : realClasses;

  const handleResetFirstTime = () => {
    window.localStorage.removeItem(TOUR_STORAGE_KEY);
    startTour(0);
  };

  return (
    <div className="lms-shell">
      {toastMessage && <div className="toast-banner">{toastMessage}</div>}

      <header id="lms-header" className="lms-header">
        <div className="lms-brand">
          <div className="lms-logo">RG</div>
          <div>
            <h1 className="lms-title">RoboGuide LMS — ශිෂ්‍ය පුවරුව</h1>
            <p className="lms-subtitle">
              robotz Interactive Onboarding Playground
            </p>
          </div>
        </div>

        <div className="lms-header-actions">
          <button type="button" className="btn-outline" onClick={handleResetFirstTime}>
            Reset First-Time Tour
          </button>
          <button type="button" className="btn-accent" onClick={() => startTour(0)}>
            මගපෙන්වීම අරඹන්න
          </button>
        </div>
      </header>

      {isTourActive && (
        <div className="sandbox-banner">
          <span>
            🧪 Sandbox Mode Active: පුහුණු වීම සඳහා තාවකාලික පන්ති (Mock Data) පෙන්වයි.
          </span>
          <span>Real DB unaffected</span>
        </div>
      )}

      <h2 className="section-heading">මගේ පන්ති (My Classes)</h2>

      {displayedClasses.length === 0 ? (
        <div className="empty-state">
          <h3>තවමත් පන්ති කිසිවක් නැත (No Enrolled Classes)</h3>
          <p>
            පද්ධතිය භාවිතා කරන ආකාරය ඉගෙන ගැනීමට පහළ ඇති &ldquo;උදව් ඕනද?&rdquo; බොත්තම ඔබන්න.
          </p>
          <button type="button" className="btn-accent" onClick={() => startTour(0)}>
            පුහුණු මගපෙන්වීම අරඹන්න →
          </button>
        </div>
      ) : (
        <div className="class-grid">
          {displayedClasses.map((cls, index) => (
            <article key={cls.id} id={`mock-class-card-${index}`} className="class-card">
              <div>
                <span className="class-badge">{cls.grade}</span>
                <h3 className="class-title">{cls.subject}</h3>
                <p className="class-meta">
                  ගුරුවරයා: <strong>{cls.teacher}</strong>
                  <br />
                  වේලාව: {cls.schedule}
                </p>
              </div>
              <div className="class-footer">
                <span className="class-fee">{cls.fee}</span>
                <button
                  type="button"
                  id={`join-class-btn-${index}`}
                  className="btn-accent"
                  onClick={() => onSelectClass(cls)}
                >
                  පන්තියට එක්වන්න
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedClass && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3>{selectedClass.subject} — ගෙවීම් තහවුරු කිරීම</h3>
            <p>
              ඔබේ බැංකු තැන්පතු රිසිට්පත (Payment Slip) මෙතැනින් උඩුගත කර පන්තිය සක්‍රීය කරගන්න.
            </p>
            <div className="slip-dropzone">
              📄 <strong>sample-bank-slip.jpg</strong> (Demo Preview)
            </div>
            <div className="lms-header-actions" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn-outline" onClick={onCloseModal}>
                වසන්න
              </button>
              <button
                type="button"
                id="upload-slip-btn"
                className="btn-accent"
                onClick={onSlipUploaded}
              >
                බැංකු රිසිට්පත උඩුගත කරන්න
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function App() {
  const [selectedClass, setSelectedClass] = useState<LmsClass | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  };

  const steps: RoboStep[] = useMemo(
    () => [
      {
        target: '#lms-header',
        title: 'ආයුබෝවන්! 👋',
        text: 'ඔබේ නව ඉගෙනුම් ස්ථානයට සාදරයෙන් පිළිගනිමු! අපි ක්‍රමවත්ව පන්තියකට සම්බන්ධ වන ආකාරය බලමු.',
        placement: 'bottom',
      },
      {
        target: '#mock-class-card-0',
        title: 'පන්ති තෝරාගැනීම',
        text: 'මෙතැන ඔබට අදාළ විෂය කොටස් සහ කාලසටහන් සියල්ල පහසුවෙන් බලාගත හැකියි.',
        placement: 'right',
      },
      {
        target: '#join-class-btn-0',
        title: 'පන්තියට එක්වන්න',
        text: 'දැන් ඔබම උත්සාහ කරන්න! ඉදිරියට යාමට "පන්තියට එක්වන්න" බොත්තම click කරන්න.',
        placement: 'top',
        waitForAction: true,
      },
      {
        target: '#upload-slip-btn',
        title: 'රිසිට්පත උඩුගත කිරීම',
        text: 'අවසාන පියවර ලෙස "බැංකු රිසිට්පත උඩුගත කරන්න" බොත්තම click කර පුහුණුව අවසන් කරන්න!',
        audioUrl: DEMO_CHIME_AUDIO_URL,
        placement: 'bottom',
        waitForAction: true,
      },
    ],
    [],
  );

  return (
    <RoboTourProvider
      steps={steps}
      themeColor="#06b6d4"
      storageKey={TOUR_STORAGE_KEY}
      autoStart
      triggerLabel="උදව් ඕනද?"
      onComplete={() => {
        setSelectedClass(null);
        showToast('🎉 සුබපැතුම්! ඔබ පුහුණු මගපෙන්වීම සාර්ථකව අවසන් කළා.');
      }}
      onSkip={() => {
        setSelectedClass(null);
      }}
    >
      <LmsDashboard
        selectedClass={selectedClass}
        onSelectClass={setSelectedClass}
        onCloseModal={() => setSelectedClass(null)}
        onSlipUploaded={() => {
          setSelectedClass(null);
          showToast('✅ Demo Slip උඩුගත කිරීම සාර්ථකයි!');
        }}
        toastMessage={toastMessage}
      />
    </RoboTourProvider>
  );
}

export default App;
