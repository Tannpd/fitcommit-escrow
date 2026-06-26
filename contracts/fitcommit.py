# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

# =============================================================================
#  fitcommit.py — FitCommit: Proof-of-Sweat Anti-Cheat Escrow
#  GenLayer Intelligent Contract (v0.2.16)
# =============================================================================

from genlayer import *
import json

class Contract(gl.Contract):
    """
    FitCommit
    =========
    Locks user stakes for physical fitness challenges. When a workout proof URL
    is submitted, GenLayer AI nodes act as biometric referees checking for
    mechanical fraud (driving, phone-on-fan). Verified workouts disburse initial
    stakes plus bonus incentives funded from slashed cheaters.
    """

    # Monotonic challenge count
    challenges_count:             u64

    # Slashed reward pool accumulator
    slashed_pool:                 u256

    # Storage Mappings (Pre-initialized by VM; do not reassign in __init__)
    challenge_athlete:            TreeMap[u64, Address]
    challenge_stake:              TreeMap[u64, u256]
    challenge_status:             TreeMap[u64, str]       # "ACTIVE", "VERIFIED", "SLASHED", "FAILED"
    challenge_workout_url:        TreeMap[u64, str]
    challenge_is_verified:        TreeMap[u64, bool]
    challenge_cheat_probability:  TreeMap[u64, u256]      # 0 to 100
    challenge_referee_analysis:   TreeMap[u64, str]

    # ═══════════════════════════════════════════════════════════════════
    # CONSTRUCTOR
    # ═══════════════════════════════════════════════════════════════════
    def __init__(self) -> None:
        """
        Constructor. Standard GenLayer initialization.
        """
        self.challenges_count = 0
        self.slashed_pool = 0

    # ═══════════════════════════════════════════════════════════════════
    # PUBLIC WRITE: STAKE GEN AND ACTIVATES FITCOMMIT CHALLENGE
    # ═══════════════════════════════════════════════════════════════════
    @gl.public.write
    def stake_challenge(self) -> int:
        """
        Athlete calls this to stake GEN tokens and initiate a workout commitment.
        """
        amount = int(gl.message.value)
        if amount <= 0:
            raise UserError("You must stake a positive GEN amount to commit to a fitness challenge.")

        cid = self.challenges_count

        self.challenge_athlete[cid] = gl.message.sender_address
        self.challenge_stake[cid] = amount
        self.challenge_status[cid] = "ACTIVE"
        self.challenge_workout_url[cid] = ""
        self.challenge_is_verified[cid] = False
        self.challenge_cheat_probability[cid] = 0
        self.challenge_referee_analysis[cid] = "Staked commitment activated. Awaiting workout telemetry logs."

        self.challenges_count = int(cid) + 1
        return int(cid)

    # ═══════════════════════════════════════════════════════════════════
    # PUBLIC WRITE: SUBMIT WORKOUT PROOF FOR BIOMETRIC AUDIT
    # ═══════════════════════════════════════════════════════════════════
    @gl.public.write
    def submit_proof(self, challenge_id: int, workout_data_url: str) -> None:
        """
        Submits workout URL logs (Garmin, Strava, GPX text).
        AI analyzes speed, cadence, and heartbeat variations, then triggers payout or slash.
        """
        if challenge_id < 0 or challenge_id >= int(self.challenges_count):
            raise UserError("Commitment record does not exist.")

        status = self.challenge_status.get(challenge_id, "ACTIVE")
        if status != "ACTIVE" and status != "FAILED":
            raise UserError("Commitment is not in active or failed state.")

        athlete = self.challenge_athlete.get(challenge_id, Address("0x0000000000000000000000000000000000000000"))
        if gl.message.sender_address != athlete:
            raise UserError("Only the designated athlete can submit workout proof.")

        if len(workout_data_url.strip()) == 0:
            raise UserError("Workout data URL cannot be empty.")

        # Update logs
        self.challenge_workout_url[challenge_id] = workout_data_url.strip()
        self.challenge_status[challenge_id] = "ACTIVE" # Reset if failed previously
        self.challenge_referee_analysis[challenge_id] = "Eco-auditors are scraping Strava/Garmin telemetry. Rendering GPS and cadence logs..."

        # Non-Deterministic Consensus Function
        def leader_fn() -> str:
            # 1. Fetch web contents
            failed = False
            try:
                raw_text = gl.nondet.web.render(workout_data_url)
                text = raw_text.strip()
            except Exception as e:
                failed = True
                text = f"ERROR: Failed to fetch report: {str(e)}"

            if failed or len(text) < 30:
                return json.dumps({
                    "error": "URL_LOAD_FAILED",
                    "is_verified": False,
                    "cheat_probability": 100,
                    "referee_analysis": f"Referee audit failed: Could not scrape workout logs or text was empty. Text: {text}"
                })

            excerpt = text[:6000]

            # 2. AI strict biometric referee prompt
            prompt = f"""You are an Impartial, Strict Biometric Referee and Sports Analyst in a decentralized fitness proof-of-work protocol.
Your job is to read workout telemetry logs (containing pace, speeds, GPS locations, heart rate streams, elevation changes, or marathon completion certificates) and verify if the athlete completed the target goal honestly.
You must analyze the data for biometric cheating or mechanical assistance (e.g. putting a phone on a dog, riding a motorcycle/car, or faking GPS data).

Scrutinize human limits vs. mechanical assistance. An average human cannot sprint 10km at 60 km/h, nor does their heart rate remain completely flat at 60 bpm during a sprint.

Workout Proof URL: {workout_data_url}
Scraped Workout Text:
--- START WORKOUT LOGS ---
{excerpt}
--- END WORKOUT LOGS ---

Evaluate:
1. Does the scraped text contain valid biometric or speed/GPS tracking logs matching a human workout?
2. Did the athlete meet a reasonable physical effort, and is it humanly possible?
3. Estimate a "cheat_probability" from 0 to 100 (where 0 means 100% human workout/authentic, and 100 means absolute evidence of mechanical faking/car driving/fan spinning).
4. If "cheat_probability" is 50 or above, or if there is no valid sports data, "is_verified" MUST be false. If "cheat_probability" is below 50 and data is consistent, "is_verified" should be true.
5. Write a concise "Referee Analysis" (referee_analysis) summarizing your physical limits review.

Your output MUST be a single, valid JSON object with EXACTLY the following keys:
{{
  "is_verified": true | false,
  "cheat_probability": <int between 0 and 100>,
  "referee_analysis": "<2-3 sentences of referee breakdown>"
}}
Do NOT wrap the JSON in markdown code blocks. Do NOT add extra text or conversation. Only return raw JSON."""

            try:
                raw_output = gl.nondet.exec_prompt(prompt)
            except Exception as e:
                return json.dumps({
                    "error": f"LLM_EXECUTION_FAILED: {str(e)}",
                    "is_verified": False,
                    "cheat_probability": 100,
                    "referee_analysis": "Referee failed: AI analysis system was offline."
                })

            cleaned = raw_output.strip()
            # Clean markdown code blocks if present
            if cleaned.startswith("```"):
                lines = cleaned.split("\n")
                inner = []
                for line in lines[1:]:
                    if line.strip() == "```":
                        break
                    inner.append(line)
                cleaned = "\n".join(inner).strip()

            try:
                parsed = json.loads(cleaned)
                is_v = bool(parsed.get("is_verified", False))
                prob = int(parsed.get("cheat_probability", 100))
                analysis = str(parsed.get("referee_analysis", "No analysis.")).strip()

                if prob < 0: prob = 0
                if prob > 100: prob = 100

                if prob >= 50:
                    is_v = False

                return json.dumps({
                    "is_verified": is_v,
                    "cheat_probability": prob,
                    "referee_analysis": analysis[:1000]
                })
            except Exception as e:
                return json.dumps({
                    "error": f"JSON_PARSE_FAILED: {str(e)}",
                    "is_verified": False,
                    "cheat_probability": 100,
                    "referee_analysis": f"Referee failed: Could not parse response as JSON. Raw output: {cleaned}"
                })

        def validator_fn(leader_result: str) -> bool:
            """
            Semantic Validator (MANDATORY):
            Enforces "Core Consensus" on the boolean verification outcome:
            leader["is_verified"] == validator["is_verified"]
            """
            try:
                leader_data = json.loads(leader_result)
            except Exception:
                return False

            if "error" in leader_data:
                allowed_errors = {"URL_LOAD_FAILED", "LLM_EXECUTION_FAILED", "JSON_PARSE_FAILED"}
                return any(err in str(leader_data.get("error", "")) for err in allowed_errors)

            validator_raw = leader_fn()
            try:
                validator_data = json.loads(validator_raw)
            except Exception:
                return True # Agree if validator node local issue

            if "error" in validator_data:
                return True

            leader_v = bool(leader_data.get("is_verified", False))
            validator_v = bool(validator_data.get("is_verified", False))

            # Validator nodes must agree on whether the athlete is verified
            return leader_v == validator_v

        # Execute Consensus on GenLayer VM
        consensus_json = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)

        try:
            res = json.loads(consensus_json)
        except Exception:
            self.challenge_status[challenge_id] = "FAILED"
            self.challenge_referee_analysis[challenge_id] = "Consensus outcome was unparseable JSON."
            return

        if "error" in res:
            self.challenge_status[challenge_id] = "FAILED"
            self.challenge_referee_analysis[challenge_id] = f"Audit Failed: {res.get('error')}. Info: {res.get('referee_analysis')}"
            return

        is_v = bool(res.get("is_verified", False))
        prob = int(res.get("cheat_probability", 100))
        analysis = str(res.get("referee_analysis", "Audit complete."))

        self.challenge_is_verified[challenge_id] = is_v
        self.challenge_cheat_probability[challenge_id] = prob
        self.challenge_referee_analysis[challenge_id] = analysis

        staked_amount = int(self.challenge_stake.get(challenge_id, 0))
        if staked_amount <= 0:
            raise UserError("No staked funds found in this commitment ticket.")

        # Reentrancy Protection
        self.challenge_stake[challenge_id] = 0

        if is_v:
            # Verified workout: Return stake + reward drawn from slashed pool
            self.challenge_status[challenge_id] = "VERIFIED"
            
            reward = 0
            current_slashed = int(self.slashed_pool)
            if current_slashed > 0:
                reward = (current_slashed * 20) // 100
                max_reward = staked_amount // 2
                if reward > max_reward:
                    reward = max_reward
                self.slashed_pool = u256(current_slashed - reward)

            payout = staked_amount + reward
            other = gl.get_contract_at(athlete)
            other.emit_transfer(value=u256(payout))
        else:
            # Slashed cheater: stake is confiscated and added to the pool of slashed rewards
            self.challenge_status[challenge_id] = "SLASHED"
            current_slashed = int(self.slashed_pool)
            self.slashed_pool = u256(current_slashed + staked_amount)

    # ═══════════════════════════════════════════════════════════════════
    # READ-ONLY VIEW METHODS
    # ═══════════════════════════════════════════════════════════════════
    @gl.public.view
    def get_challenge(self, challenge_id: int) -> str:
        """
        Returns a JSON-serialized representation of an athlete's challenge commitment.
        """
        if challenge_id < 0 or challenge_id >= int(self.challenges_count):
            return "{}"

        athlete = self.challenge_athlete.get(challenge_id, Address("0x0000000000000000000000000000000000000000"))
        stake = int(self.challenge_stake.get(challenge_id, 0))
        status = self.challenge_status.get(challenge_id, "ACTIVE")
        url = self.challenge_workout_url.get(challenge_id, "")
        is_v = bool(self.challenge_is_verified.get(challenge_id, False))
        prob = int(self.challenge_cheat_probability.get(challenge_id, 0))
        analysis = self.challenge_referee_analysis.get(challenge_id, "")

        return json.dumps({
            "id": challenge_id,
            "athlete": str(athlete),
            "stake": stake,
            "status": status,
            "workout_url": url,
            "is_verified": is_v,
            "cheat_probability": prob,
            "referee_analysis": analysis
        })

    @gl.public.view
    def get_challenges_count(self) -> int:
        """
        Returns the total number of registered commitments.
        """
        return int(self.challenges_count)

    @gl.public.view
    def get_slashed_pool(self) -> int:
        """
        Returns the total accumulated slashed pool reward sum.
        """
        return int(self.slashed_pool)
