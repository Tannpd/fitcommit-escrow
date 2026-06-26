import React, { useState, useEffect, useRef } from 'react';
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

  const [selectedChallengeId, setSelectedChallengeId] = useState(null);

  // Forms
  const [stakeInput, setStakeInput] = useState('10.0');
  const [workoutUrlInput, setWorkoutUrlInput] = useState('');

  // Live hacker terminal logs state
  const [logs, setLogs] = useState([
    'SYSTEM INITIALIZED // FITCOMMIT BIOMETRIC ESCROW v0.2.16',
    'ESTABLISHING CONNECTION PROTOCOL WITH STUDIONET NODE POOL...',
    'CONNECTIVITY VERIFIED. BOUND CONTRACT: 0xd04194B30B12B1D5fd7c2C2B9e01A6576c16291D',
    'BIOMETRIC DIAGNOSTIC ENGINE: ONLINE (STANDBY)',
    'AWAITING ATHLETE SIGNAL AND GEN STAKE DEPOSIT...'
  ]);

  const terminalEndRef = useRef(null);

  // Helper to add logs with timestamp
  const addLog = (message) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${time}] ${message}`]);
  };

  const selectedChallenge = challenges.find(c => Number(c.id) === Number(selectedChallengeId));

  // Auto-select first challenge when challenges load
  useEffect(() => {
    if (challenges.length > 0 && selectedChallengeId === null) {
      setSelectedChallengeId(challenges[0].id);
    }
  }, [challenges, selectedChallengeId]);

  // Log state updates
  useEffect(() => {
    if (address) {
      addLog(`[AUTH] Athlete wallet synchronized: ${address}`);
    } else {
      addLog('[AUTH] Athlete signature required. Connect wallet.');
    }
  }, [address]);

  useEffect(() => {
    if (txStatus) {
      addLog(`[TX STATUS] ${txStatus}`);
    }
  }, [txStatus]);

  useEffect(() => {
    if (txHash) {
      addLog(`[TX HASH] Transmitted hash: ${txHash}`);
    }
  }, [txHash]);

  // Handle transaction loading logs simulation
  useEffect(() => {
    let interval;
    if (loading) {
      const auditSteps = [
        'PARSING GPS TRACK COORDINATES (LAT/LONG)...',
        'EXTRACTING HEART RATE TELEMETRY LOGS (BPM)...',
        'VERIFYING INSTANTANEOUS PACE MATRICES...',
        'CHECKING VELOCITY THRESHOLDS (MAX CAP: 28.5 MPH)...',
        'RUNNING AI BIOMETRIC REFEREE CONSENSUS INTERFACE...',
        'SUBMITTING BOOLEAN RESOLUTION TO GENLAYER ORACLES...'
      ];
      let step = 0;
      interval = setInterval(() => {
        if (step < auditSteps.length) {
          addLog(`[AUDIT] ${auditSteps[step]}`);
          step++;
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Submit functions
  const handleStakeChallenge = async (e) => {
    e.preventDefault();
    if (!stakeInput) return;
    try {
      addLog(`[STAKE] Initiating commitment escrow lock: ${stakeInput} GEN`);
      await stakeChallenge(stakeInput);
      addLog(`[STAKE] Escrow transaction complete. Challenge locked.`);
      setStakeInput('10.0');
    } catch (err) {
      addLog(`[ERROR] Staking transaction aborted: ${err.message}`);
      console.error(err);
    }
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!workoutUrlInput || selectedChallengeId === null) return;
    try {
      addLog(`[AUDIT] Transmitting proof telemetry URL: ${workoutUrlInput}`);
      await submitProof(selectedChallengeId, workoutUrlInput);
      addLog(`[AUDIT] AI Referee consensus finalized for Challenge #${selectedChallengeId}.`);
      setWorkoutUrlInput('');
    } catch (err) {
      addLog(`[ERROR] Audit transaction aborted: ${err.message}`);
      console.error(err);
    }
  };

  return (
    <div className="hud-layout">
      {/* Loading Overlay */}
      {loading && (
        <div style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          background: 'rgba(5, 5, 7, 0.95)', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          zIndex: 100, 
          border: '4px solid var(--border-volt)',
          animation: 'blip-pulse-active-overlay 1.5s infinite alternate'
        }}>
          <Activity size={60} color="var(--border-volt)" style={{ animation: 'blip-pulse-active 1s infinite alternate' }} />
          <h2 style={{ fontFamily: 'var(--font-sports)', fontSize: '36px', color: '#fff', marginTop: '16px', letterSpacing: '2px' }}>
            [ PROCESSING TELEMETRY CONSENSUS ]
          </h2>
          <p style={{ color: 'var(--neon-cyan)', marginTop: '8px', fontSize: '12px', maxWidth: '600px', textAlign: 'center', lineHeight: '18px', padding: '0 20px', fontFamily: 'var(--font-mono)' }}>
            {txStatus || 'Biometric referee scanning pace profiles and heart rate variance indices...'}
          </p>
          {txHash && (
            <div style={{ marginTop: '14px', fontSize: '10px', color: '#8b949e', fontFamily: 'var(--font-mono)' }}>
              TX_HASH: {txHash}
            </div>
          )}
        </div>
      )}

      {/* LEFT PANEL: ATHLETE IDENTITY & STATS */}
      <div className="hud-panel">
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-tech)', background: '#09090d' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Activity className="glow-volt" size={22} />
            <span style={{ fontFamily: 'var(--font-race)', fontSize: '20px', color: '#fff' }}>ATHLETE PROFILE</span>
          </div>
          <span style={{ fontSize: '8px', color: '#61617a', display: 'block', marginBottom: '10px' }}>SECURE BIOMETRIC SIGNATURE</span>
          
          {address ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: '#050508', padding: '10px', border: '1px solid var(--border-tech)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '9px', color: 'var(--border-volt)' }}>SYNCED</span>
                <span style={{ fontSize: '8px', color: '#61617a' }}>NET: STUDIONET</span>
              </div>
              <span style={{ fontSize: '10px', color: '#fff', wordBreak: 'break-all', fontFamily: 'var(--font-mono)' }}>
                {address.slice(0, 18)}...{address.slice(-14)}
              </span>
            </div>
          ) : (
            <button 
              onClick={connectWallet} 
              className="watch-button active" 
              style={{ fontSize: '14px', padding: '10px', width: '100%' }}
            >
              AUTHENTICATE WALLET
            </button>
          )}
        </div>

        <div className="hud-panel-scroll">
          {/* MOCK BIOMETRIC WIDGETS */}
          <div className="mock-widget-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#8b949e' }}>
              <span>AVG VO2 MAX</span>
              <span style={{ color: 'var(--neon-cyan)' }}>OPTIMAL</span>
            </div>
            <div style={{ fontFamily: 'var(--font-sports)', fontSize: '32px', color: '#fff', marginTop: '4px' }}>
              58.4 <span style={{ fontSize: '14px', color: 'var(--neon-cyan)' }}>ml/kg/min</span>
            </div>
          </div>

          <div className="mock-widget-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#8b949e' }}>
              <span>RESTING HEART RATE</span>
              <span style={{ color: 'var(--neon-cyan)' }}>BRADYCARDIA</span>
            </div>
            <div style={{ fontFamily: 'var(--font-sports)', fontSize: '32px', color: '#fff', marginTop: '4px' }}>
              48 <span style={{ fontSize: '14px', color: 'var(--neon-cyan)' }}>BPM</span>
            </div>
          </div>

          <div className="mock-widget-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#8b949e' }}>
              <span>ACTIVE TRAINING STREAK</span>
              <span style={{ color: 'var(--border-volt)' }}>🔥 LEVEL 4</span>
            </div>
            <div style={{ fontFamily: 'var(--font-sports)', fontSize: '32px', color: 'var(--border-volt)', marginTop: '4px' }}>
              14 <span style={{ fontSize: '14px', color: 'var(--border-volt)' }}>DAYS</span>
            </div>
          </div>

          {/* WEEKLY MILEAGE CHART */}
          <div className="mock-widget-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#8b949e', marginBottom: '4px' }}>
              <span>WEEKLY MILEAGE</span>
              <span>45.0 MILES</span>
            </div>
            <div className="weekly-mileage-chart">
              <div className="mileage-bar" style={{ height: '70%' }} title="Mon: 8.2 mi"></div>
              <div className="mileage-bar" style={{ height: '40%' }} title="Tue: 4.5 mi"></div>
              <div className="mileage-bar" style={{ height: '85%' }} title="Wed: 10.0 mi"></div>
              <div className="mileage-bar" style={{ height: '0%' }} title="Thu: Rest"></div>
              <div className="mileage-bar" style={{ height: '60%' }} title="Fri: 6.8 mi"></div>
              <div className="mileage-bar" style={{ height: '95%' }} title="Sat: 12.4 mi"></div>
              <div className="mileage-bar" style={{ height: '30%' }} title="Sun: 3.1 mi"></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginTop: '4px' }}>
              <div className="mileage-label">M</div>
              <div className="mileage-label">T</div>
              <div className="mileage-label">W</div>
              <div className="mileage-label">T</div>
              <div className="mileage-label">F</div>
              <div className="mileage-label">S</div>
              <div className="mileage-label">S</div>
            </div>
          </div>

          {/* COMPLETED RACING BIBS HISTORY */}
          <div style={{ marginTop: '20px' }}>
            <div style={{ fontSize: '10px', color: '#8b949e', borderBottom: '1px solid var(--border-tech)', paddingBottom: '6px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span>ATHLETE FILE (RACING BIBS)</span>
              <span>{challenges.length} LOGS</span>
            </div>
            <div className="bib-scroll-area">
              {challenges.length > 0 ? (
                challenges.map((challenge) => {
                  let ticketClass = '';
                  if (challenge.status === 'VERIFIED') ticketClass = 'ticket-verified';
                  if (challenge.status === 'SLASHED') ticketClass = 'ticket-slashed';

                  return (
                    <div 
                      key={challenge.id}
                      className={`race-bib-ticket ${ticketClass}`}
                      onClick={() => setSelectedChallengeId(challenge.id)}
                      style={{
                        background: selectedChallengeId === challenge.id ? 'var(--border-volt)' : '#09090d',
                        borderColor: selectedChallengeId === challenge.id ? 'var(--border-volt)' : 'var(--border-tech)',
                        borderLeftWidth: '6px',
                        borderStyle: 'solid',
                        color: selectedChallengeId === challenge.id ? '#000' : '#fff',
                        padding: '10px 12px'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 'bold' }}>
                          CHALLENGE #{challenge.id}
                        </div>
                        <div style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', opacity: 0.8 }}>
                          STAKE: {formatGen(challenge.stake)} GEN
                        </div>
                      </div>
                      <div className="race-bib-number" style={{ color: selectedChallengeId === challenge.id ? '#000' : '#8b949e', fontSize: '20px' }}>
                        BIB-{challenge.id}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', color: '#8b949e', fontSize: '11px', padding: '20px 0' }}>
                  No historical commitments found.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="hud-panel-bottom-greeble">
          <span>SYS.LAT: 52.37918 // LON: 4.89943</span>
          <span>ATHLETE_BIOMETRIC_MATRIX</span>
        </div>
      </div>

      {/* CENTER PANEL: THE VERIFICATION CHAMBER */}
      <div className="hud-panel" style={{ flexGrow: 1, borderRight: 'none', borderLeft: 'none' }}>
        <div className="center-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap className="glow-volt" size={24} />
              <h1 className="center-title">VERIFICATION CHAMBER</h1>
            </div>
            <span style={{ fontSize: '9px', color: 'var(--neon-cyan)', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
              DECENTRALIZED SPORT ESCROW & BIOMETRIC ANTI-FRAUD PROTOCOL
            </span>
          </div>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '12px', color: 'var(--border-volt)', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>
              ESCROW BAL: {formatGen(contractBalance)} GEN
            </span>
            <span style={{ fontSize: '10px', color: 'var(--neon-cyan)', fontFamily: 'var(--font-mono)' }}>
              SLASH POOL: {formatGen(slashedPool)} GEN
            </span>
          </div>
        </div>

        <div className="center-chamber">
          {/* EKG LIVE HEARTRATE MONITOR */}
          <div className="ekg-panel">
            <div style={{ position: 'absolute', top: '4px', left: '8px', fontSize: '8px', color: '#61617a' }}>HEART RATE VARIANCE TELEMETRY</div>
            <svg className="ekg-svg" viewBox="0 0 600 60">
              <path d="M 0 30 L 100 30 L 110 15 L 120 45 L 130 5 L 140 55 L 150 30 L 250 30 L 260 15 L 270 45 L 280 5 L 290 55 L 300 30 L 400 30 L 410 15 L 420 45 L 430 5 L 440 55 L 450 30 L 600 30" />
            </svg>
          </div>

          {/* MASSIVE CIRCULAR PACE GAUGE */}
          <div className="pace-gauge-wrapper">
            <div 
              className="pace-gauge-glow" 
              style={{ 
                borderColor: selectedChallenge 
                  ? (selectedChallenge.status === 'VERIFIED' ? 'var(--energetic-green)' : selectedChallenge.status === 'SLASHED' ? 'var(--crimson-red)' : 'var(--neon-cyan)') 
                  : 'var(--border-volt-dim)'
              }} 
            />
            <div className="pace-gauge-text">
              {selectedChallenge ? (
                selectedChallenge.status === 'VERIFIED' ? (
                  <span className="glow-green">PASS</span>
                ) : selectedChallenge.status === 'SLASHED' ? (
                  <span className="glow-red">FAIL</span>
                ) : (
                  <span className="glow-cyan" style={{ fontSize: '32px' }}>MONITOR</span>
                )
              ) : (
                <span className="glow-volt">STANDBY</span>
              )}
              <div style={{ fontSize: '9px', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
                {selectedChallenge ? `BIB REFERENCE: 00${selectedChallenge.id}` : 'AI ORACLE SYSTEM'}
              </div>
            </div>
          </div>

          {/* AUTHENTICATION PROMPT */}
          {!address ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', background: '#09090d', border: '1px solid var(--border-tech)' }}>
              <ShieldAlert size={48} className="glow-red" style={{ margin: '0 auto 16px auto', animation: 'blip-pulse-active 1.5s infinite alternate' }} />
              <h2 style={{ fontFamily: 'var(--font-sports)', fontSize: '28px', color: '#fff', marginBottom: '8px' }}>
                AUTHENTICATION REQUIRED
              </h2>
              <p style={{ color: '#8b949e', maxWidth: '500px', margin: '0 auto 20px auto', fontSize: '11px', lineHeight: '18px' }}>
                Link your cryptographic wallet in the left sidebar profile block to connect real-world biometric data. Staked commitments protect escrow funds from sports fraud.
              </p>
              <button onClick={connectWallet} className="watch-button active" style={{ maxWidth: '300px', margin: '0 auto' }}>
                SYNC ATHLETE SECURITY KEYS
              </button>
            </div>
          ) : (
            <div>
              {/* STAKING ARENA LOCK SECTION */}
              <div style={{ background: '#09090d', border: '1px solid var(--border-tech)', padding: '20px', marginBottom: '24px', position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Dumbbell size={18} color="var(--border-volt)" />
                  <h4 style={{ fontFamily: 'var(--font-sports)', fontSize: '22px', color: '#fff', margin: 0, letterSpacing: '0.5px' }}>
                    1. LOCK BIOMETRIC ESCROW COMMITMENT
                  </h4>
                </div>
                <p style={{ fontSize: '11px', color: '#8b949e', lineHeight: '16px', marginBottom: '16px' }}>
                  Lock native GEN tokens into escrow. If you cheat (e.g. motorized pace simulation or telemetry tampering), the smart contract slashes your stake to the reward pool. Success releases your stake + a bonus refund from slashing penalties.
                </p>
                <form onSubmit={handleStakeChallenge} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                  <div style={{ flexGrow: 1 }}>
                    <label className="hud-label" style={{ marginBottom: '4px', display: 'block', fontSize: '9px', color: 'var(--neon-cyan)' }}>COMMITMENT LOCK DEPOSIT (GEN)</label>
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
                  <button type="submit" className="watch-button active" style={{ width: 'auto', fontSize: '18px', padding: '10px 24px' }}>
                    ENGAGE CHALLENGE LOCK
                  </button>
                </form>
              </div>

              {/* ACTIVE DIAGNOSTIC AUDITOR SECTION */}
              {selectedChallenge ? (
                <div style={{ background: '#09090d', border: '1px solid var(--border-tech)', padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-tech)', paddingBottom: '10px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Cpu size={18} color="var(--neon-cyan)" />
                      <h4 style={{ fontFamily: 'var(--font-sports)', fontSize: '22px', color: '#fff', margin: 0 }}>
                        2. BIOMETRIC REFEREE AUDIT: CHALLENGE #{selectedChallenge.id}
                      </h4>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', fontFamily: 'var(--font-mono)', color: selectedChallenge.status === 'VERIFIED' ? 'var(--energetic-green)' : selectedChallenge.status === 'SLASHED' ? 'var(--crimson-red)' : 'var(--neon-cyan)' }}>
                      [{selectedChallenge.status}]
                    </span>
                  </div>

                  {/* STAMP OVERLAYS */}
                  {selectedChallenge.status === 'SLASHED' && (
                    <div className="referee-card-stamp stamp-red-card" style={{ margin: '10px auto 20px auto' }}>
                      [ RED CARD: CHEAT ANOMALY DETECTED ]
                    </div>
                  )}
                  {selectedChallenge.status === 'VERIFIED' && (
                    <div className="referee-card-stamp stamp-green-card" style={{ margin: '10px auto 20px auto' }}>
                      [ GREEN CARD: WORKOUT CONFIRMED ]
                    </div>
                  )}

                  {/* METADATA GRID */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div style={{ background: '#050508', padding: '12px', border: '1px solid var(--border-tech)' }}>
                      <span style={{ fontSize: '9px', color: '#61617a' }}>ATHLETE PROFILE ADDRESS</span>
                      <div style={{ fontSize: '10px', color: '#fff', wordBreak: 'break-all', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                        {selectedChallenge.athlete}
                      </div>
                    </div>
                    <div style={{ background: '#050508', padding: '12px', border: '1px solid var(--border-tech)' }}>
                      <span style={{ fontSize: '9px', color: '#61617a' }}>ESCROW LOCKED FUNDS</span>
                      <div style={{ fontSize: '16px', color: 'var(--border-volt)', fontWeight: 'bold', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                        {formatGen(selectedChallenge.stake)} GEN
                      </div>
                    </div>
                  </div>

                  {/* ANOMALY METER */}
                  {selectedChallenge.cheat_probability > 0 && (
                    <div className="cheat-scanner-meter" style={{ marginBottom: '16px' }}>
                      <div className="cheat-scanner-header">
                        <span>BIOMETRIC ANOMALY RATE</span>
                        <span style={{ color: selectedChallenge.is_verified ? 'var(--energetic-green)' : 'var(--crimson-red)' }}>{selectedChallenge.cheat_probability}%</span>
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

                  {/* REFEREE DECISION REPORT */}
                  {selectedChallenge.referee_analysis && (
                    <div className="coach-decree-card" style={{ marginBottom: '16px' }}>
                      <div className="coach-title-ticker">⚖️ Referee Biometric Consensus Log</div>
                      <div style={{ fontSize: '12px', lineHeight: '18px', fontStyle: 'italic', color: '#cfd4dc', fontFamily: 'var(--font-mono)' }}>
                        "{selectedChallenge.referee_analysis}"
                      </div>
                      {selectedChallenge.workout_url && (
                        <div style={{ marginTop: '10px', fontSize: '9px', borderTop: '1px dashed var(--border-tech)', paddingTop: '6px' }}>
                          <span style={{ color: '#8b949e' }}>VERIFIED TELEMETRY SOURCE: </span>
                          <a 
                            href={selectedChallenge.workout_url} 
                            target="_blank" 
                            rel="noreferrer" 
                            style={{ color: 'var(--neon-cyan)', textDecoration: 'underline' }}
                          >
                            {selectedChallenge.workout_url}
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ACTIVE VERIFICATION ACTION */}
                  {selectedChallenge.status === 'ACTIVE' && (
                    <div style={{ border: '1px dashed var(--border-volt)', padding: '16px', background: 'rgba(204, 255, 0, 0.02)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <Trophy size={16} color="var(--border-volt)" />
                        <h4 style={{ fontFamily: 'var(--font-sports)', fontSize: '18px', color: '#fff', margin: 0 }}>
                          SUBMIT WORKOUT TELEMETRY PROOF
                        </h4>
                      </div>
                      <p style={{ fontSize: '11px', color: '#8b949e', lineHeight: '16px', marginBottom: '12px' }}>
                        Submit the Strava public activity page, Garmin text telemetry, or GPX log URL. The AI Biometric Referee will audit speed/pace profile against biological thresholds.
                      </p>
                      <form onSubmit={handleSubmitProof} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input 
                          type="url" 
                          placeholder="https://gist.github.com/athlete/workout-telemetry" 
                          value={workoutUrlInput}
                          onChange={(e) => setWorkoutUrlInput(e.target.value)}
                          className="sports-input-field"
                          required
                        />
                        <button type="submit" className="watch-button active" style={{ fontSize: '18px' }}>
                          TRANSMIT BIOMETRIC PROOF
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 20px', background: '#09090d', border: '1px solid var(--border-tech)', color: '#8b949e', fontSize: '12px' }}>
                  Chamber awaiting commitment selection. Load a racing bib from the athlete file on the left side, or lock a new escrow challenge above.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hud-panel-bottom-greeble">
          <span>AI_REFEREE_CONSENSUS: SECURE_RUN</span>
          <span>ESCROW: {contractAddress || 'UNBOUND'}</span>
        </div>
      </div>

      {/* RIGHT PANEL: LIVE SYSTEM TERMINAL */}
      <div className="hud-panel hud-panel-right">
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-tech)', background: '#09090d' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu className="glow-cyan" size={20} />
            <span style={{ fontFamily: 'var(--font-race)', fontSize: '20px', color: '#fff' }}>SYSTEM MONITOR</span>
          </div>
          <span style={{ fontSize: '8px', color: '#61617a', display: 'block', marginTop: '4px' }}>LIVE AUDIT TELEMETRY STREAM</span>
        </div>

        {/* LOG TERMINAL */}
        <div className="terminal-console-hud">
          {logs.map((log, index) => (
            <div key={index} className="terminal-line-scrolling">
              &gt; {log}
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>

        {/* CORE CONFIGURATION TECH GREEBLES */}
        <div style={{ padding: '16px', background: '#09090d', borderTop: '1px solid var(--border-tech)' }}>
          <span style={{ fontSize: '9px', color: 'var(--border-volt)', display: 'block', marginBottom: '8px', fontFamily: 'var(--font-mono)' }}>REFEREE SCHEMATIC THRESHOLDS</span>
          <div style={{ fontSize: '10px', lineHeight: '16px', color: '#8b949e', fontFamily: 'var(--font-mono)' }}>
            <div>VALIDATION_THRESHOLD: 80% ANOMALY</div>
            <div>HEART_RATE_ANOMALY: &gt;25% DEVIATION</div>
            <div>SPEED_CAP: 28.5 MPH (BIOLOGICAL LIMIT)</div>
            <div>SLASHING_PENALTY: 100% ESCROW BURN</div>
            <div style={{ color: 'var(--neon-cyan)', marginTop: '4px' }}>STABILITY INDEX: 99.8% ONLINE</div>
          </div>
        </div>

        <div className="hud-panel-bottom-greeble">
          <span>SYS.VER.0.2.16</span>
          <span>LOGGER_STREAM_FEED</span>
        </div>
      </div>
    </div>
  );
}
