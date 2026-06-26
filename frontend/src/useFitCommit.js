import { useState, useCallback, useEffect } from 'react';
import { createClient, createAccount } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

let _readClient = null;

function getReadClient() {
  if (!_readClient) {
    _readClient = createClient({ chain: studionet });
  }
  return _readClient;
}

function getWriteClient(account) {
  return createClient({ chain: studionet, account });
}

// Convert Wei (u256) to human readable GEN string
export function formatGen(weiVal) {
  if (!weiVal) return '0';
  try {
    const big = BigInt(weiVal);
    const integerPart = big / 10n**18n;
    const fractionalPart = big % 10n**18n;
    let fractionStr = fractionalPart.toString().padStart(18, '0');
    fractionStr = fractionStr.replace(/0+$/, ''); // Trim trailing zeros
    if (fractionStr === '') {
      return integerPart.toString();
    }
    return `${integerPart}.${fractionStr.slice(0, 4)}`;
  } catch (e) {
    return '0';
  }
}

// Convert human readable GEN input to Wei (u256 BigInt)
export function parseGen(genVal) {
  if (!genVal || genVal.toString().trim() === '') return 0n;
  try {
    const parts = genVal.toString().split('.');
    let integerPart = parts[0] || '0';
    let fractionalPart = parts[1] || '';
    fractionalPart = fractionalPart.slice(0, 18).padEnd(18, '0');
    return BigInt(integerPart) * 10n**18n + BigInt(fractionalPart);
  } catch (e) {
    return 0n;
  }
}

export function useFitCommit() {
  const [address, setAddress] = useState('');
  const [glAccount, setGlAccount] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [contractBalance, setContractBalance] = useState('0');
  const [slashedPool, setSlashedPool] = useState('0');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');
  const [txStatus, setTxStatus] = useState('');

  // Connect Wallet (MetaMask/ethereum provider or fallback ephemeral account)
  const connectWallet = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      if (typeof window !== 'undefined' && window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const addr = accounts[0].toLowerCase();
        setAddress(addr);
        setGlAccount(addr);
      } else {
        // Ephemeral account fallback
        let savedKey = localStorage.getItem('__fitcommit_sk');
        let acct;
        if (savedKey) {
          acct = createAccount(savedKey);
        } else {
          acct = createAccount();
          localStorage.setItem('__fitcommit_sk', acct.privateKey);
        }
        const addr = acct.address.toLowerCase();
        setAddress(addr);
        setGlAccount(acct);
      }
    } catch (err) {
      console.error('Wallet connection failed:', err);
      setError('Wallet connection failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all commitments, pool balance, and slashed rewards
  const fetchChallengesState = useCallback(async () => {
    if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') return;
    setLoading(true);
    try {
      const client = getReadClient();
      
      // Get challenges count
      const rawCount = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: 'get_challenges_count',
        args: [],
      });
      const count = Number(rawCount);

      // Get slashed reward pool
      const rawSlashed = await client.readContract({
        address: CONTRACT_ADDRESS,
        functionName: 'get_slashed_pool',
        args: [],
      });
      setSlashedPool(rawSlashed.toString());
      
      const fetchedChallenges = [];
      for (let i = 0; i < count; i++) {
        const rawChallenge = await client.readContract({
          address: CONTRACT_ADDRESS,
          functionName: 'get_challenge',
          args: [i],
        });
        if (rawChallenge && rawChallenge !== '{}') {
          const challengeObj = JSON.parse(rawChallenge);
          fetchedChallenges.push(challengeObj);
        }
      }
      
      // Get contract balance
      const rawBalance = await client.getBalance({ address: CONTRACT_ADDRESS });
      setContractBalance(rawBalance.toString());
      
      setChallenges(fetchedChallenges.reverse()); // Show newest first
      setError('');
    } catch (err) {
      console.error('Error fetching challenges:', err);
      setError('Failed to fetch challenges: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Stake Challenge (User locks stake and joins the arena)
  const stakeChallenge = async (stakeAmt) => {
    if (!glAccount || !CONTRACT_ADDRESS) {
      throw new Error('Wallet not connected');
    }
    setLoading(true);
    setError('');
    setTxHash('');
    setTxStatus(`Locking stake of ${stakeAmt} GEN into active challenge...`);

    try {
      const client = getWriteClient(glAccount);
      const valueWei = parseGen(stakeAmt);
      
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: 'stake_challenge',
        args: [],
        value: valueWei,
      });
      
      setTxHash(hash);
      setTxStatus('Broadcasting commitment block. Staking GEN into Fitness Escrow...');

      const receipt = await client.waitForTransactionReceipt({ hash });
      
      const leaderReceipt = receipt.consensus_data?.leader_receipt?.[0];
      if (leaderReceipt && leaderReceipt.execution_result === 'ERROR') {
        const errorMsg = leaderReceipt.genvm_result?.stderr || 'Contract execution error';
        throw new Error(errorMsg);
      }

      setTxStatus('Success! Commitment lock complete.');
      await fetchChallengesState();
      return receipt;
    } catch (err) {
      console.error('Challenge staking failed:', err);
      setError(err.message || 'Transaction failed');
      setTxStatus('Failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Submit Proof (User submits Strava/Garmin URL and triggers referee audit)
  const submitProof = async (challengeId, workoutDataUrl) => {
    if (!glAccount || !CONTRACT_ADDRESS) {
      throw new Error('Wallet not connected');
    }
    setLoading(true);
    setError('');
    setTxHash('');
    setTxStatus(`Transmitting workout proof for challenge #${challengeId}...`);

    try {
      const client = getWriteClient(glAccount);
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: 'submit_proof',
        args: [Number(challengeId), workoutDataUrl.trim()],
      });
      
      setTxHash(hash);
      setTxStatus('Biometric referees are scanning GPS coordinates and heart rate indexes. Enforcing Core consensus. Please wait 15-30s...');

      const receipt = await client.waitForTransactionReceipt({ hash });
      
      const leaderReceipt = receipt.consensus_data?.leader_receipt?.[0];
      if (leaderReceipt && leaderReceipt.execution_result === 'ERROR') {
        const errorMsg = leaderReceipt.genvm_result?.stderr || 'Referee audit error';
        throw new Error(errorMsg);
      }

      setTxStatus('Success! Workout verified. Stake released.');
      await fetchChallengesState();
      return receipt;
    } catch (err) {
      console.error('Audit failed:', err);
      setError(err.message || 'Transaction failed');
      setTxStatus('Failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch on connect
  useEffect(() => {
    if (address && CONTRACT_ADDRESS) {
      fetchChallengesState();
    }
  }, [address, fetchChallengesState]);

  return {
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
    contractAddress: CONTRACT_ADDRESS,
  };
}
