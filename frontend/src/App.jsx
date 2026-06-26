import React, { useState, useEffect } from 'react';
import { 
  useFitCommit, 
  formatGen 
} from './useFitCommit';
import { 
  Activity, 
  ShieldAlert, 
  Award, 
  AlertTriangle, 
  CheckCircle,
  HelpCircle,
  Zap,
  TrendingUp,
  Cpu,
  Trophy,
  Dumbbell
} from 'lucide-react';

export default function App() {
  const {
    address,
    glAccount,
    challenges,
    contractBalance,
    slashedPool,
    loading,
    error,
    txHash,
    txStatus,
    connectWallet,
    fetchChallengesState,
    stakeChallenge,
    submitProof,
    contractAddress
  } = useFitCommit();

  // Watch console active tab: ARENA (Staking), HUD (Diagnostics), FILE (History)
  const [activeTab, setActiveTab] = useState('ARENA');
  const [selectedChallengeId, setSelectedChallengeId] = useState(null);

  // Forms
  const [stakeInput, setStakeInput] = useState('10.0');
  const [workoutUrlInput, setWorkoutUrlInput] = useState('');

  const selectedChallenge = challenges.find(c => Number(c.id) === Number(selectedChallengeId));

  // Auto select first challenge on mount
  useEffect(() => {
    if (challenges.length > 0 && selectedChallengeId === null) {
      setSelectedChallengeId(challenges[0].id);
    }
  }, [challenges, selectedChallengeId]);

  const handleStakeChallenge = async (e) => {
    e.preventDefault();
    if (!stakeInput) return;
    try {
      await stakeChallenge(stakeInput);
      setStakeInput('10.0');
      // Select the newly created challenge and switch to diagnostics to claim
      setSelectedChallengeId(0);
      setActiveTab('HUD');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!workoutUrlInput || selectedChallengeId === null) return;
    try {
      await submitProof(selectedChallengeId, workoutUrlInput);
      setWorkoutUrlInput('');
    } catch (err) {
      console.error(err);
    }
  };

  // Switch view helper
  const loadChallengeIntoHud = (cid) => {
    setSelectedChallengeId(cid);
    setActiveTab('HUD');
  };

  return (
    <div className="console-card">
      {/* Loading overlay */}
      {loading && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(9, 9, 13, 0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 100, border: '4px solid var(--border-volt)' }}>
          <Activity size={60} color="var(--border-volt)" style={{ animation: 'blip-pulse-active 1s infinite alternate' }} />
          <h2 style={{ fontFamily: 'var(--font-sports)', fontSize: '36px', color: '#fff', marginTop: '16px', letterSpacing: '2px' }}>
            [ RUNNING BIOMETRIC CHECK ]
          </h2>
          <p style={{ color: '#80809b', marginTop: '8px', fontSize: '12px', maxWidth: '500px', textAlign: 'center', lineHeight: '18px', padding: '0 20px' }}>
            {txStatus || 'Auditing Strava pace matrices. Scraping Garmin heart rate logs...'}
          </p>
          {txHash && (
            <div style={{ marginTop: '14px', fontSize: '10px', color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)' }}>
              TX: {txHash.slice(0, 20)}...{txHash.slice(-20)}
            </div>
          )}
        </div>
      )}

      {/* WATCH CONSOLE HEADER */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={24} color="var(--border-volt)" />
            <h1 style={{ fontFamily: 'var(--font-race)', fontSize: '24px', letterSpacing: '-0.5px', color: '#fff', lineHeight: '24px' }}>
              FITCOMMIT
            </h1>
          </div>
          <span style={{ fontSize: '9px', color: '#80809b', letterSpacing: '1px', textTransform: 'uppercase' }}>
            PROOF-OF-SWEAT ATHLETIC ESCROW
          </span>
        </div>

        <div>
          {address ? (
            <button 
              onClick={connectWallet} 
              className="watch-button" 
              style={{ fontSize: '14px', padding: '4px 10px', background: '#111', borderColor: 'var(--border-volt-dim)', color: 'var(--border-volt)' }}
            >
              ID: {address.slice(0, 6)}...{address.slice(-4)}
            </button>
          ) : (
            <button 
              onClick={connectWallet} 
              className="watch-button" 
              style={{ fontSize: '14px', padding: '4px 10px', background: 'var(--border-volt)', color: '#000', borderColor: 'var(--border-volt)' }}
            >
              AUTHENTICATE ATHLETE
            </button>
          )}
        </div>
      </header>

      {/* EKG WAVE SCROLLER ANIMATION */}
      <div className="ekg-panel">
        <svg className="ekg-svg" viewBox="0 0 600 60">
          <path d="M 0 30 L 100 30 L 110 15 L 120 45 L 130 5 L 140 55 L 150 30 L 250 30 L 260 15 L 270 45 L 280 5 L 290 55 L 300 30 L 400 30 L 410 15 L 420 45 L 430 5 L 440 55 L 450 30 L 600 30" />
        </svg>
      </div>

      {/* NO WALLET PROMPT */}
      {!address ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#09090d', border: '1px solid #1f1f2e' }}>
          <ShieldAlert size={48} color="var(--crimson-red)" style={{ margin: '0 auto 16px auto' }} />
          <h2 style={{ fontFamily: 'var(--font-sports)', fontSize: '28px', color: '#fff', marginBottom: '8px' }}>
            AUTHENTICATION REQUIRES CONNECT
          </h2>
          <p style={{ color: '#80809b', maxWidth: '500px', margin: '0 auto 20px auto', fontSize: '12px', lineHeight: '18px' }}>
            Decentralized biometric checks verify physical sweat. Link MetaMask to claim and distribute rewards.
          </p>
          <button onClick={connectWallet} className="watch-button" style={{ background: 'var(--border-volt)', color: '#000', borderColor: 'var(--border-volt)', padding: '10px 24px' }}>
            CONNECT ATHLETE PROFILE
          </button>
        </div>
      ) : (
        <div>
          {/* WATCH BUTTON PANEL (TABS) */}
          <div className="watch-button-panel">
            <button 
              onClick={() => setActiveTab('ARENA')} 
              className={`watch-button ${activeTab === 'ARENA' ? 'active' : ''}`}
            >
              1. STAKE ARENA
            </button>
            <button 
              onClick={() => {
                setActiveTab('HUD');
                fetchChallengesState();
              }} 
              className={`watch-button ${activeTab === 'HUD' ? 'active' : ''}`}
            >
              2. DIAGNOSTIC HUD
            </button>
            <button 
              onClick={() => {
                setActiveTab('FILE');
                fetchChallengesState();
              }} 
              className={`watch-button ${activeTab === 'FILE' ? 'active' : ''}`}
            >
              3. ATHLETE FILE ({challenges.length})
            </button>
          </div>

          {/* VIEW 1: STAKE ARENA */}
          {activeTab === 'ARENA' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div style={{ background: '#0d0d12', padding: '16px', border: '1px solid #1c1c28' }}>
                  <div className="hud-label">ESCROW DEPOSIT MATRIX</div>
                  <div className="hud-value" style={{ color: 'var(--neon-cyan)' }}>
                    {formatGen(contractBalance)} <span style={{ fontSize: '20px' }}>GEN</span>
                  </div>
                </div>
                <div style={{ background: '#0d0d12', padding: '16px', border: '1px solid #1c1c28' }}>
                  <div className="hud-label">REF REWARD POOL</div>
                  <div className="hud-value" style={{ color: 'var(--energetic-green)' }}>
                    {formatGen(slashedPool)} <span style={{ fontSize: '20px' }}>GEN</span>
                  </div>
                </div>
              </div>

              <div style={{ background: '#09090d', border: '1px solid #1a1a24', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <Dumbbell size={18} color="var(--border-volt)" />
                  <h4 style={{ fontFamily: 'var(--font-sports)', fontSize: '22px', color: '#fff', margin: 0 }}>
                    STAKE ARENA COMMITMENT
                  </h4>
                </div>
                <p style={{ fontSize: '11px', color: '#80809b', lineHeight: '16px', marginBottom: '20px' }}>
                  Stake native GEN tokens to lock your workout challenge. Once you finish your exercise, submit your Strava or Garmin data text link. Cheating (impossible speed, no heart rate deviation) slashes your stake to the reward pool. Successful workouts release your stake plus a reward bonus from cheaters.
                </p>

                <form onSubmit={handleStakeChallenge}>
                  <div className="tech-input-group" style={{ marginBottom: '20px' }}>
                    <label className="hud-label" style={{ marginBottom: '6px', display: 'block' }}>STAKING LOCK AMOUNT (GEN)</label>
                    <input 
                      type="number" 
                      step="0.001" 
                      min="0.001"
                      placeholder="10.0" 
                      value={stakeInput}
                      onChange={(e) => setStakeInput(e.target.value)}
                      className="sports-input-field"
                      required
                    />
                  </div>
                  <button type="submit" className="watch-button active" style={{ width: '100%', fontSize: '26px' }}>
                    ENGAGE CHALLENGE LOCK
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW 2: DIAGNOSTIC HUD */}
          {activeTab === 'HUD' && (
            <div>
              {selectedChallenge ? (
                <div>
                  
                  {/* Referee Card Stamps */}
                  {selectedChallenge.status === 'SLASHED' && (
                    <div className="referee-card-stamp stamp-red-card">
                      [ RED CARD: CHEAT DETECTED ]
                    </div>
                  )}
                  {selectedChallenge.status === 'VERIFIED' && (
                    <div className="referee-card-stamp stamp-green-card">
                      [ GREEN CARD: GOAL ACHIEVED ]
                    </div>
                  )}
                  {selectedChallenge.status === 'FAILED' && (
                    <div className="referee-card-stamp stamp-red-card" style={{ borderColor: '#666', color: '#666', background: 'transparent' }}>
                      [ PROCESS FAILURE ]
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '24px', alignItems: 'center', background: '#09090d', border: '1px solid #1c1c28', padding: '20px' }}>
                    
                    {/* Concentric Cadence Dial */}
                    <div className="biometric-dial-wrap">
                      <div className="biometric-dial-glowing-ring" />
                      <div className="biometric-dial-value">
                        {selectedChallenge.cheat_probability > 0 ? (
                          <span style={{ color: selectedChallenge.is_verified ? 'var(--energetic-green)' : 'var(--crimson-red)' }}>
                            {selectedChallenge.cheat_probability}%
                          </span>
                        ) : (
                          <span style={{ color: 'var(--neon-cyan)' }}>ACTIVE</span>
                        )}
                        <div style={{ fontSize: '10px', color: '#80809b', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' }}>
                          {selectedChallenge.cheat_probability > 0 ? 'SCANNED FRAUD' : 'MONITORING'}
                        </div>
                      </div>
                    </div>

                    {/* Telemetry metadata */}
                    <div style={{ fontSize: '11px', display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px 16px' }}>
                      <span style={{ color: '#80809b' }}>BIB REFERENCE:</span>
                      <span style={{ color: '#fff', fontWeight: 'bold' }}>BIB #00{selectedChallenge.id}</span>

                      <span style={{ color: '#80809b' }}>ATHLETE ID:</span>
                      <span style={{ fontSize: '10px' }}>{selectedChallenge.athlete.slice(0, 20)}...</span>

                      <span style={{ color: '#80809b' }}>STAKED VALUE:</span>
                      <span style={{ color: 'var(--border-volt)', fontWeight: 'bold' }}>{formatGen(selectedChallenge.stake)} GEN</span>

                      <span style={{ color: '#80809b' }}>TELEMETRY STATUS:</span>
                      <span style={{ fontWeight: 'bold', color: selectedChallenge.status === 'VERIFIED' ? 'var(--energetic-green)' : selectedChallenge.status === 'SLASHED' ? 'var(--crimson-red)' : 'var(--neon-cyan)' }}>
                        {selectedChallenge.status}
                      </span>
                    </div>

                  </div>

                  {/* Cheat Probability Scanner bar */}
                  {selectedChallenge.cheat_probability > 0 && (
                    <div className="cheat-scanner-meter">
                      <div className="cheat-scanner-header">
                        <span>BIOMETRIC ANOMALY PROBABILITY</span>
                        <span>{selectedChallenge.cheat_probability}%</span>
                      </div>
                      <div className="cheat-scanner-bar">
                        <div 
                          className="cheat-scanner-fill" 
                          style={{ 
                            width: `${selectedChallenge.cheat_probability}%`, 
                            backgroundColor: selectedChallenge.is_verified ? 'var(--energetic-green)' : 'var(--crimson-red)' 
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Coach's post mortem report */}
                  {selectedChallenge.referee_analysis && (
                    <div className="coach-decree-card">
                      <div className="coach-title-ticker">
                        ⚖️ Referee Biometric Audit Report
                      </div>
                      <div style={{ fontSize: '13px', lineHeight: '20px', fontStyle: 'italic', color: '#cfd4dc' }}>
                        "{selectedChallenge.referee_analysis}"
                      </div>
                      {selectedChallenge.workout_url && (
                        <div style={{ marginTop: '12px', fontSize: '11px', borderTop: '1px dashed #1c1c28', paddingTop: '8px' }}>
                          <span style={{ color: '#80809b' }}>SCANNED SPORTS LOGS: </span>
                          <a 
                            href={selectedChallenge.workout_url} 
                            target="_blank" 
                            rel="noreferrer" 
                            style={{ color: 'var(--neon-cyan)', textDecoration: 'underline' }}
                          >
                            Open Telemetry URL
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action panel */}
                  <div style={{ marginTop: '24px' }}>
                    {selectedChallenge.status === 'ACTIVE' ? (
                      <div style={{ border: '1px dashed var(--border-volt)', padding: '16px', background: 'rgba(204, 255, 0, 0.02)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                          <Trophy size={16} color="var(--border-volt)" />
                          <h4 style={{ fontFamily: 'var(--font-sports)', fontSize: '20px', color: '#fff', margin: 0 }}>
                            CLAIM STAKE REFUND & REWARD
                          </h4>
                        </div>
                        <p style={{ fontSize: '11px', color: '#80809b', lineHeight: '16px', marginBottom: '16px' }}>
                          Submit the Strava public activity page, Garmin text telemetry, or GPX log URL. The AI Biometric Referee will extract metrics and execute consensus.
                        </p>
                        <form onSubmit={handleSubmitProof} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <input 
                            type="url" 
                            placeholder="https://gist.github.com/athlete/workout-telemetry" 
                            value={workoutUrlInput}
                            onChange={(e) => setWorkoutUrlInput(e.target.value)}
                            className="sports-input-field"
                            required
                          />
                          <button type="submit" className="watch-button active" style={{ fontSize: '20px' }}>
                            SUBMIT FOR BIOMETRIC AUDIT
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div style={{ background: '#0d0d12', border: '1px solid #1c1c28', padding: '14px', textAlign: 'center', color: '#80809b', fontSize: '11px' }}>
                        Biometric check settled. Stake status finalized.
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#80809b', fontSize: '12px' }}>
                  No challenge selected. Load an active record from the Athlete File or lock a new one in the Stake Arena.
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: ATHLETE FILE */}
          {activeTab === 'FILE' && (
            <div>
              <h4 style={{ fontFamily: 'var(--font-sports)', fontSize: '24px', color: '#fff', borderBottom: '1px solid #1c1c28', paddingBottom: '10px', marginBottom: '16px' }}>
                COMPLETED RACING BIBS
              </h4>
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {challenges.length > 0 ? (
                  challenges.map((challenge) => {
                    let ticketClass = '';
                    if (challenge.status === 'VERIFIED') ticketClass = 'ticket-verified';
                    if (challenge.status === 'SLASHED') ticketClass = 'ticket-slashed';

                    return (
                      <div 
                        key={challenge.id}
                        className={`race-bib-ticket ${ticketClass}`}
                        onClick={() => loadChallengeIntoHud(challenge.id)}
                      >
                        <div>
                          <div style={{ fontSize: '14px', color: '#111', fontWeight: 'bold' }}>
                            CHALLENGE #{challenge.id}
                          </div>
                          <div style={{ fontSize: '11px', color: '#444', fontFamily: 'var(--font-mono)' }}>
                            STAKE: {formatGen(challenge.stake)} GEN
                          </div>
                        </div>
                        <div className="race-bib-number">
                          BIB-0{challenge.id}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: '#80809b', fontSize: '12px' }}>
                    No completed challenges found in history logs.
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      )}

      {/* FOOTER SYSTEM MONITOR LOG */}
      <footer className="watch-crt-log">
        <div className="watch-log-line">&gt; Initiating FitCommit Biometric Kernel v0.2.16...</div>
        <div className="watch-log-line">&gt; Connected to GenLayer StudioNet node pool.</div>
        {txStatus && <div className="watch-log-line" style={{ color: 'var(--neon-cyan)' }}>&gt; [REF STATUS] {txStatus}</div>}
        {txHash && <div className="watch-log-line">&gt; [TX TRANSMITTED] {txHash}</div>}
        <div className="watch-log-line">&gt; Biometric diagnostic engine online.</div>
      </footer>
    </div>
  );
}
